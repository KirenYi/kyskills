// ky-video/paper · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-paper-2611
// Paper look: dotted notebook paper, ink serif, coral + blue + highlighter yellow, words bounce on,
// speaker in a polaroid with tape, white rounded captions. Components come from engine/kitbase.tsx.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {red, ink, grey, serif, sans, bg} from './theme';
import {makeKit, type Look} from '../engine/kitbase';
import type {Geo} from './layout';

export const BLUE = '#3C6FB5';
export const MARKER = '#FFE066';
const dots = <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(43,42,40,0.16) 1.6px, transparent 1.9px)', backgroundSize: '30px 30px'}} />;

export const LOOK: Look = {
  bg, ink, accent: red, grey, muted: '#6E685E', onAccent: '#fff',
  title: serif, body: sans, num: {fontFamily: serif, fontWeight: 900, color: BLUE},
  wB: 900, wH: 900, titleLS: -2,
  rule: ink, listRule: 'rgba(43,42,40,0.3)',
  glow: '0 0 16px rgba(243,236,221,0.95), 0 0 5px rgba(243,236,221,0.9)',
  noteBg: '#FFF3B0', noteShadow: '0 12px 26px rgba(60,40,10,0.14)', noteRot: -3,
  chatBg: '#fff', chatInk: '#5A574F', chatHi: red, chatGoodBg: BLUE, chatGoodInk: '#fff', chatRadius: 22,
  cardBg: bg, backdrop: dots,
  hookBox: {background: '#fff', boxShadow: '0 14px 34px rgba(60,40,10,0.14)', borderRadius: 6, borderBottom: `8px solid ${MARKER}`},
  stampShadow: '0 10px 24px rgba(224,100,74,0.35)',
  caption: {background: '#fff', borderRadius: 12, padding: '10px 28px', color: ink, fontWeight: 700, fontSize: 42, boxShadow: '0 4px 14px rgba(60,40,10,0.1)'},
  boxRadius: 6, entry: 'bounce', barH: 12, text: ink,
  Kicker: ({text, color = red}) => {
    const f = useCurrentFrame();
    const p = Math.min(1, Math.max(0, f / 14));
    return <div style={{fontFamily: serif, fontWeight: 700, fontSize: 28, color, letterSpacing: 2, opacity: p}}>✎ {text}</div>;
  },
};
const K = makeKit(LOOK);
export const {glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method, NumberList, CheckList,
  typeNoteSched, TypeNote, ChapterCard, QuoteCard, TitleSting, HookOverlay, CaptionBox} = K;
export const COVER_BACKDROP = dots;

export const Backdrop: React.FC = () => dots;
// polaroid: white border, thick bottom, slight tilt
export const frameStyle = (g: Geo, layout: string): React.CSSProperties =>
  layout === 'C' ? {border: '18px solid #fff', borderBottom: '70px solid #fff', boxShadow: '0 18px 40px rgba(60,40,10,0.2)', transform: 'rotate(2deg)'}
  : layout === 'D' ? {border: '10px solid #fff', borderBottom: '34px solid #fff', boxShadow: '0 12px 30px rgba(60,40,10,0.2)', transform: 'rotate(2deg)'} : {};
// a strip of tape on the polaroid
export const FrameDeco: React.FC<{g: Geo; layout: string}> = ({g, layout}) =>
  layout === 'C' || layout === 'D' ? (
    <div style={{position: 'absolute', left: g.x + g.w / 2 - (layout === 'C' ? 110 : 60), top: g.y - (layout === 'C' ? 22 : 14), width: layout === 'C' ? 220 : 120, height: layout === 'C' ? 52 : 30,
      background: 'rgba(150,205,200,0.55)', transform: 'rotate(-4deg)', opacity: g.o, boxShadow: '0 2px 4px rgba(0,0,0,0.05)'}} />
  ) : null;
