// ky-video/poster · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-poster-2611
import {Easing, interpolate} from 'remotion';
// colour names are shared by every style (red = the accent colour); scenes and custom visuals import these
export const red = '#FF3B2F';
export const bg = '#FFE14D';
export const ink = '#0D0D0D';
export const grey = '#5C5430';
export const serif = '"Noto Sans SC", sans-serif';
export const sans = '"Noto Sans SC", sans-serif';
export const mono = '"Noto Sans SC", sans-serif';
export const ease = Easing.bezier(0.2, 1.2, 0.4, 1);
export const prog = (f: number, s: number, d = 15) =>
  interpolate(f, [s, s + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const out = (f: number, dur: number, d = 8) =>
  interpolate(f, [dur - d, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
