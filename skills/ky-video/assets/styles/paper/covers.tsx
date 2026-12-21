// ky-video/paper · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-paper-2611
// Cover templates (shared layout in engine/coverbase.tsx). Rule: covers raise the question, never show the answer.
import {bg, ink, red, serif, sans, grey} from './theme';
import {makeCovers} from '../engine/coverbase';
import {COVER_BACKDROP} from './kit';
export type {PhotoSpec} from '../engine/coverbase';

export const {Photo, Badge, Q, Strike, Suspense169, Suspense43, Suspense34} = makeCovers({
  bg, fade: '243,236,221', ink, accent: red, onAccent: '#fff', grey, title: serif, body: sans, badgeBg: '#3C6FB5', badgeInk: '#fff', qRot: -4, backdrop: COVER_BACKDROP,
});
