// ky-video/demo · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-demo-2611
// 录屏演示套件：3D 倾斜镜头、跟着焦点走的景深、带名字的光标、按下/松开两段点击、快速移动的运动模糊。
// 用法见 references/motion.md「录屏演示套件」。所有时间都是局部帧（这段动画从 0 开始）。
import React from 'react';
import type {SfxList} from './types';

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const inOut3 = (t: number) => { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
// 光标：中段最快、落点稳，快速移动时才会触发运动模糊
export const inOut5 = (t: number) => { t = cl(t); return t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2; };
const out4 = (t: number) => 1 - Math.pow(1 - cl(t), 4);

// 镜头：x/y 是内容坐标里要对准的点；z 缩放；rx/ry 倾斜角度（度）。0 度就是平放。
export type CamKey = {at: number; x: number; y: number; z?: number; rx?: number; ry?: number};
export type PtrKey = {at: number; x: number; y: number};

function track<T extends {at: number}>(keys: T[], f: number, ease: (t: number) => number, get: (k: T) => number[]) {
  if (!keys.length || keys.some((k, i) => i > 0 && k.at <= keys[i - 1].at)) throw Error('关键帧的 at 必须递增');
  let i = keys.findIndex((k) => k.at >= f);
  if (i < 0) i = keys.length - 1;
  const b = keys[i], a = i > 0 ? keys[i - 1] : b;
  const p = a === b ? 0 : ease((f - a.at) / (b.at - a.at));
  const va = get(a), vb = get(b);
  return va.map((v, j) => lerp(v, vb[j], p));
}
export const camAt = (keys: CamKey[], f: number) => {
  const [x, y, z, rx, ry] = track(keys, f, inOut3, (k) => [k.x, k.y, k.z ?? 1, k.rx ?? 0, k.ry ?? 0]);
  return {x, y, z, rx, ry};
};
export const ptrAt = (keys: PtrKey[], f: number) => { const [x, y] = track(keys, f, inOut5, (k) => [k.x, k.y]); return {x, y}; };

// 运动模糊：快门 0.5 帧内取 n 个子帧等权叠加。慢的时候不糊；一旦糊，至少 6 个子帧，否则会变成重影。
export function MotionBlur({f, speed, render, per = 6, max = 12, shutter = .5}: {
  f: number; speed: number; render: (t: number) => React.ReactNode; per?: number; max?: number; shutter?: number;
}) {
  if (speed < per * 2) return <>{render(f)}</>;
  const n = cl(Math.ceil(speed / per), 6, max);
  return <>{Array.from({length: n}, (_, i) => (
    <div key={i} style={{position: 'absolute', inset: 0, opacity: 1 / (i + 1)}}>{render(f - shutter * (i / (n - 1) - .5))}</div>
  ))}</>;
}

const RELEASE = 4; // 按下到松开 4 帧（30fps 约 0.13 秒）

function Pointer({f, keys, clicks, name, accent}: {f: number; keys: PtrKey[]; clicks: number[]; name?: string; accent: string}) {
  if (f < keys[0].at) return null;
  const p = ptrAt(keys, f), lag = ptrAt(keys, f - 2.5); // 名字标签慢半拍跟着
  const c = clicks.find((k) => f >= k && f < k + RELEASE * 2);
  const s = c === undefined ? 1 : f < c + RELEASE ? .84 : lerp(.84, 1, out4((f - c - RELEASE) / RELEASE));
  const o = cl((f - keys[0].at) / 5) * (1 - cl((f - keys[keys.length - 1].at) / 8));
  return <>
    <svg width="40" height="46" style={{position: 'absolute', left: p.x - 3, top: p.y - 3, opacity: o, transformOrigin: '3px 3px', transform: `scale(${s})`,
      filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.28))'}}>
      <path d="M3 3L5 35L14 26L22 41L29 37L21 23L34 22Z" fill="#16140F" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
    {name && <div style={{position: 'absolute', left: lag.x + 30, top: lag.y + 36, opacity: o, background: accent, color: 'white',
      fontSize: 17, fontWeight: 600, padding: '4px 11px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 4px 10px rgba(0,0,0,.18)'}}>{name}</div>}
  </>;
}

function Ripple({f, keys, clicks, accent}: {f: number; keys: PtrKey[]; clicks: number[]; accent: string}) {
  const c = clicks.find((k) => f >= k && f < k + 16);
  if (c === undefined) return null;
  const p = (f - c) / 16, {x, y} = ptrAt(keys, c);
  return <div style={{position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%',
    border: `3px solid ${accent}`, opacity: (1 - p) * .8, transform: `scale(${.25 + out4(p) * .9})`}} />;
}

export type DemoCtx = {f: number; clicked: (i: number) => boolean; since: (i: number) => number};

/**
 * 内容（截图、示意界面）放进一个可倾斜、可推拉的 3D 舞台。
 * - width/height：内容尺寸；camera / pointer 的坐标都按这个尺寸算
 * - focus：景深焦点轨道；不写就跟着光标走（光标出现前对准镜头中心）
 * - dof：倾斜时离焦点远处的最大模糊（像素），0 关闭
 * - children：可以是节点，也可以是函数 (ctx) => 节点，用 ctx.clicked(i) 做点击后的状态变化
 */
export function DemoStage({f, width, height, camera, pointer = [], clicks = [], focus, name, accent = '#BB3523', dof = 3.5, bg = 'transparent', children, stageW = 1920, stageH = 1080}: {
  f: number; width: number; height: number; camera: CamKey[]; pointer?: PtrKey[]; clicks?: number[]; focus?: PtrKey[];
  name?: string; accent?: string; dof?: number; bg?: string; children: React.ReactNode | ((ctx: DemoCtx) => React.ReactNode); stageW?: number; stageH?: number;
}) {
  const world = (t: number) => {
    const c = camAt(camera, t);
    const fp = focus ? ptrAt(focus, t) : pointer.length && t >= pointer[0].at ? ptrAt(pointer, t) : {x: c.x, y: c.y};
    const tilt = Math.max(Math.abs(c.rx), Math.abs(c.ry));
    const b = dof * cl(tilt / 14);
    const ctx: DemoCtx = {f: t, clicked: (i) => clicks[i] !== undefined && t >= clicks[i], since: (i) => (clicks[i] === undefined ? -1 : t - clicks[i])};
    const body = typeof children === 'function' ? children(ctx) : children;
    const r = Math.max(width, height) * .5;
    const mask = `radial-gradient(ellipse ${r * 1.4}px ${r}px at ${fp.x}px ${fp.y}px, #000 50%, transparent 100%)`;
    const ptrSpeed = pointer.length ? (() => { const a = ptrAt(pointer, t - .5), q = ptrAt(pointer, t + .5); return Math.hypot(q.x - a.x, q.y - a.y) * c.z; })() : 0;
    return <div style={{position: 'absolute', inset: 0, perspective: 2200}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
        transform: `translate(${stageW / 2}px,${stageH / 2}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) scale(${c.z}) translate(${-c.x}px,${-c.y}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width, height}}>
          {b > .3 && <div style={{position: 'absolute', inset: 0, filter: `blur(${b.toFixed(2)}px)`}}>{body}</div>}
          <div style={{position: 'absolute', inset: 0, WebkitMaskImage: b > .3 ? mask : undefined, maskImage: b > .3 ? mask : undefined}}>{body}</div>
          <Ripple f={t} keys={pointer} clicks={clicks} accent={accent} />
          {pointer.length > 0 && <div style={{position: 'absolute', inset: 0}}>
            <MotionBlur f={t} speed={ptrSpeed} max={16} render={(u) => <Pointer f={u} keys={pointer} clicks={clicks} name={name} accent={accent} />} />
          </div>}
        </div>
      </div>
    </div>;
  };
  const a = camAt(camera, f - .5), q = camAt(camera, f + .5);
  const camSpeed = (Math.abs(q.x - a.x) + Math.abs(q.y - a.y)) * q.z + Math.abs(q.z - a.z) * 900 + (Math.abs(q.rx - a.rx) + Math.abs(q.ry - a.ry)) * 30;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: bg}}>
    {/* 镜头：只有大幅甩动才糊（普通跟随、滚动保持可读），快门也短一些 */}
    <MotionBlur f={f} speed={camSpeed} per={11} max={8} shutter={.35} render={world} />
  </div>;
}

/** 给截图套一个窗口外框（标题栏 + 圆角 + 阴影）。宽高包含标题栏。 */
export function DemoWindow({width, height, title, children, dark = false}: {width: number; height: number; title?: string; children: React.ReactNode; dark?: boolean}) {
  const bar = 46;
  return <div style={{position: 'absolute', left: 0, top: 0, width, height, borderRadius: 18, overflow: 'hidden', background: dark ? '#1C1C1E' : '#FFFFFF',
    boxShadow: '0 50px 110px rgba(30,20,10,.22), 0 10px 28px rgba(30,20,10,.12), inset 0 0 0 1px rgba(0,0,0,.07)'}}>
    <div style={{height: bar, background: dark ? '#2A2A2C' : '#F5F3EF', borderBottom: '1px solid rgba(0,0,0,.07)', position: 'relative'}}>
      {['#E9695E', '#EDBB4D', '#67C25B'].map((c, i) => <div key={c} style={{position: 'absolute', left: 18 + i * 22, top: 17, width: 12, height: 12, borderRadius: 6, background: c}} />)}
      {title && <div style={{position: 'absolute', left: 0, right: 0, top: 12, textAlign: 'center', fontSize: 17, color: dark ? '#aaa' : '#8C857A'}}>{title}</div>}
    </div>
    <div style={{position: 'absolute', left: 0, top: bar, right: 0, bottom: 0}}>{children}</div>
  </div>;
}

/** 点击音效：每次点击 = 按下 + 松开两声。additional 里可以接着放别的音效。 */
export const clickSfx = (clicks: number[]): SfxList => clicks.flatMap((c) => [[c, 'click'], [c + RELEASE, 'clickup']] as SfxList);
