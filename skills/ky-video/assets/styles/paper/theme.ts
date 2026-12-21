// ky-video/paper · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-paper-2611
import {Easing, interpolate} from 'remotion';
// colour names are shared by every style (red = the accent colour); scenes and custom visuals import these
export const red = '#E0644A';
export const bg = '#F3ECDD';
export const ink = '#2B2A28';
export const grey = '#8B8478';
export const serif = '"Noto Serif SC", serif';
export const sans = '"Noto Sans SC", sans-serif';
export const mono = '"Noto Sans SC", sans-serif';
export const ease = Easing.bezier(0.34, 1.4, 0.64, 1);
export const prog = (f: number, s: number, d = 15) =>
  interpolate(f, [s, s + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const out = (f: number, dur: number, d = 8) =>
  interpolate(f, [dur - d, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
