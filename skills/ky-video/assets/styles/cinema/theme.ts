// ky-video/cinema · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-cinema-2611
import {Easing, interpolate} from 'remotion';
// colour names are shared by every style (red = the accent colour); scenes and custom visuals import these
export const red = '#D9B26F';
export const bg = '#0B0B0C';
export const ink = '#EDE6DA';
export const grey = '#8C857A';
export const serif = '"Noto Serif SC", serif';
export const sans = '"Noto Sans SC", sans-serif';
export const mono = '"Noto Sans SC", sans-serif';
export const ease = Easing.bezier(0.33, 1, 0.68, 1);
export const prog = (f: number, s: number, d = 15) =>
  interpolate(f, [s, s + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const out = (f: number, dur: number, d = 8) =>
  interpolate(f, [dur - d, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
