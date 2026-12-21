// Covers: question only, never the answer. Four families; list the ones you use in project.json "covers".
// 1) suspense-*: the style package's own cover (photo = frame grab listed in project.json "frames")
// 2) bigtext-*:  style-independent big-text cover (photo = dedicated cover photo in public/, ~4 chars per line)
// 3) showcase-*: 成果展示, cut-out person + screenshot of the thing you made. 4) number-*: 数字冲击, one huge number.
//    Both in 169 / 43 / 34 / 916; add -en to the id for Chinese + English. See references/covers.md
import React from 'react';
import {Suspense169, Suspense43, Suspense34, PhotoSpec} from '../style';
import {BigTextCover, BigTextProps} from '../engine/BigTextCover';
import {ShowcaseCover, ShowcaseProps, NumberCover, NumberProps, CoverPerson, CoverShot} from '../engine/PhotoCovers';
import project from '../../project.json';
const photo: PhotoSpec = {file: 'cover_calm.png', face: project.face as [number, number]};
const strike = 'TODO 被推翻的常识';
const big = ['TODO 问题第一行', '是？？'];
const badge: string | undefined = undefined; // optional corner badge; off by default

const bt: Omit<BigTextProps, 'w' | 'h'> = {photo: 'cover_photo.png', photoWide: 'cover_calm.png', top: 'TODO四字', sub: 'TODO 一行补充信息', bottom: 'TODO四字'};
const BT = (w: number, h: number) => () => <BigTextCover w={w} h={h} {...bt} />;

// Made-up example text. person / shot left out = drawn placeholders; fill them in before publishing.
const person: CoverPerson | undefined = undefined; // {file: 'person.png', w: 1920, h: 1080, headX: 960, headTop: 200}
const shot: CoverShot | undefined = undefined;     // {file: 'shot.png', label: '演示数据'}
type NoSize<T> = Omit<T, 'w' | 'h'>;
const show: NoSize<ShowcaseProps> = {lines: ['*一个周末*做完', '个人读书'], title: '*AI*整理助手', en: ['*AI* Reading Notes', 'for Busy Readers', 'Built in a Weekend'], person, shot};
const num: NoSize<NumberProps> = {lead: '每天早上', num: '7:00', punch: '笔记自己理好', en: 'Notes sort themselves.', person, shot};
const SIZES: [string, number, number][] = [['169', 1920, 1080], ['43', 1440, 1080], ['34', 1080, 1440], ['916', 1080, 1920]];
const PHOTO_COVERS = SIZES.flatMap(([s, width, height]) => [false, true].flatMap((bi) => {
  const k = `${s}${bi ? '-en' : ''}`, wh = {w: width, h: height};
  return [
    {id: `showcase-${k}`, width, height, component: () => <ShowcaseCover {...show} {...wh} en={bi ? show.en : undefined} />},
    {id: `number-${k}`, width, height, component: () => <NumberCover {...num} {...wh} en={bi ? num.en : undefined} />},
  ];
}));

export const COVERS = [
  {id: 'cover-169', width: 1920, height: 1080, component: () => <Suspense169 photo={photo} strike={strike} big={big} badge={badge} />},
  {id: 'cover-43', width: 1440, height: 1080, component: () => <Suspense43 photo={photo} strike={strike} big={big} badge={badge} />},
  {id: 'cover-34', width: 1080, height: 1440, component: () => <Suspense34 photo={photo} strike={strike} big={big} badge={badge} />},
  {id: 'bigtext-34', width: 1080, height: 1440, component: BT(1080, 1440)},
  {id: 'bigtext-916', width: 1080, height: 1920, component: BT(1080, 1920)},
  {id: 'bigtext-43', width: 1440, height: 1080, component: BT(1440, 1080)},
  {id: 'bigtext-169', width: 1920, height: 1080, component: BT(1920, 1080)},
  ...PHOTO_COVERS,
];
