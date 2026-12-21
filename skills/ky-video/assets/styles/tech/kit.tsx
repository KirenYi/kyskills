// ky-video/tech · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-tech-2611
// Tech look: near-black with a cyan grid, cyan + magenta accents, mono labels, glitch-then-rise headlines,
// glowing speaker panel with a REC tag, viewfinder corners on full-frame shots. Components: engine/kitbase.tsx.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {red, ink, grey, sans, mono, bg} from './theme';
import {makeKit, type Look} from '../engine/kitbase';
import type {Geo} from './layout';

export const CYAN = '#36E3FF';
const grid = <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(rgba(54,227,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(54,227,255,0.07) 1px, transparent 1px)`, backgroundSize: '60px 60px'}} />;

export const LOOK: Look = {
  bg, ink, accent: red, grey, muted: '#8A93A8', onAccent: '#07090F',
  title: sans, body: sans, num: {fontFamily: mono, fontWeight: 700},
  wB: 800, wH: 900, titleLS: -2,
  rule: 'rgba(54,227,255,0.55)', listRule: 'rgba(54,227,255,0.22)',
  glow: '0 0 14px rgba(7,9,15,0.95), 0 0 4px rgba(7,9,15,0.95)',
  noteBg: '#0E1220', noteShadow: `0 0 0 1px rgba(54,227,255,0.45), 0 0 34px rgba(54,227,255,0.16)`, noteRot: 0,
  chatBg: '#121829', chatInk: '#AEB7CC', chatHi: red, chatGoodBg: CYAN, chatGoodInk: '#07090F', chatRadius: 14,
  cardBg: bg, backdrop: grid,
  hookBox: {background: 'rgba(7,9,15,0.86)', border: '1px solid rgba(54,227,255,0.55)', boxShadow: '0 0 34px rgba(54,227,255,0.25)', borderRadius: 12},
  stampShadow: '0 0 40px rgba(255,61,165,0.55)',
  caption: {background: '#0E1220', border: '1px solid rgba(54,227,255,0.35)', borderRadius: 10, padding: '10px 28px', color: ink, fontWeight: 600, fontSize: 40, letterSpacing: 1},
  boxRadius: 8, entry: 'glitch', barH: 4, text: ink,
  Kicker: ({text, delay = 0, color = grey}) => {
    const f = useCurrentFrame();
    const n = Math.max(0, Math.min(text.length, Math.floor((f - delay) / 1.5)));
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: mono, fontSize: 22, letterSpacing: 3, color}}>
        <span style={{width: 10, height: 10, borderRadius: 5, background: CYAN, boxShadow: `0 0 10px ${CYAN}`}} />
        {text.slice(0, n)}{n < text.length && <span style={{color: CYAN}}>▍</span>}
      </div>
    );
  },
};
const K = makeKit(LOOK);
export const {glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method, NumberList, CheckList,
  typeNoteSched, TypeNote, ChapterCard, QuoteCard, TitleSting, HookOverlay, CaptionBox} = K;
export const COVER_BACKDROP = grid;

// grid behind everything (seen around the speaker panel and on cards)
export const Backdrop: React.FC = () => grid;
// glowing panel for the speaker card / PiP
export const frameStyle = (g: Geo, layout: string): React.CSSProperties =>
  layout === 'C' || layout === 'D' ? {border: `2px solid ${CYAN}`, boxShadow: `0 0 28px rgba(54,227,255,0.45)`} : {};
const corner = (x: number, y: number, sx: number, sy: number, k: string) => (
  <div key={k} style={{position: 'absolute', left: x, top: y, width: 46, height: 46, borderTop: sy > 0 ? `3px solid ${CYAN}` : undefined, borderBottom: sy < 0 ? `3px solid ${CYAN}` : undefined,
    borderLeft: sx > 0 ? `3px solid ${CYAN}` : undefined, borderRight: sx < 0 ? `3px solid ${CYAN}` : undefined, opacity: 0.75}} />
);
export const FrameDeco: React.FC<{g: Geo; layout: string}> = ({g, layout}) => {
  const f = useCurrentFrame();
  if (layout === 'C' || layout === 'D') {
    return (
      <div style={{position: 'absolute', left: g.x + 16, top: g.y + 14, opacity: g.o, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(7,9,15,0.75)', padding: '4px 12px', borderRadius: 6, fontFamily: mono, fontSize: layout === 'C' ? 18 : 13, color: CYAN, letterSpacing: 2}}>
        <span style={{width: 9, height: 9, borderRadius: 5, background: red, opacity: Math.floor(f / 15) % 2 ? 0.35 : 1}} />REC HOST_CAM
      </div>
    );
  }
  if (layout !== 'A' && layout !== 'B') return null;
  // full-frame shots: darken the left side for the text, viewfinder corners
  return <><div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: 'linear-gradient(90deg, rgba(7,9,15,0.85) 0%, rgba(7,9,15,0.62) 38%, rgba(7,9,15,0) 62%)'}} />{[corner(40, 40, 1, 1, 'a'), corner(1834, 40, -1, 1, 'b'), corner(40, 994, 1, -1, 'c'), corner(1834, 994, -1, -1, 'd')]}</>;
};
