// ky-video/magazine · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-magazine-2611
// Magazine look: cream paper, black serif headlines, one red accent. Components come from the shared
// engine/kitbase.tsx; this file only sets the look. Every style exports the same names (style-contract.md).
import {red, ink, grey, serif, sans, bg} from './theme';
import {makeKit, type Look} from '../engine/kitbase';

export const LOOK: Look = {
  bg, ink, accent: red, grey, muted: '#555', onAccent: '#fff',
  title: serif, body: sans, num: {fontFamily: serif, fontStyle: 'italic'},
  wB: 700, wH: 900, titleLS: -4,
  rule: ink, listRule: 'rgba(17,17,17,0.6)',
  glow: '0 0 18px rgba(247,245,240,0.95), 0 0 6px rgba(247,245,240,0.9)',
  noteBg: '#FFF8DC', noteShadow: '0 12px 30px rgba(0,0,0,0.12)', noteRot: -3,
  chatBg: '#E4E1DB', chatInk: '#6A6560', chatHi: '#FF6A4D', chatGoodBg: ink, chatGoodInk: '#fff', chatRadius: 28,
  cardBg: bg,
  hookBox: {background: 'rgba(247,245,240,0.92)', borderLeft: `10px solid ${red}`, boxShadow: '0 16px 40px rgba(0,0,0,0.12)'},
  stampShadow: '0 14px 30px rgba(210,60,34,0.35)',
  caption: {background: 'rgba(247,245,240,0.9)', padding: '10px 30px', fontWeight: 600, fontSize: 44, color: ink, letterSpacing: 1, borderLeft: `6px solid ${red}`},
  boxRadius: 0, entry: 'rise', barH: 8,
};
const K = makeKit(LOOK);
export const {glow, useSpring, cueAt, BZone, CZone, Kicker, TwoLines, BigWord, NotEqual, Statement, Chat, Method, NumberList, CheckList,
  typeNoteSched, TypeNote, ChapterCard, QuoteCard, TitleSting, HookOverlay, CaptionBox} = K;
