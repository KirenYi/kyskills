// ky-video/cinema · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-cinema-2611
// Cinema look: dark grade, warm gold accent, light serif, slow fade + de-blur entries, 2.39:1 letterbox on
// talking shots with the captions inside the bottom bar. Components come from engine/kitbase.tsx.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {red, ink, grey, serif, sans, bg} from './theme';
import {makeKit, type Look} from '../engine/kitbase';
import {TL} from '../engine/tl';
import type {Geo} from './layout';

const GOLD = red;
export const LOOK: Look = {
  bg, ink, accent: GOLD, grey, muted: '#A39C90', onAccent: '#0B0B0C',
  title: serif, body: sans, num: {fontFamily: serif, fontStyle: 'italic', fontWeight: 300},
  wB: 400, wH: 600, titleLS: 4,
  rule: 'rgba(237,230,218,0.45)', listRule: 'rgba(237,230,218,0.2)',
  glow: '0 2px 22px rgba(0,0,0,0.65), 0 0 4px rgba(0,0,0,0.5)',
  noteBg: '#141310', noteShadow: '0 0 0 1px rgba(217,178,111,0.45), 0 20px 50px rgba(0,0,0,0.5)', noteRot: 0,
  chatBg: '#1C1B19', chatInk: '#CFC8BC', chatHi: GOLD, chatGoodBg: '#EDE6DA', chatGoodInk: '#0B0B0C', chatRadius: 6,
  cardBg: bg,
  hookBox: {background: 'rgba(11,11,12,0.72)', borderLeft: `2px solid ${GOLD}`},
  stampShadow: '0 10px 40px rgba(0,0,0,0.6)',
  caption: {color: ink, fontWeight: 300, fontSize: 36, letterSpacing: 4},
  boxRadius: 0, entry: 'fade', barH: 2, text: ink, zoneDy: 40,
  Kicker: ({text, color = GOLD}) => {
    const f = useCurrentFrame();
    const p = interpolate(f, [0, 18], [0, 1], {extrapolateRight: 'clamp'});
    return (
      <div style={{fontFamily: sans, fontWeight: 300, fontSize: 22, letterSpacing: 10, color, opacity: p}}>
        {text}
        <div style={{width: 40 * p, height: 1, background: GOLD, marginTop: 14}} />
      </div>
    );
  },
};
const K = makeKit(LOOK);
export const {glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method, NumberList, CheckList,
  typeNoteSched, TypeNote, ChapterCard, QuoteCard, TitleSting, HookOverlay} = K;
export const COVER_BACKDROP = null;

// letterbox: 2.39:1 bars on talking shots (A/B/C); full-screen cards (D/E) use the whole frame
export const BAR = Math.round((1080 - 1920 / 2.39) / 2);
const barsAt = (f: number) => {
  const i = TL.shots.findIndex((s) => f >= s.start && f < s.end);
  const on = (k: number) => ['A', 'B', 'C'].includes(TL.shots[k]?.layout ?? 'A');
  if (i < 0) return 1;
  const cur = on(i) ? 1 : 0, prev = i > 0 && on(i - 1) ? 1 : 0;
  return prev + (cur - prev) * interpolate(f, [TL.shots[i].start, TL.shots[i].start + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};
export const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  const h = BAR * barsAt(f);
  return <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, background: '#000'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: '#000'}} />
  </>;
};
// captions: small light text centred in the bottom bar
export const CaptionBox: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: BAR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, ...LOOK.caption}}>{text}</div>
);
// colour grade on the speaker; a thin gold hairline around the PiP
export const frameStyle = (g: Geo, layout: string): React.CSSProperties => ({
  filter: layout === 'D' ? 'contrast(1.06) saturate(0.85) sepia(0.08)' : 'contrast(1.1) saturate(0.78) brightness(0.8) sepia(0.12)',
  boxShadow: layout === 'D' ? `0 0 0 1px rgba(217,178,111,0.6), 0 20px 50px rgba(0,0,0,0.6)` : 'none',
});
// talking shots: darken the left side so the light text over the video stays readable
export const FrameDeco: React.FC<{g: Geo; layout: string}> = ({g, layout}) =>
  layout === 'A' || layout === 'B' ? (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: g.o, background: 'linear-gradient(90deg, rgba(5,5,6,0.82) 0%, rgba(5,5,6,0.6) 38%, rgba(5,5,6,0) 62%)'}} />
  ) : layout === 'C' ? (
    <div style={{position: 'absolute', left: g.x, top: 0, width: 220, height: 1080, background: `linear-gradient(90deg, ${'#0B0B0C'}, rgba(11,11,12,0))`}} />
  ) : null;
