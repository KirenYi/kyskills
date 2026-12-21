// ky-video/photocovers · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-photocovers-2611
// Two style-independent covers with a cut-out person and a screenshot of what you made:
//   ShowcaseCover (成果展示)  light: title + the result behind the person. "I made this."
//   NumberCover   (数字冲击)  dark: one huge number or time. "This much / this early."
// Sizes 16:9, 4:3, 3:4, 9:16 (picked from w/h). Chinese only, or Chinese + English when `en` is given.
// In every text, *stars* mark the part printed in the accent colour. Lines shrink to fit, they never wrap.
// Without `person` / `shot` the code draws placeholders, so a new project renders before the material is ready.
import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

const SERIF_F = 'KY Cover Serif', SANS_F = 'KY Cover Sans';
if (typeof document !== 'undefined') {
  // Noto Serif SC / Noto Sans SC (SIL OFL 1.1), put in public/fonts by new_project.py
  const h = delayRender('photo cover fonts');
  Promise.all([[SERIF_F, 'NotoSerifSC'], [SANS_F, 'NotoSansSC']].map(([n, f]) =>
    new FontFace(n, `url(${staticFile(`fonts/${f}.ttf`)}) format('truetype')`, {weight: '200 900'}).load()
      .then((x) => document.fonts.add(x)).catch((e) => console.error('cover font failed', f, e))))
    .finally(() => continueRender(h));
}
const SERIF = `"${SERIF_F}", "Noto Serif SC", serif`, SANS = `"${SANS_F}", "Noto Sans SC", sans-serif`;

export type CoverPerson = {
  file: string;             // transparent PNG in public/, cut out from a photo or a frame, shoulders included
  w: number; h: number;     // pixel size of that file
  headX: number;            // x of the middle of the head, in pixels of that file
  headTop: number;          // y of the top of the hair
  scale?: number;           // fine-tuning, 1 = the size the layout wants
  dx?: number;              // move right (+) or left (-), in pixels of the cover
};
export type CoverShot = {
  file: string;             // screenshot in public/, landscape
  label?: string;           // small note on it, e.g. "演示数据" when the numbers are not real
};
type Common = {w: number; h: number; person?: CoverPerson; shot?: CoverShot; accent?: string};
export type ShowcaseProps = Common & {
  lines: string[];                      // 1–2 short lines above the title
  title: string;                        // the thing you made; the *marked* part is also larger
  en?: [string, string?, string?];      // black box / plain line / accent box
};
export type NumberProps = Common & {
  lead: string;                         // small line above the number
  num: string; unit?: string;           // the number, and a unit set smaller next to it
  punch: string;                        // the line that makes the number mean something
  en?: string;
};

const units = (s: string) => [...s.replace(/\*/g, '')].reduce((n, c) => n + (/[\x00-\x7F]/.test(c) ? 0.6 : 1), 0);
const fit = (s: string, size: number, width: number, extra = 0) => Math.min(size, width / (units(s) + extra));

const Line: React.FC<{t: string; size: number; font?: string; c?: string; hi: string; weight?: number; box?: string; mt?: number; ls?: number; big?: number}> =
  ({t, size, font = SERIF, c = '#111', hi, weight = 900, box, mt = 0, ls = 0, big = 1}) => (
    <div style={{width: 'fit-content', whiteSpace: 'nowrap', fontFamily: font, fontWeight: weight, fontSize: size, color: c, lineHeight: 1.16, marginTop: mt, letterSpacing: ls,
      ...(box ? {background: box, padding: `0 ${size * 0.16}px ${size * (/[gjpqy]/.test(t) ? 0.12 : 0.05)}px`} : {})}}>
      {t.split('*').map((x, i) => (i % 2 ? <span key={i} style={{color: hi, fontSize: size * big, lineHeight: big > 1 ? 0 : undefined}}>{x}</span> : x))}
    </div>
  );

// ---- placeholders: drawn, not a photo of anyone ----
const PH = {w: 1000, h: 1000, headX: 500, headTop: 60};
export const PlaceholderPerson: React.FC<{style?: React.CSSProperties; note?: string}> = ({style, note = '占位人像'}) => (
  <svg viewBox="0 0 1000 1000" width={1000} height={1000} style={style}>
    <path d="M30 1000 C40 800 150 725 365 680 L650 680 C850 725 950 800 970 1000 Z" fill="#3F5870" />
    <path d="M365 680 C400 790 590 800 650 680 L625 655 L395 655 Z" fill="#2F4459" />
    <path d="M405 540 L405 675 C440 755 575 760 610 675 L610 520 Z" fill="#D9A27F" />
    <path d="M405 590 C450 650 550 660 610 600 L610 560 L405 540 Z" fill="#C48D6B" />
    <ellipse cx={655} cy={395} rx={34} ry={56} fill="#D9A27F" />
    <path d="M325 300 C325 180 420 130 500 130 C610 130 670 210 665 340 C662 480 600 600 500 612 C420 616 352 540 338 440 C322 425 312 410 316 398 C326 380 326 340 325 300 Z" fill="#EDBE9C" />
    <path d="M300 330 C270 150 390 60 510 60 C660 60 740 170 705 350 C700 400 680 420 668 420 C672 360 650 330 640 280 C560 290 440 280 385 235 C365 270 335 290 300 330 Z" fill="#2C2A33" />
    <path d="M372 372 q32 -20 62 -4 M500 368 q38 -20 72 0" stroke="#2C2A33" strokeWidth={13} strokeLinecap="round" fill="none" />
    <ellipse cx={405} cy={408} rx={11} ry={15} fill="#2C2A33" /><ellipse cx={535} cy={406} rx={12} ry={15} fill="#2C2A33" />
    <path d="M452 415 C440 450 428 468 440 476 C450 482 462 480 470 476" stroke="#C48D6B" strokeWidth={9} strokeLinecap="round" fill="none" />
    <path d="M418 532 C445 556 490 556 520 528" stroke="#A85D4C" strokeWidth={11} strokeLinecap="round" fill="none" />
    {note && <text x={500} y={900} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={56} fill="rgba(255,255,255,.75)">{note}</text>}
  </svg>
);
const PlaceholderShot: React.FC = () => {
  const bars = [34, 52, 45, 63, 58, 77, 70, 88, 81, 96, 84, 100];
  return (
    <svg viewBox="0 0 1600 900" style={{width: '100%', display: 'block', background: '#F4F6FB'}} fontFamily={SANS}>
      <rect width={250} height={900} fill="#fff" /><circle cx={50} cy={52} r={18} fill="#4C7DF0" /><rect x={82} y={42} width={110} height={20} rx={10} fill="#C9D3E6" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={32} y={120 + i * 58} width={i ? 130 + (i * 37) % 50 : 186} height={i ? 18 : 40} rx={9} fill={i ? '#DDE4F0' : '#DCE7FF'} />)}
      <text x={290} y={66} fontSize={36} fontWeight={800} fill="#26324A">示例界面</text>
      {['示例甲', '示例乙', '示例丙', '示例丁'].map((t, i) => <g key={t} transform={`translate(${290 + i * 322} 100)`}>
        <rect width={298} height={140} rx={18} fill="#fff" /><text x={24} y={46} fontSize={24} fill="#8792A8">{t}</text>
        <text x={24} y={108} fontSize={52} fontWeight={800} fill="#26324A">{['12', '34', '56%', '78'][i]}</text></g>)}
      <rect x={290} y={270} width={800} height={360} rx={18} fill="#fff" />
      {bars.map((b, i) => <rect key={i} x={326 + i * 61} y={600 - b * 2.7} width={38} height={b * 2.7} rx={6} fill={i === 11 ? '#4C7DF0' : '#B9CDFB'} />)}
      <rect x={1114} y={270} width={442} height={360} rx={18} fill="#fff" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={1150} cy={318 + i * 64} r={11} fill={i < 3 ? '#57B894' : '#E2E7F1'} /><rect x={1180} y={308 + i * 64} width={300 - (i * 53) % 120} height={20} rx={10} fill="#DDE4F0" /></g>)}
      <rect x={290} y={660} width={1266} height={300} rx={18} fill="#fff" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={326 + c * 245} y={696 + r * 52} width={c ? 90 : 170} height={18} rx={9} fill={r ? '#E4E9F3' : '#C9D3E6'} />))}
    </svg>
  );
};

const Shot: React.FC<{shot?: CoverShot; x: number; y: number; w: number; rot: number; bi: boolean; labelAt: number}> = ({shot, x, y, w, rot, bi, labelAt}) => {
  const label = shot ? shot.label : bi ? '示意 Sample' : '示意';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg)`, transformOrigin: '0 0', borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 80px rgba(20,10,60,.32), 0 0 0 5px #fff'}}>
      {shot ? <Img src={staticFile(shot.file)} style={{width: '100%', display: 'block'}} /> : <PlaceholderShot />}
      {label && <div style={{position: 'absolute', left: w * labelAt, top: w * 0.014, background: 'rgba(17,17,17,.8)', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 24, padding: '3px 14px', borderRadius: 6}}>{label}</div>}
    </div>
  );
};
// x = middle of the head on the cover, tall = height from hair to the bottom edge of the cover
const Person: React.FC<{p?: CoverPerson; x: number; tall: number; H: number; shadow: string}> = ({p, x, tall, H, shadow}) => {
  const q = p ?? PH, s = (tall / (q.h - q.headTop)) * (p?.scale ?? 1);
  const st: React.CSSProperties = {position: 'absolute', left: x + (p?.dx ?? 0) - q.headX * s, top: H + 4 - q.h * s, width: q.w * s, height: q.h * s, filter: shadow, display: 'block'};
  return p ? <Img src={staticFile(p.file)} style={st} /> : <PlaceholderPerson style={st} />;
};

type Size = '169' | '43' | '34' | '916';
const sizeOf = (w: number, h: number): Size => (w / h > 1.5 ? '169' : w > h ? '43' : h / w < 1.5 ? '34' : '916');
type Geo = {W: number; H: number; l: number; t: number; tw: number; shot: [number, number, number]; px: number; tall: number};
type SG = Geo & {a: number; b: number; e?: [number, number]};
// tw = width the text may use
const SHOW: Record<Size, [SG, SG]> = {
  '169': [{W: 1920, H: 1080, l: 76, t: 50, tw: 1150, a: 114, b: 192, shot: [56, 676, 1150], px: 1470, tall: 696},
    {W: 1920, H: 1080, l: 76, t: 26, tw: 1080, a: 92, b: 154, e: [80, 56], shot: [56, 806, 980], px: 1470, tall: 696}],
  '43': [{W: 1440, H: 1080, l: 60, t: 50, tw: 900, a: 104, b: 152, shot: [40, 606, 1000], px: 1130, tall: 592},
    {W: 1440, H: 1080, l: 60, t: 26, tw: 860, a: 84, b: 138, e: [74, 53], shot: [40, 734, 900], px: 1130, tall: 592}],
  '34': [{W: 1080, H: 1440, l: 60, t: 50, tw: 960, a: 116, b: 172, shot: [36, 640, 960], px: 760, tall: 539},
    {W: 1080, H: 1440, l: 60, t: 44, tw: 960, a: 104, b: 162, e: [86, 61], shot: [36, 862, 900], px: 800, tall: 470}],
  '916': [{W: 1080, H: 1920, l: 60, t: 230, tw: 960, a: 124, b: 176, shot: [36, 860, 960], px: 740, tall: 700},
    {W: 1080, H: 1920, l: 60, t: 230, tw: 960, a: 118, b: 170, e: [94, 67], shot: [36, 1120, 960], px: 800, tall: 540}],
};
const Canvas: React.FC<{w: number; h: number; g: Geo; bg: string; children: React.ReactNode}> = ({w, h, g, bg, children}) => (
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}><div style={{position: 'absolute', width: g.W, height: g.H, transform: `scale(${Math.min(w / g.W, h / g.H)})`, transformOrigin: '0 0'}}>{children}</div></AbsoluteFill>
);

export const ShowcaseCover: React.FC<ShowcaseProps> = ({w, h, lines, title, en, person, shot, accent = '#D23C22'}) => {
  const g = SHOW[sizeOf(w, h)][en ? 1 : 0], BIG = 1.42;
  const mark = title.split('*').filter((_, i) => i % 2).join('');
  const b = fit(title, g.b, g.tw, units(mark) * (BIG - 1)), a = Math.min(...lines.map((x) => fit(x, g.a, g.tw)));
  const e = g.e && en ? [fit(en[0], g.e[0], g.tw), fit(en[1] ?? '', g.e[1], g.tw), fit(en[2] ?? '', g.e[0], g.tw)] : [];
  return (
    <Canvas w={w} h={h} g={g} bg="#F7F5F0">
      <Shot shot={shot} x={g.shot[0]} y={g.shot[1]} w={g.shot[2]} rot={-3} bi={!!en} labelAt={0.34} />
      <Person p={person} x={g.px} tall={g.tall} H={g.H} shadow="drop-shadow(0 14px 34px rgba(30,20,60,.28))" />
      <div style={{position: 'absolute', left: g.l, top: g.t}}>
        {lines.map((x, i) => <Line key={i} t={x} size={a} hi={accent} mt={i ? -6 : 0} />)}
        <Line t={title} size={b} hi={accent} big={BIG} ls={-2} mt={mark ? b * 0.12 : 0} />
        {en && <div style={{marginTop: b * 0.1}}>
          <Line t={en[0]} size={e[0]} font={SANS} box="#111" c="#fff" hi="#FF5A3C" ls={-2} />
          {en[1] && <Line t={en[1]} size={e[1]} font={SANS} weight={800} hi={accent} ls={-1} mt={4} />}
          {en[2] && <Line t={en[2]} size={e[2]} font={SANS} box={accent} c="#fff" hi="#fff" ls={-2} mt={6} />}
        </div>}
      </div>
    </Canvas>
  );
};

type NG = Geo & {a: number; n: number; b: number; e: number; rot: number};
const NUM: Record<Size, [NG, NG]> = {
  '169': [{W: 1920, H: 1080, l: 76, t: 56, tw: 1150, a: 84, n: 370, b: 170, e: 0, shot: [56, 800, 1180], rot: -3, px: 1500, tall: 730},
    {W: 1920, H: 1080, l: 76, t: 24, tw: 1120, a: 80, n: 310, b: 140, e: 116, shot: [56, 860, 1180], rot: -3, px: 1500, tall: 730}],
  '43': [{W: 1440, H: 1080, l: 60, t: 50, tw: 940, a: 74, n: 310, b: 140, e: 0, shot: [40, 720, 1000], rot: -3, px: 1130, tall: 600},
    {W: 1440, H: 1080, l: 60, t: 24, tw: 940, a: 70, n: 270, b: 120, e: 96, shot: [40, 780, 1000], rot: -3, px: 1130, tall: 560}],
  '34': [{W: 1080, H: 1440, l: 60, t: 44, tw: 960, a: 76, n: 340, b: 156, e: 0, shot: [36, 780, 960], rot: -3, px: 740, tall: 580},
    {W: 1080, H: 1440, l: 60, t: 40, tw: 960, a: 72, n: 310, b: 140, e: 108, shot: [36, 890, 960], rot: -3, px: 760, tall: 480}],
  '916': [{W: 1080, H: 1920, l: 60, t: 230, tw: 960, a: 84, n: 370, b: 164, e: 0, shot: [36, 1030, 960], rot: -3, px: 740, tall: 720},
    {W: 1080, H: 1920, l: 60, t: 230, tw: 960, a: 80, n: 340, b: 150, e: 112, shot: [36, 1150, 960], rot: -3, px: 760, tall: 600}],
};
export const NumberCover: React.FC<NumberProps> = ({w, h, lead, num, unit, punch, en, person, shot, accent = '#FFD43B'}) => {
  const g = NUM[sizeOf(w, h)][en ? 1 : 0], U = 0.34;
  const n = fit(num, g.n, g.tw, unit ? units(unit) * U + 0.1 : 0);
  return (
    <Canvas w={w} h={h} g={g} bg="#14121F">
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${(g.px / g.W) * 100}% ${((g.H - g.tall * 0.6) / g.H) * 100}%, rgba(120,90,255,.5), rgba(20,18,31,0) 48%)`}} />
      <Shot shot={shot} x={g.shot[0]} y={g.shot[1]} w={g.shot[2]} rot={g.rot} bi={!!en} labelAt={0.34} />
      <Person p={person} x={g.px} tall={g.tall} H={g.H} shadow="drop-shadow(0 0 26px rgba(150,125,255,.55)) drop-shadow(0 14px 34px rgba(0,0,0,.45))" />
      <div style={{position: 'absolute', left: g.l, top: g.t}}>
        <Line t={lead} size={fit(lead, g.a, g.tw)} font={SANS} weight={800} c="#fff" hi={accent} />
        <div style={{display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 900, color: accent, lineHeight: 1, marginTop: -n * 0.05, marginLeft: -n * 0.03}}>
          <span style={{fontSize: n, letterSpacing: -n * 0.03}}>{num}</span>{unit && <span style={{fontSize: n * U, marginLeft: n * 0.08}}>{unit}</span>}
        </div>
        <Line t={punch} size={fit(punch, g.b, g.tw)} c="#fff" hi={accent} mt={n * (/[,，]/.test(num) ? 0.07 : -0.02)} />
        {en && <Line t={en} size={fit(en, g.e, g.tw, 0.4)} font={SANS} box={accent} c="#111" hi="#111" ls={-2} mt={16} />}
      </div>
    </Canvas>
  );
};
