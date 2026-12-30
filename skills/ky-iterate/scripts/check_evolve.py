#!/usr/bin/env python3
"""检查哪些 Skill 的真实使用记录够条件进化。只读，不联网，不改任何文件。

Copyright (c) 2026 Kiren Yi (KY). All rights reserved. See kyskills LICENSE. · KYITERATE-check-2611

用法：python3 check_evolve.py --root <放 skills/ 和 进化/ 的目录> [Skill 名 ...]
退出码：0 = 至少一个够条件；1 = 一个够条件的都没有（都不够，或记录有错）。记录有错一定会写出「记录有错」。
一次查多个时，0 不代表每个都没问题：要进化哪个，就单独点名再查一次，只对那次退出码是 0 的继续。
"""
from __future__ import annotations

import argparse
import re
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

SECTION = "## 使用记录（固定格式）"
USE_FIELDS = ("请求和输入", "能重做", "结果", "用户反应", "毛病")
GEN_FIELDS = ("从哪代来", "改了什么", "依据", "考题", "留出", "已算到", "正文字数", "凭什么")
USE_HEAD = re.compile(r"^### (U\d{3,})[｜|](\d{4}-\d{2}-\d{2})[｜|]真实使用$")
GEN_HEAD = re.compile(r"^## 第 (\d+) 代[｜|](\d{4}-\d{2}-\d{2})[｜|](起点|留下|淘汰|人工改|退回)$")
FIELD = re.compile(r"^- ([^：:]+)[：:]\s*(.*)$")


class BadRecord(Exception):
    pass


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8-sig")
    except (OSError, UnicodeError) as exc:
        raise BadRecord(f"读不了 {path}：{exc}") from exc


def visible_lines(text: str, name: str) -> list[tuple[int, str]]:
    """去掉代码块（里面是格式示范，不算记录），保留行号。"""
    out, fenced = [], False
    for number, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith("```"):
            fenced = not fenced
        elif not fenced:
            out.append((number, line.rstrip()))
    if fenced:
        raise BadRecord(f"{name} 有没写完的代码块")
    return out


def entries(lines, head, fields, name):
    """按标题切条，每条的栏目必须齐全、不重复、不为空。"""
    found, current, last = [], None, None
    for number, line in lines:
        if line.startswith("#"):
            match = head.match(line)
            if not match:
                raise BadRecord(f"{name} 第 {number} 行的标题看不懂：{line}")
            if not is_date(match.group(2)):
                raise BadRecord(f"{name} 第 {number} 行的日期不对：{match.group(2)}")
            current, last = {"head": match.groups(), "line": number}, None
            found.append(current)
        elif line.strip() and current is None:
            if line.startswith("- "):
                raise BadRecord(f"{name} 第 {number} 行的内容不属于任何一条记录")
        elif line.strip():
            match = FIELD.match(line)
            if match:
                last = match.group(1).strip()
                if last not in fields:
                    raise BadRecord(f"{name} 第 {number} 行多了一栏：{last}")
                if last in current:
                    raise BadRecord(f"{name} 第 {number} 行重复了一栏：{last}")
                current[last] = match.group(2).strip()
            elif line[0].isspace() and last:
                current[last] = f"{current[last]}\n{line.strip()}".strip()
            else:
                raise BadRecord(f"{name} 第 {number} 行看不懂：{line}")
    for item in found:
        missing = [field for field in fields if not item.get(field)]
        if missing:
            raise BadRecord(f"{name} 第 {item['line']} 行那条缺：{'、'.join(missing)}")
    return found


def is_date(value: str) -> bool:
    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def split(value: str) -> list[str]:
    return [part.strip() for part in re.split(r"[；;、，,\n]", value) if part.strip()]


def load_uses(path: Path) -> list[dict]:
    name = path.name
    lines = visible_lines(read(path), name)
    starts = [i for i, (_, line) in enumerate(lines) if line == SECTION]
    if len(starts) != 1:
        raise BadRecord(f"{name} 应该正好有一个「{SECTION}」，现在有 {len(starts)} 个")
    for number, line in lines[: starts[0]]:
        if re.match(r"^#+\s*U\d+", line):
            raise BadRecord(f"{name} 第 {number} 行的记录写在了「{SECTION}」前面，不会被算到")
    uses, previous = [], 0
    for item in entries(lines[starts[0] + 1 :], USE_HEAD, USE_FIELDS, name):
        uid = item["head"][0]
        if int(uid[1:]) <= previous:
            raise BadRecord(f"{name} 第 {item['line']} 行的编号 {uid} 重复或没有往后排")
        previous = int(uid[1:])
        if not item["能重做"].startswith(("能", "不能")):
            raise BadRecord(f"{name} {uid} 的「能重做」只能以「能」或「不能」开头")
        labels = split(item["毛病"])
        if "无" in labels and len(labels) > 1:
            raise BadRecord(f"{name} {uid} 的「毛病」又写「无」又写标签")
        uses.append({
            "id": uid,
            "n": previous,
            "redo": item["能重做"].startswith("能"),
            "ask": "".join(item["请求和输入"].split()),
            "labels": set() if labels == ["无"] else set(labels),
        })
    return uses


def load_generations(folder: Path, uses: list[dict]) -> dict:
    path = folder / "进化记录.md"
    name = path.name
    lines = visible_lines(read(path), name)
    known = {use["id"] for use in uses}
    first = next((i for i, (_, line) in enumerate(lines) if line.startswith("## 第")), None)
    if first is None:
        raise BadRecord(f"{name} 里没有任何一代")
    top = [m.group(1) for _, line in lines[:first] if (m := re.match(r"^当前：第 (\d+) 代$", line))]
    if len(top) != 1:
        raise BadRecord(f"{name} 开头应该正好有一行「当前：第 N 代」")

    basis, tested, counted, newest, alive = set(), set(), 0, 0, None
    for item in entries(lines[first:], GEN_HEAD, GEN_FIELDS, name):
        number, kind = int(item["head"][0]), item["head"][2]
        ids = {}
        for field in ("依据", "考题", "留出", "已算到"):
            parts = [] if item[field] == "无" else split(item[field])
            if field == "依据" and kind not in ("留下", "淘汰"):
                parts = [part for part in parts if re.fullmatch(r"U\d+", part)]
            unknown = [part for part in parts if part not in known]
            if unknown:
                raise BadRecord(f"{name} 第 {item['line']} 行那代的「{field}」对不上使用记录：{'、'.join(unknown)}")
            ids[field] = parts
        if len(ids["已算到"]) > 1:
            raise BadRecord(f"{name} 第 {item['line']} 行那代的「已算到」只能写一个编号或「无」")
        if kind in ("留下", "淘汰") and not (ids["依据"] and ids["已算到"]):
            raise BadRecord(f"{name} 第 {item['line']} 行那代没写依据或已算到哪条，会让旧记录重复算")
        if kind in ("起点", "留下", "人工改"):
            if number <= newest:
                raise BadRecord(f"{name} 第 {item['line']} 行的代数重复或没有往后排")
            newest = number
        if kind == "退回" and number > newest:
            raise BadRecord(f"{name} 第 {item['line']} 行退回到不存在的第 {number} 代")
        if kind != "淘汰":
            alive = number
        basis.update(ids["依据"])
        tested.update(ids["考题"] + ids["留出"])
        counted = max([counted, *(int(part[1:]) for part in ids["已算到"])])
    if alive != int(top[0]):
        raise BadRecord(f"{name} 写的当前是第 {top[0]} 代，但最后留下的是第 {alive} 代")
    if not (folder / f"第{alive}代" / "SKILL.md").is_file():
        raise BadRecord(f"第 {alive} 代没有存档，换掉以后退不回来")
    return {"now": alive, "basis": basis, "tested": tested, "counted": counted}


def check(name: str, factory: Path) -> tuple[bool, list[str]]:
    uses = load_uses(factory / "skills" / name / "验证记录.md")
    past = load_generations(factory / "进化" / name, uses)

    by_label = defaultdict(list)
    for use in uses:
        if use["id"] not in past["basis"]:
            for label in use["labels"]:
                by_label[label].append(use["id"])
    fresh = [use for use in uses if use["n"] > past["counted"]]
    fresh_bad = [use["id"] for use in fresh if use["labels"] and use["id"] not in past["basis"]]

    reasons = [(f"同一个毛病「{label}」出现 {len(ids)} 次：{'、'.join(ids)}", ids)
               for label, ids in sorted(by_label.items()) if len(ids) >= 2]
    if len(fresh) >= 3 and fresh_bad:
        reasons.append((f"上次之后真实用了 {len(fresh)} 次，有毛病的是：{'、'.join(fresh_bad)}", fresh_bad))

    # 看得见的题要带着这次的毛病；留出题要没考过，内容也不能和看得见的题一样
    asks = {use["id"]: use["ask"] for use in uses if use["redo"]}
    seen = {use["ask"] for use in uses if use["id"] in past["tested"]}
    unused = [uid for uid, ask in asks.items() if uid not in past["tested"] and ask not in seen]
    detail = [f"现在是第 {past['now']} 代；上次之后真实用了 {len(fresh)} 次"]
    if not reasons:
        single = [f"「{label}」{ids[0]}" for label, ids in sorted(by_label.items())]
        if single:
            detail.append("只出现过 1 次的毛病：" + "、".join(single))
        return False, detail
    ready = False
    for reason, ids in reasons:
        detail.append("依据：" + reason)
        shown = [uid for uid in ids if uid in asks]
        pairs = [(uid, [other for other in unused if asks[other] != asks[uid]]) for uid in shown]
        pairs = [(uid, others) for uid, others in pairs if others]
        if pairs:
            ready = True
            detail += [f"  可以这样分题：{uid} 当看得见的题，留出题从 {'、'.join(others)} 里选" for uid, others in pairs]
        elif not shown:
            detail.append("  毛病够了，但考题不够：带这个毛病的记录都不能重做，没有看得见的题")
        else:
            detail.append(f"  毛病够了，但考题不够：{'、'.join(shown)} 能当看得见的题，但没有另一条内容不同、能重做、没考过的留作验收")
    return ready, detail


class Parser(argparse.ArgumentParser):
    def error(self, message):  # 用法错也归到退出码 1，并且说清楚
        print(f"记录有错：命令写得不对：{message}")
        raise SystemExit(1)


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = Parser(description="检查哪些 Skill 够条件进化（只读）")
    parser.add_argument("skills", nargs="*", help="不写就检查「进化」目录里的全部 Skill")
    parser.add_argument("--root", type=Path, help="放 skills/ 和 进化/ 的目录，必填")
    args = parser.parse_args()
    if args.root is None:
        parser.error("要加 --root，写放 skills/ 和 进化/ 的那个目录")
    args.root = args.root.expanduser()

    lineage = args.root / "进化"
    names = args.skills or (sorted(p.name for p in lineage.iterdir() if p.is_dir()) if lineage.is_dir() else [])
    if not names:
        print(f"记录有错：{lineage} 里没有接入的 Skill")
        return 1
    ready, broken = [], []
    for name in names:
        try:
            ok, detail = check(name, args.root)
        except BadRecord as exc:
            broken.append(name)
            print(f"【记录有错】{name}：{exc}")
            continue
        if ok:
            ready.append(name)
        print(f"【{'够条件' if ok else '不够'}】{name}")
        for line in detail:
            print("  " + line)
    print(f"结论：够条件 {len(ready)} 个{'（' + '、'.join(ready) + '）' if ready else ''}；"
          f"记录有错 {len(broken)} 个{'（' + '、'.join(broken) + '），修好之前不算查过' if broken else ''}")
    return 0 if ready else 1


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:  # 任何意外都要说出来，不能看起来像「不够条件」
        print(f"记录有错：检查没做完，{type(exc).__name__}: {exc}")
        raise SystemExit(1)
