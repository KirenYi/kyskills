// ky-video/tech · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-tech-2611
import {Easing, interpolate} from 'remotion';
// colour names are shared by every style (red = the accent colour); scenes and custom visuals import these
export const red = '#FF3DA5';
export const bg = '#07090F';
export const ink = '#E6EDF7';
export const grey = '#5B6478';
export const serif = '"Noto Sans SC", sans-serif';
export const sans = '"Noto Sans SC", sans-serif';
export const mono = '"JetBrains Mono", monospace';
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const prog = (f: number, s: number, d = 15) =>
  interpolate(f, [s, s + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const out = (f: number, dur: number, d = 8) =>
  interpolate(f, [dur - d, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
