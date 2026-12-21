// ky-video/cinema · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-cinema-2611
// Cover templates (shared layout in engine/coverbase.tsx). Rule: covers raise the question, never show the answer.
import {bg, ink, red, serif, sans, grey} from './theme';
import {makeCovers} from '../engine/coverbase';
import {COVER_BACKDROP} from './kit';
export type {PhotoSpec} from '../engine/coverbase';

export const {Photo, Badge, Q, Strike, Suspense169, Suspense43, Suspense34} = makeCovers({
  bg, fade: '11,11,12', ink, accent: red, onAccent: '#0B0B0C', grey, title: serif, body: sans, badgeBg: '#D9B26F', badgeInk: '#0B0B0C', qRot: 0, backdrop: COVER_BACKDROP,
});
