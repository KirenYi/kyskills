"""Find repeated phrases, stutters and broken-off restarts that a whole-file transcript hides.

python3 repeats.py <project>              check the finished cut (public/cut.mp4) against the captions
python3 repeats.py <project> --raw        run by prep.py: the whole raw audio against its own whole-file transcript;
                                          what was merged there shows up as ⚠ lines in work/transcript.md
python3 repeats.py <project> --edl        before cutting: only the takes selected in edl.json
python3 repeats.py --audio f.mp4 [--srt zh.srt]   any audio/video file; without --srt it is audio-only

Why: whisper on a long file merges back-to-back repeats into one, so the edit list and a whole-file check are
blind to the same mistake. Here the same audio is heard twice in other ways:
  A  every stretch of speech (split by energy) transcribed alone, no context
  B  30 s windows with a filler-word prompt, which makes whisper keep stutters
  C  stretches where one syllable lasts too long, heard again alone with the filler prompt: a two-syllable
     stutter is merged even in A, but it still takes up time
  D  the same stretches cut in two at the quietest spot of that syllable, each half heard alone
All are searched for repeats and diffed against the captions; stretches with too few characters for their
length are flagged too, because a merged repeat may still hide there.
One model, one process, one clip at a time (memory). Transcripts are cached next to the report.
Report: work/repeats.md (repeats_edl.md, repeats_raw.md) + one wav per suspect in the folder of the same name. A suspect is a place to listen to, not a verdict.

Copyright (c) 2026 Kiren Yi (KY). All rights reserved. See kyskills LICENSE. · KYVIDEO-engine-2611
"""
from __future__ import annotations

import argparse
import difflib
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

from common import FPS, ffmpeg, load, project_root, read_wav_mono, words

SR = 16000
PLAIN = "以下是普通话的句子。"
# neutral on purpose: never put words from the video here, whisper would "hear" them
FILLER = "嗯，那个，就是，就是说，我我觉得，然后，然后呢，呃，这个这个。"
# normal reduplication and spoken emphasis: never a stutter by themselves
REDUP1 = set("看想试聊说听问走等谈算比查写做用玩笑常天年月日人个家处件条样点种次步层慢好多大小早远高深轻快细满渐刚偏仅往时事爸妈哥姐弟妹爷奶星宝谢哈呵嘿")
REDUP2 = re.compile(r"^(一.|很.|非常|特别|真的|越来|不断|.一)$")
LEVEL = {"高": 0, "中": 1, "低": 2}

norm = lambda s: [c.lower() for c in s if c.isalnum()]
tc = lambda t: f"{int(t) // 60}:{t % 60:04.1f}"


def whisper_python() -> str:
    """The interpreter that can import whisper: this one, or the one behind the whisper command."""
    cands = [sys.executable]
    exe = shutil.which("whisper")
    if exe:
        first = Path(exe).read_bytes()[:300].split(b"\n")[0]
        if first.startswith(b"#!"):
            cands.append(first[2:].decode().strip())
    for c in cands:
        if subprocess.run([c, "-c", "import importlib.util as u,sys;sys.exit(not(u.find_spec('whisper') and u.find_spec('numpy')))"],
                          capture_output=True).returncode == 0:
            return c
    sys.exit("缺少工具：openai-whisper（请先安装）")


def pieces(a, lo=0.0, hi=None, gap=0.15, longest=8.0):
    """Continuous speech as (start, end) seconds. Threshold is relative to loudness, like build.py."""
    hop = SR // 100
    env = np.sqrt(np.convolve(a ** 2, np.ones(hop * 3) / (hop * 3), mode="same"))[::hop]
    x = env > 0.092 * np.percentile(env, 95)
    i0, i1 = int(lo * 100), min(len(x), int((hi or len(a) / SR) * 100))
    on = np.flatnonzero(x[i0:i1]) + i0
    if not len(on):
        return []
    cut = np.flatnonzero(np.diff(on) > gap * 100)
    raw = [[int(s), int(e) + 1] for s, e in zip(on[np.r_[0, cut + 1]], on[np.r_[cut, len(on) - 1]])]
    out = []
    for s, e in raw:   # a very short burst (one syllable) is unreadable alone: join it to what follows
        if out and (out[-1][1] - out[-1][0] < 60 or e - s < 25) and s - out[-1][1] < 60:
            out[-1][1] = e
        else:
            out.append([s, e])
    done = []
    while out:
        s, e = out.pop(0)
        if e - s > longest * 100:
            m0, m1 = s + (e - s) // 3, e - (e - s) // 3
            m = m0 + int(np.argmin(env[m0:m1]))
            out[:0] = [[s, m], [m, e]]
        else:
            done.append((s / 100, e / 100))
    return done


class Ear:
    def __init__(self, cache: Path, a, model: str):
        self.a, self.name, self.model, self.cache = a, model, None, cache
        self.sha = hashlib.sha1(a.tobytes()).hexdigest()[:12]
        self.mem = json.loads(cache.read_text(encoding="utf-8")) if cache.exists() else {}

    def hear(self, s: float, e: float, prompt: str):
        """[(char, time)] heard between s and e, with nothing before it as context."""
        key = f"{self.sha}|{self.name}|{s:.2f}|{e:.2f}|{hashlib.sha1(prompt.encode()).hexdigest()[:6]}"
        if key not in self.mem:
            import whisper
            if self.model is None:
                self.model = whisper.load_model(self.name)
            pad = np.zeros(int(SR * 0.3), np.float32)
            clip = np.concatenate([pad, self.a[int(max(0, s - 0.05) * SR):int((e + 0.05) * SR)], pad]).astype(np.float32)
            r = self.model.transcribe(clip, language="zh", initial_prompt=prompt, condition_on_previous_text=False,
                                      word_timestamps=True, fp16=False, temperature=0.0)
            off = max(0, s - 0.05) - 0.3
            out = []
            for sg in r["segments"]:
                for w in sg.get("words", []):
                    cs = norm(w["word"])
                    out += [(c, round(min(e, max(s, off + w["start"] + (w["end"] - w["start"]) * k / len(cs))), 2))
                            for k, c in enumerate(cs)]
            self.mem[key] = out
            self.cache.parent.mkdir(parents=True, exist_ok=True)
            self.cache.write_text(json.dumps(self.mem, ensure_ascii=False), encoding="utf-8")
        return [tuple(x) for x in self.mem[key]]


def find_repeats(h):
    """Longest X…X in the heard characters: (i, length, gap). One syllable and two only when adjacent;
    three and more also when a few characters (the broken-off tail) sit in between."""
    s = [c for c, _ in h]
    out, i = [], 0
    while i < len(s):
        best = None
        for L in range(min(24, (len(s) - i) // 2), 0, -1):
            for g in range(0, (0 if L == 1 else 1 if L == 2 else 6 if L == 3 else 14) + 1):
                j = i + L + g
                if s[i:i + L] == s[j:j + L] and h[j][1] - h[i][1] < 12:
                    best = (i, L, g); break
            if best:
                break
        if best:
            out.append(best); i += best[1] + best[2]   # keep going from the second copy (three in a row)
        else:
            i += 1
    return out


def analyse(h, cap, how):
    """Suspects in one transcript. cap = [(char, time)] or None (audio-only)."""
    s = [c for c, _ in h]
    sus, amap = [], None
    if cap is not None:
        sm = difflib.SequenceMatcher(None, [c for c, _ in cap], s, autojunk=False)
        ops = sm.get_opcodes()
        amap = lambda j: next((i1 + min(j - j1, i2 - i1) for _, i1, i2, j1, j2 in ops if j1 <= j < j2), len(cap))
        ctext = "".join(c for c, _ in cap)
    for i, L, g in find_repeats(h):
        x = "".join(s[i:i + L]); end = i + 2 * L + g
        if x.isdigit() or (L == 1 and x.isascii()):
            continue
        word = (L == 1 and x in REDUP1) or (L == 2 and g == 0 and bool(REDUP2.match(x)))
        inside = False
        if cap is not None:
            c0 = amap(i); near = ctext[max(0, c0 - L - 6):c0 + 2 * L + g + 8]
            # the script repeats it too; allow one misheard character at either end (的/了)
            twice = lambda y: near.count(y) >= 2
            inside = twice(x) or (L >= 3 and (twice(x[1:]) or twice(x[:-1])))
        if inside or (word and cap is None):
            continue   # written twice in the script, or an ordinary doubled word
        if cap is not None:
            lv = "低" if word else "中" if L == 1 or (L == 2 and g) else "高"
        else:
            lv = "高" if L >= 5 or (L >= 2 and g == 0) else "中" if L == 4 else "低"
        sus.append(dict(t=h[i][1], e=h[end - 1][1] + 0.3, kind="重复" if L > 1 else "单字重复",
                        heard="".join(s[max(0, i - 3):end + 3]), key=x, level=lv, how={how}))
    if cap is not None:
        for op, i1, i2, j1, j2 in ops:
            got, want = "".join(s[j1:j2]), ctext[i1:i2]
            extra = len(got) - len(want)
            if op in ("equal", "delete") or extra <= 0 or any(c.isdigit() for c in got + want) or (extra == 1 and got.isascii()):
                continue
            around = "".join(s[max(0, j1 - 12):j1]) + "|" + "".join(s[j2:j2 + 12])
            again = len(got) >= 2 and got in around
            lv = "高" if again else "中" if op == "insert" and extra >= 2 or extra >= 3 else "低"
            sus.append(dict(t=h[j1][1], e=h[j2 - 1][1] + 0.3, kind="比字幕多字", heard="".join(s[max(0, j1 - 5):j2 + 5]),
                            key=got, level=lv, how={how}))
    return sus


def slow(a, ps, heard):
    """Stretches with far fewer characters per second than the speaker's usual."""
    rate = [(len(h) / (e - s), s, e, h) for (s, e), h in zip(ps, heard) if e - s >= 0.8]
    if len(rate) < 8:
        return []
    med = float(np.median([r[0] for r in rate]))
    return [dict(t=s, e=e, kind="语速异常慢", heard="".join(c for c, _ in h) or "（没听出字）", key=f"{r:.1f}字/秒，平时{med:.1f}",
                 level="中" if r < 0.45 * med else "低", how={"A"}) for r, s, e, h in rate if r < 0.6 * med]


def long_syllables(a, ps, heard):
    """(index of stretch, char, start, voiced seconds, quietest spot) where one syllable covers more sound than one
    syllable needs. Sound before the first recognised syllable counts too: whisper likes to skip a first try there."""
    hop = SR // 100
    env = np.sqrt(np.convolve(a ** 2, np.ones(hop * 3) / (hop * 3), mode="same"))[::hop]
    on, out = env > 0.092 * np.percentile(env, 95), []
    for k, ((s, e), h) in enumerate(zip(ps, heard)):
        marks = [("开头", s)] + list(h) + [("", e)]
        for (c, t), (_, nxt) in zip(marks, marks[1:]):
            i, j = int(t * 100), int(nxt * 100)
            v = float(on[i:j].sum()) / 100
            if v > (0.2 if c == "开头" else 0.36) and not c.isascii() and not c.isdigit():
                lo, hi = max(i + 8, int(s * 100) + 8), min(j - 3, int(e * 100) - 15)
                out.append((k, c, t, v, (lo + int(np.argmin(env[lo:hi]))) / 100 if hi > lo else None))
    return out


def deloop(h):
    """whisper sometimes loops (又分又分又分…); keep two copies so it is reported once, not twenty times."""
    s = "".join(c for c, _ in h)
    m = re.search(r"(.{1,8}?)\1{3,}", s)
    return h if not m or len(s) != len(h) else h[:m.start() + 2 * len(m[1])] + deloop(h[m.end():])


def merge(sus):
    out = []
    for x in sorted(sus, key=lambda d: d["t"]):
        y = next((y for y in out if x["t"] < y["e"] + 0.3 and y["t"] < x["e"] + 0.3), None)
        if y is None:
            out.append(dict(x)); continue
        if LEVEL[x["level"]] < LEVEL[y["level"]]:
            y.update({k: x[k] for k in ("heard", "key", "level")})
        if x["kind"] not in y["kind"]:
            y["kind"] += "+" + x["kind"]
        y["e"] = max(y["e"], x["e"]); y["how"] = y["how"] | x["how"]
    return out


def examine(a, ear, spans, cap):
    """spans: stretches to check, in seconds. cap: captions as [(char, time)] or None."""
    # split the whole file once and clip to the spans, so --edl reuses what --raw already transcribed
    allp = pieces(a)
    ps = [(max(p, s), min(q, e)) for s, e in spans for p, q in allp if min(q, e) - max(p, s) > 0.2]
    heard = []
    for k, (s, e) in enumerate(ps):
        heard.append(ear.hear(s, e, PLAIN))
        if k % 20 == 19:
            print(f"  单独听写 {k + 1}/{len(ps)} 段", flush=True)
    A = [x for h in heard for x in h]
    B = []
    for s, e in spans:
        while s < e - 0.2:   # windows end in a pause, so no word is cut in half
            stops = [q for p, q in ps if s + 15 < q <= s + 29]
            w = e if e - s <= 29 else (max(stops) + 0.05 if stops else s + 29)
            B += ear.hear(s, w, FILLER); s = w
    B = deloop(B)
    sus = analyse(A, cap, "A") + analyse(B, cap, "B") + slow(a, ps, heard)
    for k, c, t, v, dip in long_syllables(a, ps, heard):
        s, e = ps[k]
        near = None if cap is None else [x for x in cap if s - 3 < x[1] < e + 3]
        old = {x["key"] for x in analyse(heard[k], None, "A")}   # repeats A already heard are judged there
        got = []
        for how in "CD":   # C: again with the filler prompt. D: cut at the quietest spot, hear both halves alone
            if got or (how == "D" and dip is None):
                continue
            cuts = [(s, e, FILLER)] if how == "C" else [(s, dip, PLAIN), (dip, e, PLAIN)]
            hs = [ear.hear(*q) for q in cuts]
            # whisper invents text on tiny clips: a loop, or more characters than anyone can say in that time
            if any(len(deloop(x)) != len(x) or len(x) > 12 * (q[1] - q[0]) for x, q in zip(hs, cuts)):
                continue
            h = [x for y in hs for x in y]
            # the caption diff would trip over the edges of the stretch, so only repeats count here
            got = [x for x in analyse(h, near, how) if "重复" in x["kind"] and x["key"] not in old]
        sus += got
        if not got and v > 0.65:
            sus.append(dict(t=t, e=t + v, kind="单字拖太长", heard="".join(x for x, _ in heard[k]), key=f"{c} {v:.1f}秒", level="低", how={"A"}))
    return ps, heard, merge(sus)


def srt_caps(f: Path):
    out = []
    for m in re.finditer(r"(\d+):(\d+):(\d+)[,.](\d+) --> [^\n]*\n(.+?)(?:\n\s*\n|\Z)", f.read_text(encoding="utf-8-sig").replace("\r", ""), re.S):
        t = int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]) + int(m[4]) / 1000
        out += [(c, t) for c in norm(m[5])]
    return out


def report(a, ear, sus, cap, out: Path, title: str, name: str) -> int:
    clips = out / name
    if clips.exists():
        for f in clips.glob("*.wav"):
            f.unlink()
    clips.mkdir(parents=True, exist_ok=True)
    rows = [f"# 查重：{title}", "", "每一处都要切出来单独听写确认，把结论写进质检记录。A = 单独一段听写，B = 30 秒一段加口头禅提示词，C = 有字拖太长的片段加提示词再听，D = 在拖长处切开两半分别听。", "",
            "| # | 时间 | 程度 | 类型 | 听到 | 字幕 | 单独复听 | 听法 | 片段 | 结论 |", "|---|---|---|---|---|---|---|---|---|---|"]
    for n, x in enumerate(sus, 1):
        s, e = max(0, x["t"] - 0.8), min(len(a) / SR, x["e"] + 0.8)
        # never re-listen to the clip in one go: whisper would merge the repeat again. Cut at every small gap.
        bits = pieces(a, s, e, gap=0.10, longest=3.0) if x["level"] != "低" and name != "repeats_raw" else []
        again = " / ".join("".join(c for c, _ in ear.hear(p, q, PLAIN)) for p, q in bits)
        text = "" if cap is None else "".join(c for c, t in cap if x["t"] - 2.5 <= t <= x["e"] + 0.5)
        f = clips / f"{n:02d}_{int(s) // 60}m{int(s) % 60:02d}s.wav"
        with wave.open(str(f), "wb") as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
            wf.writeframes((np.clip(a[int(s * SR):int(e * SR)], -1, 1) * 32767).astype(np.int16).tobytes())
        rows.append(f"| {n} | {tc(x['t'])}–{tc(x['e'])} | {x['level']} | {x['kind']}（{x['key']}） | {x['heard']} | {text or '—'} | {again or '—'} | {'+'.join(sorted(x['how']))} | {f.name} | 待确认 |")
        print(f"  {tc(x['t'])}–{tc(x['e'])} [{x['level']}] {x['kind']}（{x['key']}） 听到「{x['heard']}」 字幕「{text or '无'}」" + (f" 复听「{again}」" if again else ""))
    (out / f"{name}.md").write_text("\n".join(rows) + "\n", encoding="utf-8")
    c = {k: sum(x["level"] == k for x in sus) for k in LEVEL}
    print(f"查重：可疑 {len(sus)} 处（高 {c['高']}、中 {c['中']}、低 {c['低']}）→ {out / (name + '.md')}")
    print("机器只能指出可疑处。每处切出来单独听写确认，写进质检记录，处理完才能交付。" if sus else "没有可疑处；语气、同音改口这类听不出的，仍要从头听一遍。")
    return len(sus)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("project", nargs="?")
    ap.add_argument("--edl", action="store_true"); ap.add_argument("--raw", action="store_true")
    ap.add_argument("--audio"); ap.add_argument("--srt"); ap.add_argument("--out")
    ap.add_argument("--model", default="large-v3-turbo")
    a = ap.parse_args()
    py = whisper_python()
    if py != sys.executable:
        return subprocess.run([py, __file__, *sys.argv[1:]]).returncode
    p = None if a.audio else project_root(a.project)
    src = Path(a.audio).expanduser() if a.audio else p / ("work/audio16k.wav" if a.edl or a.raw else "public/cut.mp4")
    out = Path(a.out).expanduser() if a.out else (p / "work" if p else Path.cwd())
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        ffmpeg("-i", src, "-vn", "-ac", "1", "-ar", SR, Path(d) / "a.wav")
        _, x = read_wav_mono(Path(d) / "a.wav")
    spans, cap = [(0.0, len(x) / SR)], None
    if a.edl:
        segs = [i for i in load(p, "edl.json")["items"] if i[0] == "seg"]
        spans, cap = [], []
        for _, s, e, *_r, text in segs:
            if spans and abs(spans[-1][1] - s) < 0.02:
                spans[-1] = (spans[-1][0], e)
            else:
                spans.append((s, e))
            cs = norm(text); cap += [(c, s + (e - s) * k / len(cs)) for k, c in enumerate(cs)]
    elif a.raw:
        cap = [(c, s) for s, _, w in words(p / "work") for c in norm(w)]
    elif a.srt:
        cap = srt_caps(Path(a.srt).expanduser())
    elif p:
        cap = [(c, q["start"] / FPS) for q in load(p, "src/video/timeline.json")["captions"] for c in norm(q["text"])]
    ear = Ear(out / "repeats_cache.json", x, a.model)
    _, _, sus = examine(x, ear, spans, cap)
    name = "repeats_raw" if a.raw else "repeats_edl" if a.edl else "repeats"
    n = report(x, ear, sus, cap, out, src.name + ("（edl 选中的片段）" if a.edl else ""), name)
    if a.raw:   # for prep.py: a finding here is material for the edit list, not a failure
        (out / "repeats_raw.json").write_text(json.dumps([{k: v for k, v in q.items() if k != "how"} for q in sus], ensure_ascii=False), encoding="utf-8")
        return 0
    return 1 if n else 0


if __name__ == "__main__":
    raise SystemExit(main())
