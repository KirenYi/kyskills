// ky-video/spectrum · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-spectrum-2611
// Spectrum look: near-black, hairlines, one neon accent, mono numbers, masked rises with long expo-out.
// Chapter cards are periodic-table tiles; full-screen cards carry an emission-line strip as the signature.
// Components come from engine/kitbase.tsx.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {red, ink, grey, sans, mono, bg} from './theme';
import {makeKit, type Look} from '../engine/kitbase';
import {BlurIn, Odometer, ramp, eOut4} from '../engine/fx';
import type {VProps} from '../engine/types';
import type {Geo} from './layout';

const NEON = red;
// emission lines (relative positions + strength), drawn as a thin strip at the bottom of cards
const LINES: [number, number][] = [[0.06, 0.35], [0.19, 0.5], [0.31, 0.3], [0.47, 0.6], [0.52, 1], [0.555, 0.85], [0.6, 0.7], [0.64, 0.95], [0.68, 0.55], [0.73, 0.8], [0.79, 0.4], [0.88, 0.3]];
const Spectrum: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 70, height: 34, borderTop: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
      {LINES.map(([x, k], i) => {
        const p = eOut4(ramp(f, 6 + i * 2, 12));
        return <div key={i} style={{position: 'absolute', left: `${x * 100}%`, top: 0, bottom: 0, width: 3, background: NEON, opacity: k * p, boxShadow: `0 0 ${10 * k}px ${NEON}`}} />;
      })}
      <div style={{position: 'absolute', right: 0, top: 44, fontFamily: mono, fontSize: 14, letterSpacing: 3, color: grey}}>EMISSION · 400–700 nm</div>
    </div>
  );
};
const backdrop = <><Spectrum /><div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 40% 40%, rgba(255,255,255,0.035), rgba(0,0,0,0) 60%)'}} /></>;

export const LOOK: Look = {
  bg, ink, accent: NEON, grey, muted: '#9A9AA0', onAccent: '#08080A',
  title: sans, body: sans, num: {fontFamily: mono, fontWeight: 300},
  wB: 700, wH: 800, titleLS: -3,
  rule: 'rgba(255,255,255,0.18)', listRule: 'rgba(255,255,255,0.1)',
  glow: '0 0 16px rgba(8,8,10,0.9), 0 0 4px rgba(8,8,10,0.9)',
  noteBg: '#111114', noteShadow: '0 0 0 1px rgba(255,255,255,0.12), 0 24px 60px rgba(0,0,0,0.5)', noteRot: 0,
  chatBg: '#16161A', chatInk: '#B9B9BF', chatHi: NEON, chatGoodBg: ink, chatGoodInk: '#08080A', chatRadius: 10,
  cardBg: bg, backdrop,
  hookBox: {background: 'rgba(8,8,10,0.84)', borderLeft: `3px solid ${NEON}`, boxShadow: '0 0 50px rgba(255,91,36,0.14)'},
  stampShadow: '0 0 44px rgba(255,91,36,0.5)',
  caption: {background: 'rgba(8,8,10,0.6)', padding: '8px 26px', color: ink, fontWeight: 500, fontSize: 40, letterSpacing: 1, borderRadius: 4},
  boxRadius: 2, entry: 'rise', barH: 2, text: ink,
  Kicker: ({text, color = grey}) => {
    const f = useCurrentFrame();
    const p = eOut4(ramp(f, 0, 16));
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: mono, fontSize: 20, letterSpacing: 5, color, opacity: p}}>
        <span style={{width: 8, height: 8, background: NEON, boxShadow: `0 0 10px ${NEON}`}} />{text}
        <span style={{width: 120 * p, height: 1, background: 'rgba(255,255,255,0.2)'}} />
      </div>
    );
  },
};
const K = makeKit(LOOK);
export const {glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method, NumberList, CheckList,
  typeNoteSched, TypeNote, QuoteCard, TitleSting, HookOverlay, CaptionBox} = K;
export const COVER_BACKDROP = null;

// chapter card = a periodic-table tile (number rolls in like an atomic number), title beside it
export const ChapterCard: React.FC<VProps & {n: string; title: string; sub: string; tag?: string}> = ({dur, n, title, sub, tag = ''}) => {
  const f = useCurrentFrame();
  const isNum = /^\d+$/.test(n);
  const prev = isNum ? String(Math.max(0, Number(n) - 1)).padStart(n.length, '0') : n;
  const t = eOut4(ramp(f, 2, 18));
  const lit = Math.min(1, Math.max(0, (f - 14) / 3)) * (f > 16 && f < 20 ? 0.6 : 1); // neon flickers on
  return (
    <K.Card dur={dur}>
      <div style={{position: 'absolute', left: 120, top: 220, width: 360, height: 420, border: `2px solid rgba(255,91,36,${0.25 + 0.6 * lit})`, borderRadius: 6, boxShadow: `0 0 ${40 * lit}px rgba(255,91,36,0.35), inset 0 0 ${30 * lit}px rgba(255,91,36,0.12)`, opacity: t, transform: `translateY(${(1 - t) * 30}px)`, color: ink}}>
        <div style={{position: 'absolute', left: 26, top: 20, fontFamily: mono, fontSize: 40, color: NEON}}>{isNum ? <Odometer from={prev} to={n} at={8} d={20} /> : n}</div>
        <div style={{position: 'absolute', right: 26, top: 30, fontFamily: mono, fontSize: 18, letterSpacing: 3, color: grey}}>{tag}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: sans, fontWeight: 800, fontSize: 170, lineHeight: 1, color: ink, textShadow: `0 0 ${30 * lit}px rgba(255,91,36,0.55)`}}>{[...title][0]}</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: mono, fontSize: 18, letterSpacing: 4, color: grey}}>CHAPTER {n}</div>
      </div>
      <div style={{position: 'absolute', left: 560, top: 330, fontFamily: sans, fontWeight: 800, fontSize: 110, color: ink, letterSpacing: -3}}><K.Rise text={title} at={12} stagger={2} hi="？" /></div>
      <div style={{position: 'absolute', left: 560, top: 480, width: 900 * K.grow(f, 22, 24), height: 1, background: 'rgba(255,255,255,0.25)'}} />
      <BlurIn at={28} size={30} style={{position: 'absolute', left: 560, top: 510}}>
        <div style={{fontFamily: sans, fontSize: 32, color: '#9A9AA0', letterSpacing: 2}}>{sub}</div>
      </BlurIn>
    </K.Card>
  );
};

// full-frame talking shots: darken the left side for the text
export const FrameDeco: React.FC<{g: Geo; layout: string}> = ({layout}) =>
  layout === 'A' || layout === 'B' ? (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: 'linear-gradient(90deg, rgba(8,8,10,0.85) 0%, rgba(8,8,10,0.6) 38%, rgba(8,8,10,0) 62%)'}} />
  ) : null;
export const frameStyle = (g: Geo, layout: string): React.CSSProperties =>
  layout === 'C' || layout === 'D' ? {boxShadow: '0 0 0 1px rgba(255,255,255,0.14), 0 30px 60px rgba(0,0,0,0.6)', filter: 'saturate(0.9) contrast(1.05)'} : {filter: 'saturate(0.9) contrast(1.05)'};
