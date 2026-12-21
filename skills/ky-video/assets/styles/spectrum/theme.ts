// ky-video/spectrum · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-spectrum-2611
import {Easing, interpolate} from 'remotion';
// colour names are shared by every style (red = the accent colour); scenes and custom visuals import these
export const red = '#FF5B24';
export const bg = '#08080A';
export const ink = '#F2F0EC';
export const grey = '#77777D';
export const serif = '"Noto Sans SC", sans-serif';
export const sans = '"Noto Sans SC", sans-serif';
export const mono = '"JetBrains Mono", monospace';
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const prog = (f: number, s: number, d = 15) =>
  interpolate(f, [s, s + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const out = (f: number, dur: number, d = 8) =>
  interpolate(f, [dur - d, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
