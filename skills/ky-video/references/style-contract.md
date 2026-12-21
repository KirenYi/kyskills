# 风格包约定

风格包 = 一个文件夹 `assets/styles/<name>/`。新建项目时它会被复制到项目的 `src/style/`。
引擎和 scenes.tsx 只通过 `../style` 引用，所以**每个风格包都必须导出同一套名字**，换风格只需要换文件夹。

## 必须有的文件

| 文件 | 内容 |
|---|---|
| `style.json` | `name`、`label`、`bg`（卡片和空白段的底色，hex，不带 #）、`sfx`（各音效音量，含 `del`、`sub`）；可选 `grain`（全片颗粒强度，0 关闭） |
| `STYLE.md` | 一句话气质、配色、字体、适合 / 不适合的题材、样图 |
| `sample.png` | 1920×1080 样图 |
| `index.ts` | 导出下面所有名字，以及 `SFX_VOL` |
| `theme.ts` | `bg ink red grey serif sans ease prog(f,start,dur) out(f,dur,d)`（颜色名可以沿用，值换掉） |
| `layout.ts` | `geoFor(layout, zoom, face)` 和 `isFlat(layout)`：A–E 版式下人像的位置 |
| `kit.tsx` | 一个 `LOOK`（配色、字体、出字方式、几处装饰），交给 `makeKit(LOOK)` 生成通用组件（见下表）；想画得不一样的组件可以单独重写 |
| `fonts/` + `fonts.ts` | 字体文件和许可证（只能用 `kyskills/docs/FONT_LICENSE.md` 白名单里的字体）；new_project 会把它们放进 public/fonts |
| `covers.tsx` | 用 `makeCovers({...})` 生成 `Suspense169 / Suspense43 / Suspense34` 和 `Photo Badge Q Strike`，并导出 `PhotoSpec` 类型 |

## 组件从哪来

组件逻辑统一在引擎 `src/engine/kitbase.tsx`（封面在 `coverbase.tsx`），风格包只给外观参数 `Look`：
- 颜色：`bg ink accent grey muted onAccent text`，细线 `rule listRule`，便签、对话框、钩子框、字幕的样式
- 字体：`title`（标题）、`body`（正文）、`num`（编号的样式，比如斜体宋体或等宽）
- 出字方式 `entry`：`rise`（遮罩升起，magazine / spectrum）、`slam`（从大砸下，poster）、`glitch`（故障后升起，tech）、`fade`（淡入去模糊，cinema）、`bounce`（弹跳贴上，paper）
- 可选：`backdrop`（全屏卡片的底纹）、`Kicker`（换掉小标签）、`zoneDy`（左侧文字整体下移）、`revealFrom`（全屏卡片从哪里展开）

改组件的排版或时间，改 kitbase，所有风格一起生效；只改某个风格的样子，改该风格的 `LOOK` 或在 kit.tsx 里重写那个组件（例如 spectrum 的 `ChapterCard`）。

## 可选的引擎钩子

风格包可以额外导出这些，引擎会自动用上（都不导出就是 magazine 的样子）：

| 名字 | 作用 | 例子 |
|---|---|---|
| `frameStyle(g, layout)` | 人像框额外的 CSS | poster 粗黑边 + 硬投影 + 歪 2°；cinema 调色 |
| `FrameDeco` | 画在人像框上面的装饰 | paper 胶带；tech「REC」标签和取景框；深色风格全屏时左侧压暗 |
| `Backdrop` | 背景色上的底纹，在所有内容下面 | tech 网格；paper 点阵 |
| `Overlay` | 盖在所有内容上面（字幕除外） | cinema 的 2.39:1 黑边 |

**深色风格注意**：浅色字压在明亮的人像画面上会看不清，全屏人像（A / B）时要用 `FrameDeco` 把左侧压暗。

组件的动效优先用引擎的 `src/engine/fx.tsx`（`Rise BlurIn Odometer Reveal` 等），换风格只换样式，不换手感。`index.ts` 还要导出 `GRAIN`（读 style.json 的 `grain`）。

## kit.tsx 必须导出

辅助：`glow useSpring cueAt BZone CZone Kicker`
组件：`TwoLines BigWord NotEqual Statement Chat Method NumberList CheckList TypeNote ChapterCard QuoteCard TitleSting HookOverlay CaptionBox`

另需导出 `typeNoteSched(p, text, draft?, startKey?)`（TypeNote 的打字时间表，scenes 里配 `typeSfx` 挂音效）；TypeNote 支持可选 `draft`（先打后删的草稿）和 `startKey`。

props 签名照抄 magazine，样式可以完全不同。新风格可以额外加组件，但 scenes 里用了额外组件之后就不能直接换风格，记得在 STYLE.md 里标注。

## 新建风格的流程（实际验证过）

1. 和用户聊气质，参考 `assets/styles/INDEX.md` 里现有的风格。
2. 用 Remotion Still 出 **3 张样图**，内容统一用本期的一个真实画面，比如章节卡加一张图解。
3. 用户选定（可以混搭，比如"风格 3 的金字塔换成风格 1 的配色"）后，做 **10 秒动态样片**确认节奏。
4. 复制一个最接近的风格包改成新名字，改 `theme.ts` 和 kit.tsx 里的 `LOOK`，需要时加引擎钩子；`style.json` 的 `fonts` 写用到的字体（`new_project.py` 按它复制字体文件）。
5. 用 `assets/examples/taste` 跑一次：`new_project.py <tmp> --style <新风格> --example taste --no-install`，然后渲染几帧检查有没有溢出、重叠、文字看不清（深色风格重点看全屏人像上的字）。改了 kitbase 时，用 magazine 渲染同样几帧和改之前逐像素比对。
6. 在 `assets/styles/INDEX.md` 登记一行。
