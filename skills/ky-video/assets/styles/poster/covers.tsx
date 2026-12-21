// ky-video/poster · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-poster-2611
// Cover templates (shared layout in engine/coverbase.tsx). Rule: covers raise the question, never show the answer.
import {bg, ink, red, serif, sans, grey} from './theme';
import {makeCovers} from '../engine/coverbase';
import {COVER_BACKDROP} from './kit';
export type {PhotoSpec} from '../engine/coverbase';

export const {Photo, Badge, Q, Strike, Suspense169, Suspense43, Suspense34} = makeCovers({
  bg, fade: '255,225,77', ink, accent: red, onAccent: '#fff', grey, title: serif, body: sans, badgeBg: '#0D0D0D', badgeInk: '#FFE14D', qRot: -4, backdrop: COVER_BACKDROP,
});
