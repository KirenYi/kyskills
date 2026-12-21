// ky-video/engine · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-coverbase-2611
// Shared "suspense" cover templates (struck-through wrong belief + big question with a ？？ box).
// A style package calls makeCovers(look) and re-exports the result. Covers raise the question, never show the answer.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

export type PhotoSpec = {file: string; face: [number, number]};
export type CoverLook = {
  bg: string; fade: string;            // background, and the same colour as "r,g,b" for the photo fade
  ink: string; accent: string; onAccent: string; grey: string;
  title: string; body: string;         // font-family
  badgeBg: string; badgeInk: string;
  qRot?: number;                       // tilt of the ？？ box (default -3)
  backdrop?: React.ReactNode;          // pattern over the background (under the photo fade)
};

export const makeCovers = (C: CoverLook) => {
  const {bg, ink, grey} = C, red = C.accent, serif = C.title, sans = C.body;
  // photo = a 1920x1080 frame grab in public/; face = face position in that frame
  const Photo: React.FC<{photo: PhotoSpec; scale: number; faceX: number; faceY: number}> = ({photo, scale, faceX, faceY}) => {
    const L = faceX - photo.face[0] * scale, T = faceY - photo.face[1] * scale;
    return <Img src={staticFile(photo.file)} style={{position: 'absolute', left: L, top: T, width: 1920 * scale, height: 1080 * scale}} />;
  };
  const Badge: React.FC<{text: string; style?: React.CSSProperties}> = ({text, style}) => (
    <div style={{position: 'absolute', display: 'flex', alignItems: 'center', gap: 12, background: C.badgeBg, color: C.badgeInk, fontFamily: sans, fontWeight: 600, fontSize: 34, padding: '12px 24px', ...style}}>
      <span style={{width: 14, height: 14, borderRadius: 7, background: red}} />{text}
    </div>
  );
  const Q: React.FC<{size: number; text?: string}> = ({size, text = '？？'}) => (
    <span style={{display: 'inline-block', background: red, color: C.onAccent, padding: `0 ${size * 0.3}px`, margin: `0 ${size * 0.09}px`, transform: `rotate(${C.qRot ?? -3}deg)`}}>{text}</span>
  );
  const Strike: React.FC<{size: number; text: string}> = ({size, text}) => (
    <div style={{position: 'relative', display: 'inline-block', fontFamily: serif, fontWeight: 900, fontSize: size, color: grey}}>
      {text}
      <div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: size * 0.12, background: red}} />
    </div>
  );

  // big: lines of the question; the literal token "？？" in a line becomes the red box
  type CoverProps = {photo: PhotoSpec; strike: string; big: string[]; badge?: string};
  const Lines: React.FC<{big: string[]; size: number}> = ({big, size}) => (
    <>{big.map((l, i) => {
      const [a, b] = l.split('？？');
      return <div key={i}>{a}{b !== undefined && <><Q size={size} />{b}</>}</div>;
    })}</>
  );

  // 16:9 (1920x1080) — B站 / YouTube
  const Suspense169: React.FC<CoverProps> = ({photo, strike, big, badge}) => (
    <AbsoluteFill style={{background: bg}}>
      {C.backdrop}
      <Photo photo={photo} scale={1.25} faceX={1420} faceY={470} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, background: `linear-gradient(90deg, rgba(${C.fade},0.97) 72%, rgba(${C.fade},0))`}} />
      <div style={{position: 'absolute', left: 90, top: 170}}>
        <Strike size={100} text={strike} />
        <div style={{fontFamily: serif, fontWeight: 900, fontSize: 132, color: ink, marginTop: 44, lineHeight: 1.2}}><Lines big={big} size={132} /></div>
      </div>
      {badge && <Badge text={badge} style={{left: 90, bottom: 60}} />}
    </AbsoluteFill>
  );
  // 4:3 (1440x1080) — 抖音横封面 / 视频号分享卡片 / B站
  const Suspense43: React.FC<CoverProps> = ({photo, strike, big, badge}) => (
    <AbsoluteFill style={{background: bg}}>
      {C.backdrop}
      <Photo photo={photo} scale={1.3} faceX={1090} faceY={480} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 860, height: 1080, background: `linear-gradient(90deg, rgba(${C.fade},0.97) 70%, rgba(${C.fade},0))`}} />
      <div style={{position: 'absolute', left: 70, top: 190}}>
        <Strike size={80} text={strike} />
        <div style={{fontFamily: serif, fontWeight: 900, fontSize: 104, color: ink, marginTop: 40, lineHeight: 1.25}}><Lines big={big} size={104} /></div>
      </div>
      {badge && <Badge text={badge} style={{left: 70, bottom: 56}} />}
    </AbsoluteFill>
  );
  // 3:4 (1080x1440) — 抖音竖封面 / 视频号主页卡片
  const Suspense34: React.FC<CoverProps> = ({photo, strike, big, badge}) => (
    <AbsoluteFill style={{background: bg}}>
      {C.backdrop}
      <Photo photo={photo} scale={1.55} faceX={540} faceY={1060} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 740, background: `linear-gradient(180deg, rgba(${C.fade},1) 80%, rgba(${C.fade},0))`}} />
      <div style={{position: 'absolute', left: 80, top: 80}}>
        <Strike size={84} text={strike} />
        <div style={{fontFamily: serif, fontWeight: 900, fontSize: 118, color: ink, marginTop: 36, lineHeight: 1.25}}><Lines big={big} size={118} /></div>
        {badge && <Badge text={badge} style={{position: 'relative', marginTop: 36, display: 'inline-flex'}} />}
      </div>
    </AbsoluteFill>
  );
  return {Photo, Badge, Q, Strike, Suspense169, Suspense43, Suspense34};
};
