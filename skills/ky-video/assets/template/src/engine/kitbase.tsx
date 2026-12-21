// ky-video/engine · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-kitbase-2611
// Shared component logic for every style package. A style package passes a Look (colours, fonts,
// entry motion, a few decorations) to makeKit() and re-exports the result, overriding any component
// it wants to draw differently. Timing and props stay identical across styles, so scenes.tsx
// works with any style. See references/style-contract.md.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {VProps} from './types';
import {Rise as RiseBase, BlurIn, Odometer, Reveal, ramp, eOut4, typeSchedule, typedAt, typedDoneAt} from './fx';

export type Entry = 'rise' | 'slam' | 'glitch' | 'fade' | 'bounce';
export type Look = {
  bg: string; ink: string; accent: string; grey: string; muted: string; onAccent: string;
  title: string; body: string;                 // font-family for headlines / body text
  num: React.CSSProperties;                    // numbers: "01", chapter number, quote mark
  wB: number; wH: number; titleLS: number;     // bold, heavy weight; letter-spacing of the biggest words
  rule: string; listRule: string;              // thin rules; list separators
  glow: string;                                // text-shadow for text over the speaker video
  noteBg: string; noteShadow: string; noteRot: number;
  chatBg: string; chatInk: string; chatHi: string; chatGoodBg: string; chatGoodInk: string; chatRadius: number;
  cardBg: string;                              // full-screen cards
  hookBox: React.CSSProperties; stampShadow: string;
  caption: React.CSSProperties;                // caption box
  boxRadius: number;                           // checkboxes, small boxes
  entry: Entry;                                // how headlines come in
  barH: number;                                // accent bar height under big words
  backdrop?: React.ReactNode;                  // pattern drawn behind full-screen card content (grid, dots, ...)
  revealFrom?: [number, number];               // where full-screen cards open from (default: the PiP)
  text?: string;                               // default text colour (unset = browser default, as magazine)
  zoneDy?: number;                             // push the left-side text down (e.g. under letterbox bars)
  Kicker?: React.FC<{text: string; delay?: number; color?: string}>; // replaces the small section label
};

const tokens = (t: string) => t.match(/[A-Za-z0-9.%+\-’'“”"]+|\s+|./gu) ?? [];
const backOut = Easing.out(Easing.back(1.7));

export const makeKit = (L: Look) => {
  const {bg, ink, accent: red, grey} = L;
  const serif = L.title, sans = L.body;

  // ---------- headline entry (one look per style, same timing) ----------
  type RP = React.ComponentProps<typeof RiseBase>;
  const Rise: React.FC<RP> = (p) => {
    const f = useCurrentFrame();
    if (L.entry === 'rise') return <RiseBase hiColor={red} {...p} />;
    if (L.entry === 'glitch') {
      // masked rise, plus a cyan/magenta split that settles in the first frames of each token
      const dx = Math.max(0, 1 - (f - p.at) / 10) * 7;
      return <span style={{textShadow: dx > 0.2 ? `${dx}px 0 rgba(54,227,255,.8), ${-dx}px 0 rgba(255,61,165,.8)` : undefined}}><RiseBase hiColor={red} {...p} /></span>;
    }
    const {text, at, d = 16, stagger = 2, hi, hiColor = red, style} = p;
    const hs = hi ? text.indexOf(hi) : -1;
    let pos = 0;
    return (
      <span style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
        {tokens(text).map((t, i) => {
          const start = pos;
          pos += t.length;
          if (/^\s+$/.test(t)) return <span key={i}>{t}</span>;
          const isHi = hs >= 0 && start >= hs && start < hs + hi!.length;
          const c = isHi ? hiColor : undefined;
          if (L.entry === 'slam') {
            const q = eOut4(ramp(f, at + i * stagger, Math.max(6, d * 0.55)));
            return <span key={i} style={{display: 'inline-block', color: c, opacity: Math.min(1, q * 4), transform: `scale(${2.2 - 1.2 * q})`, transformOrigin: '50% 60%'}}>{t}</span>;
          }
          if (L.entry === 'bounce') {
            const q = ramp(f, at + i * stagger, d);
            return <span key={i} style={{display: 'inline-block', color: c, opacity: Math.min(1, q * 3), transform: `translateY(${(1 - backOut(q)) * 0.5}em) rotate(${(1 - backOut(q)) * -6}deg)`}}>{t}</span>;
          }
          // fade: slow, soft (cinema)
          const q = eOut4(ramp(f, at + i * Math.min(stagger, 1), d + 4));
          return <span key={i} style={{display: 'inline-block', color: c, opacity: q, transform: `translateY(${(1 - q) * 16}px)`, filter: `blur(${(1 - q) * 6}px)`}}>{t}</span>;
        })}
      </span>
    );
  };
  const grow = (f: number, s: number, d = 14) => eOut4(ramp(f, s, d)); // rules and underlines
  const ease = Easing.bezier(0.22, 1, 0.36, 1);
  const prog = (f: number, s: number, d = 15) => interpolate(f, [s, s + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const out = (f: number, dur: number, d = 8) => interpolate(f, [dur - d, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const Card: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => (
    <Reveal dur={dur} bg={L.cardBg} cx={L.revealFrom?.[0]} cy={L.revealFrom?.[1]}>{L.backdrop}{children}</Reveal>
  );

  // ---------- helpers ----------
  const glow = L.glow;
  const useSpring = (delay = 0, damping = 200) => {
    const f = useCurrentFrame();
    const {fps} = useVideoConfig();
    return spring({frame: f - delay, fps, config: {damping}});
  };
  const cueAt = (cues: number[], i: number) => cues[Math.min(i, cues.length - 1)] ?? 0;
  const hl = (l: string, hi?: string, color = red) => {
    const parts = hi && l.includes(hi) ? l.split(hi) : [l];
    return parts.length > 1 ? (<>{parts[0]}<span style={{color}}>{hi}</span>{parts[1]}</>) : l;
  };

  // B-zone: left side next to the speaker (layouts A/B), fades out at the end
  const BZone: React.FC<{dur: number; children: React.ReactNode; top?: number}> = ({dur, children, top = 170}) => {
    const f = useCurrentFrame();
    return <div style={{position: 'absolute', left: 130, top: top + (L.zoneDy ?? 0), width: 760, opacity: out(f, dur), textShadow: glow, color: L.text}}>{children}</div>;
  };
  // C-zone: full-screen panel, speaker sits on the right (layout C) or in the PiP (D)
  const CZone: React.FC<{dur: number; children: React.ReactNode; title?: string}> = ({dur, children, title}) => {
    const f = useCurrentFrame();
    return (
      <AbsoluteFill style={{opacity: out(f, dur)}}>
        {title && <div style={{position: 'absolute', left: 120, top: 90}}><Kicker text={title} /></div>}
        {children}
      </AbsoluteFill>
    );
  };
  const DefaultKicker: React.FC<{text: string; delay?: number; color?: string}> = ({text, delay = 0, color = ink}) => {
    const f = useCurrentFrame();
    const p = prog(f, delay);
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: sans, fontSize: 24, letterSpacing: 6, color, opacity: p}}>
        <div style={{width: 48 * p, height: 2, background: red}} />
        {text}
      </div>
    );
  };
  const Kicker = L.Kicker ?? DefaultKicker;

  // ---------- B-zone components (layout A/B) ----------
  const TwoLines: React.FC<VProps & {rows: [string, string, boolean][]; keys?: string[]}> = ({dur, kw, rows, keys = []}) => {
    const f = useCurrentFrame();
    return (
      <BZone dur={dur} top={200}>
        {rows.map(([a, b, hi], i) => {
          const p = prog(f, keys[i] ? kw(keys[i], 30 * i) : 0);
          return (
            <div key={a} style={{display: 'flex', alignItems: 'center', gap: 36, fontFamily: serif, fontSize: 110, fontWeight: L.wB, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, marginBottom: 20}}>
              <span style={{width: 170}}>{a}</span>
              <span style={{fontFamily: sans, fontWeight: 300, fontSize: 70, color: grey}}>→</span>
              <span style={{color: hi ? red : ink}}>{b}</span>
            </div>
          );
        })}
      </BZone>
    );
  };

  const BigWord: React.FC<VProps & {word: string; sub?: string; key2?: string}> = ({dur, word, sub, key2, kw}) => {
    const k0 = key2 ? kw(key2, 0) : 0;
    const f = useCurrentFrame();
    return (
      <BZone dur={dur} top={150}>
        <div style={{fontFamily: serif, fontWeight: L.wH, fontSize: 230, lineHeight: 1, letterSpacing: L.titleLS}}><Rise text={word} at={k0 - 2} d={18} stagger={4} /></div>
        <div style={{width: 120 * grow(f, k0 + 10), height: L.barH, background: red, marginTop: 30}} />
        {sub && <BlurIn at={k0 + 16} size={34}><div style={{fontFamily: sans, fontSize: 34, marginTop: 24}}>{sub}</div></BlurIn>}
      </BZone>
    );
  };

  // "A ≠ B" with B struck through when key2 is spoken; the struck word then fades back and sinks
  const NotEqual: React.FC<VProps & {left: string; right: string; key2: string}> = ({dur, left, right, key2, kw}) => {
    const f = useCurrentFrame();
    const r = kw(key2, 12);
    const strike = grow(f, r + 10, 10);
    const sink = grow(f, r + 20, 14);
    return (
      <BZone dur={dur} top={230}>
        <div style={{display: 'flex', alignItems: 'center', gap: 40, fontFamily: serif, fontWeight: L.wB, fontSize: 120}}>
          <Rise text={left} at={0} stagger={3} />
          <BlurIn at={6} size={120}><span style={{color: red, fontFamily: sans, fontWeight: 300}}>≠</span></BlurIn>
          <span style={{position: 'relative', opacity: 1 - 0.55 * sink, transform: `translateY(${sink * 12}px)`, filter: `blur(${sink * 1.5}px)`}}>
            <Rise text={right} at={r - 2} stagger={3} />
            <span style={{position: 'absolute', left: -10, top: '52%', height: L.barH, background: red, width: `calc(${strike * 100}% + 20px)`, opacity: strike > 0 ? 1 : 0}} />
          </span>
        </div>
      </BZone>
    );
  };

  const Statement: React.FC<VProps & {lines: string[]; hi?: string; size?: number; kicker?: string; key2?: string}> = ({dur, lines, hi, size = 76, kicker, key2, kw}) => {
    const k0 = key2 ? Math.max(0, kw(key2, 0) - 8) : 0;
    return (
      <BZone dur={dur} top={200}>
        {kicker && <BlurIn at={k0} size={24}><Kicker text={kicker} delay={k0} /></BlurIn>}
        <div style={{marginTop: kicker ? 30 : 0}}>
          {lines.map((l, i) => (
            <div key={i} style={{fontFamily: serif, fontWeight: L.wB, fontSize: size, lineHeight: 1.35}}>
              <Rise text={l} at={k0 + 4 + i * 12} hi={hi && l.includes(hi) ? hi : undefined} />
            </div>
          ))}
        </div>
      </BZone>
    );
  };

  const Chat: React.FC<VProps & {text: string; good?: boolean; label?: string; hi?: string; startKey?: string; reply?: string}> = ({dur, text, good, label, hi, startKey, reply, kw}) => {
    const f = useCurrentFrame();
    const t0 = startKey ? kw(startKey, 20) : 0;
    const s = useSpring(t0, 16);
    const shown = Math.floor(interpolate(f, [t0 + 6, t0 + 6 + text.length * 2], [0, text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const t = text.slice(0, shown);
    return (
      <BZone dur={dur} top={230}>
        {label && <Kicker text={label} color={good ? ink : grey} />}
        <div style={{marginTop: 26, display: 'inline-block', padding: '28px 40px', borderRadius: L.chatRadius, borderBottomLeftRadius: Math.min(6, L.chatRadius), background: good ? L.chatGoodBg : L.chatBg, color: good ? L.chatGoodInk : L.chatInk, fontFamily: sans, fontSize: 46, transform: `scale(${s})`, transformOrigin: 'left bottom', textShadow: 'none', maxWidth: 700, lineHeight: 1.5}}>
          {hi && t.includes(hi) ? hl(t, hi, L.chatHi) : t}
        </div>
        {reply && <div style={{fontFamily: sans, fontSize: 30, color: grey, marginTop: 24, opacity: prog(f, 40)}}>{reply}</div>}
      </BZone>
    );
  };

  const Method: React.FC<VProps & {n: string; title: string; sub?: string}> = ({dur, n, title, sub}) => {
    const f = useCurrentFrame();
    const s = useSpring(0, 200);
    return (
      <BZone dur={dur} top={210}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
          <span style={{...L.num, fontSize: 130, color: red, opacity: s, transform: `translateY(${(1 - s) * 30}px)`, display: 'inline-block'}}>{n}</span>
          <span style={{fontFamily: serif, fontWeight: L.wB, fontSize: 96}}><Rise text={title} at={4} stagger={3} /></span>
        </div>
        <div style={{height: 2, background: L.rule, width: 640 * grow(f, 8, 20), marginTop: 10}} />
        {sub && <BlurIn at={16} size={38}><div style={{fontFamily: sans, fontSize: 38, marginTop: 26}}>{sub}</div></BlurIn>}
      </BZone>
    );
  };

  const NumberList: React.FC<VProps & {title: string; items: string[]}> = ({dur, title, items}) => {
    const f = useCurrentFrame();
    return (
      <BZone dur={dur} top={130}>
        <Kicker text={title} />
        <div style={{marginTop: 20}}>
          {items.map((t, i) => {
            const p = prog(f, 6 + i * 5);
            return (
              <div key={t} style={{display: 'flex', alignItems: 'baseline', gap: 24, padding: '8px 0', borderBottom: `1.5px solid ${L.listRule}`, opacity: p, transform: `translateX(${(1 - p) * -20}px)`, width: 560}}>
                <span style={{...L.num, color: red, fontSize: 34}}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{fontFamily: serif, fontWeight: L.wB, fontSize: 44}}>{t}</span>
              </div>
            );
          })}
        </div>
      </BZone>
    );
  };

  const CheckList: React.FC<VProps & {title: string; items: string[]}> = ({dur, cues, title, items}) => {
    const f = useCurrentFrame();
    return (
      <BZone dur={dur} top={150}>
        <Kicker text={title} />
        <div style={{marginTop: 24}}>
          {items.map((t, i) => {
            const p = prog(f, cueAt(cues, i + 1));
            return (
              <div key={t} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '14px 0', opacity: 0.15 + 0.85 * p}}>
                <span style={{width: 46, height: 46, border: `3px solid ${p > 0.5 ? red : ink}`, borderRadius: L.boxRadius, display: 'flex', alignItems: 'center', justifyContent: 'center', color: red, fontSize: 34, fontWeight: 700, fontFamily: sans}}>{p > 0.3 ? '✓' : ''}</span>
                <span style={{fontFamily: serif, fontWeight: L.wB, fontSize: 46}}>{t}</span>
              </div>
            );
          })}
        </div>
      </BZone>
    );
  };

  // sticky note with typed text; draft (optional) is typed in grey, deleted, then `text` is typed at startKey
  const typeNoteSched = (p: VProps, text: string, draft?: string, startKey?: string) =>
    typeSchedule(text, draft, draft ? 4 : 10, startKey ? p.kw(startKey, 30) : draft ? 30 : 10);
  const TypeNote: React.FC<VProps & {label: string; text: string; draft?: string; startKey?: string}> = (p) => {
    const {dur, label, text, draft, startKey} = p;
    const f = useCurrentFrame();
    const sc = typeNoteSched(p, text, draft, startKey);
    const t = typedAt(f, sc);
    const s = useSpring(0, 14);
    const typing = typedAt(f - 3, sc) !== t;
    const cursor = typing || Math.sin(f * 0.32) > -0.3;
    return (
      <BZone dur={dur} top={220}>
        <div style={{background: L.noteBg, width: 720, padding: '44px 48px', boxShadow: L.noteShadow, transform: `rotate(${L.noteRot * s}deg) scale(${s})`, textShadow: 'none', borderRadius: L.boxRadius}}>
          <div style={{fontFamily: sans, fontSize: 24, color: grey, letterSpacing: 4}}>{label}</div>
          <div style={{fontFamily: serif, fontWeight: L.wB, fontSize: 52, marginTop: 20, minHeight: 80, whiteSpace: 'nowrap', color: draft && f < sc.t2 ? grey : ink}}>
            {t}<span style={{display: 'inline-block', width: 4, height: 54, marginLeft: 4, verticalAlign: -6, background: red, opacity: cursor ? 1 : 0}} />
          </div>
          <div style={{height: 2, background: red, width: 520 * grow(f, typedDoneAt(sc) + 4, 16), marginTop: 8}} />
        </div>
      </BZone>
    );
  };

  // ---------- full-screen cards (layout E/D) ----------
  const CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const ChapterCard: React.FC<VProps & {n: string; title: string; sub: string; tag?: string}> = ({dur, n, title, sub, tag = ''}) => {
    const f = useCurrentFrame();
    const isNum = /^\d+$/.test(n);
    const prev = isNum ? String(Math.max(0, Number(n) - 1)).padStart(n.length, '0') : n;
    return (
      <Card dur={dur}>
        <div style={{position: 'absolute', top: 70, left: 120, right: 120, display: 'flex', justifyContent: 'space-between', fontSize: 22, letterSpacing: 6, fontFamily: sans, color: L.text}}>
          <BlurIn at={6} size={22}><span>第{CN[Number(n) - 1]}章 · CHAPTER {n}</span></BlurIn><span style={{color: red}}>{tag}</span>
        </div>
        <div style={{position: 'absolute', top: 118, left: 120, height: 2, background: L.rule, width: 1680 * grow(f, 4, 26)}} />
        <div style={{position: 'absolute', left: 120, top: 250, ...L.num, fontSize: 220, color: red, lineHeight: 1}}>
          {isNum ? <Odometer from={prev} to={n} at={8} d={20} /> : <Rise text={n} at={8} />}
        </div>
        <div style={{position: 'absolute', left: 120, top: 520, fontFamily: serif, fontWeight: L.wH, fontSize: 120, color: L.text}}>
          <Rise text={title} at={12} stagger={2} hi="？" />
        </div>
        <div style={{position: 'absolute', left: 120, top: 700, width: 120 * grow(f, 24), height: L.barH, background: red}} />
        <BlurIn at={28} size={30} style={{position: 'absolute', left: 120, top: 740}}>
          <div style={{fontFamily: sans, fontSize: 30, color: L.muted, letterSpacing: 2}}>{sub}</div>
        </BlurIn>
      </Card>
    );
  };

  const QuoteCard: React.FC<VProps & {en: string; zh: string; who: string; hi?: string}> = ({dur, en, zh, who, hi}) => (
    <Card dur={dur}>
      <div style={{position: 'absolute', left: 140, top: 60, fontFamily: serif, fontSize: 320, color: red, lineHeight: 1}}><Rise text="“" at={4} d={20} /></div>
      <div style={{position: 'absolute', left: 160, top: 300, width: 1180, color: L.text}}>
        <BlurIn at={8} size={50} d={20}><div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 50, lineHeight: 1.4}}>{en}</div></BlurIn>
        <div style={{fontFamily: serif, fontWeight: L.wB, fontSize: 52, marginTop: 40, whiteSpace: 'normal'}}><Rise text={zh} at={20} stagger={1} hi={hi} style={{whiteSpace: 'normal'}} /></div>
        <BlurIn at={36} size={30}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 50, fontFamily: sans, fontSize: 30}}>
            <div style={{width: 60, height: 2, background: L.rule}} />{who}
          </div>
        </BlurIn>
      </div>
    </Card>
  );

  // title card right after the hook
  const TitleSting: React.FC<VProps & {word: string; sub: string}> = ({dur, word, sub}) => {
    const f = useCurrentFrame();
    const {fps} = useVideoConfig();
    const s = spring({frame: f, fps, config: {damping: 200}});
    const q = sub.endsWith('？') ? sub.slice(0, -1) : sub;
    return (
      <AbsoluteFill style={{background: L.cardBg, color: L.text, opacity: interpolate(f, [0, 4, dur - 6, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        {L.backdrop}
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `scale(${1 + 0.03 * s})`}}>
          <div style={{fontFamily: serif, fontWeight: L.wH, fontSize: 300, lineHeight: 1}}><Rise text={word} at={0} d={14} stagger={4} /></div>
          <div style={{fontFamily: serif, fontSize: 72, marginTop: 30}}><Rise text={q + (q !== sub ? '？' : '')} at={10} d={12} stagger={1} hi="？" /></div>
          <div style={{width: 120 * grow(f, 18, 12), height: L.barH, background: red, margin: '36px auto 0'}} />
        </div>
      </AbsoluteFill>
    );
  };

  // ---------- hook headline over the opening clip ----------
  const HookOverlay: React.FC<VProps & {lines: string[]; hi: string; stamp?: string; payKey?: string}> = ({dur, lines, hi, stamp, payKey, kw}) => {
    const f = useCurrentFrame();
    const {fps} = useVideoConfig();
    const pay = payKey ? kw(payKey, Math.round(dur * 0.8)) - 4 : 1e9;
    const slam = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
    const st = spring({frame: f - pay, fps, config: {damping: 10, mass: 0.5}});
    return (
      <div style={{position: 'absolute', left: 100, top: 110, width: 860, opacity: out(f, dur, 6)}}>
        <div style={{display: 'inline-block', padding: '34px 44px 40px', transform: `scale(${0.85 + 0.15 * slam})`, transformOrigin: 'left top', opacity: Math.min(1, slam * 1.4), ...L.hookBox}}>
          {lines.map((l, i) => (
            <div key={i} style={{fontFamily: serif, fontWeight: L.wH, fontSize: i === 0 ? 64 : 84, lineHeight: 1.25, color: ink, opacity: 1 - 0.55 * Math.min(1, Math.max(0, st))}}><Rise text={l} at={3 + i * 8} stagger={1} hi={l.includes(hi) ? hi : undefined} /></div>
          ))}
        </div>
        {stamp && f >= pay && (
          <div style={{position: 'absolute', left: 60, bottom: -150, transform: `rotate(-6deg) scale(${2.2 - 1.2 * st})`, opacity: Math.min(1, st * 2), fontFamily: serif, fontWeight: L.wH, fontSize: 150, color: L.onAccent, background: red, padding: '0 36px', lineHeight: 1.25, boxShadow: L.stampShadow}}>{stamp}</div>
        )}
      </div>
    );
  };

  // ---------- captions ----------
  const CaptionBox: React.FC<{text: string}> = ({text}) => (
    <div style={{position: 'absolute', bottom: 56, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: sans, ...L.caption}}>{text}</div>
    </div>
  );

  return {Rise, grow, prog, out, Card, glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method,
    NumberList, CheckList, typeNoteSched, TypeNote, ChapterCard, QuoteCard, TitleSting, HookOverlay, CaptionBox};
};
export type Kit = ReturnType<typeof makeKit>;
