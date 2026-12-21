// ky-video/spectrum · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-spectrum-2611
// Cover templates (shared layout in engine/coverbase.tsx). Rule: covers raise the question, never show the answer.
import {bg, ink, red, serif, sans, grey} from './theme';
import {makeCovers} from '../engine/coverbase';
import {COVER_BACKDROP} from './kit';
export type {PhotoSpec} from '../engine/coverbase';

export const {Photo, Badge, Q, Strike, Suspense169, Suspense43, Suspense34} = makeCovers({
  bg, fade: '8,8,10', ink, accent: red, onAccent: '#08080A', grey, title: serif, body: sans, badgeBg: '#F2F0EC', badgeInk: '#08080A', qRot: 0, backdrop: COVER_BACKDROP,
});
