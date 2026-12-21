// ky-video/poster · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-poster-2611
// Poster look: yellow / black / red, heavy sans, words slam down from 2.2x, thick black borders with hard shadows.
// Components come from engine/kitbase.tsx; this file sets the look and the speaker frame.
import React from 'react';
import {red, ink, grey, sans, bg} from './theme';
import {makeKit, type Look} from '../engine/kitbase';
import type {Geo} from './layout';

const hard = (n: number) => `${n}px ${n}px 0 ${ink}`;
// white text with a thick black outline (text-shadow ring works everywhere)
const outline = (w: number) => Array.from({length: 16}, (_, i) => `${(Math.cos((i / 16) * 2 * Math.PI) * w).toFixed(1)}px ${(Math.sin((i / 16) * 2 * Math.PI) * w).toFixed(1)}px 0 ${ink}`).join(', ');
const halftone = <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,13,13,0.09) 2.2px, transparent 2.6px)', backgroundSize: '22px 22px'}} />;

export const LOOK: Look = {
  bg, ink, accent: red, grey, muted: '#3A3520', onAccent: '#fff',
  title: sans, body: sans, num: {fontFamily: sans, fontWeight: 900},
  wB: 900, wH: 900, titleLS: -6,
  rule: ink, listRule: ink,
  glow: '0 0 18px rgba(255,225,77,0.95), 0 0 6px rgba(255,225,77,0.9)',
  noteBg: '#fff', noteShadow: hard(10), noteRot: -2,
  chatBg: '#fff', chatInk: ink, chatHi: red, chatGoodBg: ink, chatGoodInk: '#FFE14D', chatRadius: 18,
  cardBg: bg, backdrop: halftone,
  hookBox: {background: bg, border: `8px solid ${ink}`, boxShadow: hard(12)},
  stampShadow: hard(10),
  caption: {color: '#fff', fontWeight: 900, fontSize: 52, letterSpacing: 1, textShadow: outline(5)},
  boxRadius: 0, entry: 'slam', barH: 14, text: ink,
};
const K = makeKit(LOOK);
export const {glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method, NumberList, CheckList,
  typeNoteSched, TypeNote, ChapterCard, QuoteCard, TitleSting, HookOverlay} = K;
// captions sit bottom-left, like a poster strap line
export const CaptionBox: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', bottom: 60, left: 110, fontFamily: sans, ...LOOK.caption}}>{text}</div>
);
export const COVER_BACKDROP = halftone;

// speaker card: 10px black border, hard shadow, tilted 2° (cards only; full frame stays straight)
export const frameStyle = (g: Geo, layout: string): React.CSSProperties =>
  layout === 'C' || layout === 'D' ? {border: `${layout === 'C' ? 10 : 7}px solid ${ink}`, boxShadow: hard(layout === 'C' ? 16 : 10), transform: 'rotate(2deg)'} : {};
// a red tag on the speaker card
export const FrameDeco: React.FC<{g: Geo; layout: string}> = ({g, layout}) =>
  layout === 'C' ? (
    <div style={{position: 'absolute', left: g.x + g.w - 230, top: g.y - 26, transform: 'rotate(5deg)', background: red, color: '#fff', border: `5px solid ${ink}`, fontFamily: sans, fontWeight: 900, fontSize: 30, padding: '4px 18px', opacity: g.o}}>ON AIR</div>
  ) : null;
