// ky-video/tech · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-tech-2611
// Cover templates (shared layout in engine/coverbase.tsx). Rule: covers raise the question, never show the answer.
import {bg, ink, red, serif, sans, grey} from './theme';
import {makeCovers} from '../engine/coverbase';
import {COVER_BACKDROP} from './kit';
export type {PhotoSpec} from '../engine/coverbase';

export const {Photo, Badge, Q, Strike, Suspense169, Suspense43, Suspense34} = makeCovers({
  bg, fade: '7,9,15', ink, accent: red, onAccent: '#07090F', grey, title: serif, body: sans, badgeBg: '#36E3FF', badgeInk: '#07090F', qRot: 0, backdrop: COVER_BACKDROP,
});
