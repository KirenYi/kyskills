---
name: ky-video
description: >
  口播视频 AI 制作流水线：把用户拍的口播原片，用代码（Remotion + ffmpeg + whisper）
  做成带动画、字幕、音效、开头钩子、多平台封面和发布包的成片。风格以“风格包”形式可替换
  （6 种：magazine 杂志、poster 大字报、cinema 电影感、tech 深色科技、paper 手账、spectrum 元素光谱）。触发：/ky-video、「做视频」「剪口播」「口播加动画」
  「旧片重剪」「视频动效升级」「参考片拆解」「出封面」「导出 4K」「发布包」「新风格」。Talking-head video pipeline with swappable style packs.
---

<!-- ky-video · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · 抖音/视频号/小红书：知羿Kiren · YouTube：Kiren Yi · Terms: see kyskills LICENSE · KYVIDEO-SKILL-2611 -->

# ky-video

用户负责：选题、拍摄、挑选、拍板。AI 负责：稿子、动画、精剪、字幕、音效、封面、导出。
**开工前先读 `references/retrospective.md`**（踩过的坑 + 默认做法），这是这个 Skill 存在的理由。

## 旧片升级与参考片

先读 `references/story.md`。区分原片、工程和已导出的成片。用户只要分析时交付有时间点的观察。局部重剪在副本上从对应步骤开始，保留已确认的口播与切点，做同速对比并说明沿用了什么。无需重复拍摄、转写或制作封面。

## 结构

- `scripts/`：通用引擎，每期不改。`prep → build → cut → render → check → publish`
- `assets/template/`：Remotion 项目骨架（`src/engine/` 通用，含动效库 `fx.tsx`；`src/video/` 每期内容）
- `assets/styles/<name>/`：风格包（配色、出字方式、人像框、字幕、封面配色），目录和怎么选见 `assets/styles/INDEX.md`。组件逻辑在引擎 `src/engine/kitbase.tsx`，所以同一份 scenes.tsx 换任何风格都能渲染
- `assets/covers/`：成果展示、数字冲击两套封面的示例图（虚构内容）
- `assets/examples/taste/`：作者已公开发布的第 1 期《品味》的完整项目，写新一期时照着抄

## 流程（每步做完再进下一步）

0. **先看原片**（拿到原片后第一件事）：横屏还是竖屏、有没有烧录字幕、有没有加过速、是不是已经剪过。**用户已经做过的不重做**（不遮原字幕重排、不重复加速），拿不准就问。判断方法见 `references/source-check.md`。
1. **选题与稿子**：先聊清楚必须回答的问题，再出口播稿 + 分镜表（每句标 A–E 版式）。分镜时按 `references/motion.md` 第二部分逐条过一遍，把用得上的镜头手法标进分镜。可配合 `ky-write`。
2. **选风格**：读 `assets/styles/INDEX.md` 推荐 1–2 个；用户想要新风格 → 按 `references/style-contract.md` 新建（先 3 张样图，选定后做 10 秒样片）。
3. **拍摄前**：把 `references/shooting-checklist.md` 发给用户；先要 10 秒测试样片，确认比例、帧率、背景。
4. **建项目**：`python3 scripts/new_project.py <目录> --style <风格> --source <原片> --title <标题>`。第一次提示 `FONTS_MISSING` 时，告诉用户要下载开源字体（约 40 MB），征得同意后运行 `python3 scripts/fetch_fonts.py`（和 ky-brand 共用 `~/.config/kyskills/fonts/`）。
5. **预处理**：`python3 scripts/prep.py <项目>` → 固定 30 帧中间文件 + whisper 转写 + 逐段单独听写 + `work/transcript.md`（⚠ 行 = 整段转写合并掉的重复或说断的半句，切点要避开）；在 project.json 填 `face`（人脸在 1920×1080 中的位置）。
6. **写剪辑表**：读 transcript.md，按“同一句保留最后一遍”写 `edl.json`（格式见 `references/project-files.md`）。**钩子先看开头**：前 5 秒已经是提问、冲突或承诺（用户写稿时就设计好的钩子），就不复制，`scenes.tsx` 写 `HOOK = null`，交片时说明「开头已是钩子，没复制；想换的话备选是……」；开头平淡时，才复制全片最反常识/最有冲突的一句放最前。字幕按正确写法写，口误改掉的在 `_note` 记一笔。写完跑 `python3 scripts/repeats.py <项目> --edl`，只查选中的片段，有重复就先改剪辑表。
7. **精剪**：`build.py` → `cut.py`。
8. **挂动画**：先读 `references/motion.md` 和 `references/story.md`。遇到界面演示、列表合并或分配关系，优先检查 `src/engine/story.tsx` 的 FocusStage、MergeList、Allocation 是否适合；整段全屏操作演示（讲工具、点按钮、看结果）用 `src/engine/demo.tsx` 的录屏演示套件（3D 倾斜、景深、带名字的光标、按下/松开点击声、运动模糊），写法见 `references/motion.md`。写 `src/video/scenes.tsx`（哪段放什么动画、音效挂在哪个关键词上；复制了钩子才写钩子文案 3 版），专属动画写进 `custom.tsx`，优先用 `src/engine/fx.tsx` 里的动效（逐字升起、模糊进场、数字滚动、圆形展开、打字删改），保持全片手感一致。动画用 `kw('关键词')` 定时，**必须和人声同时出现，不能提前**。画面上的产品名、功能名以用户给的截图或官方界面写法为准，不照搬口语叫法；拿不准的先列出来问，再渲染。
9. **质检**：`python3 scripts/check.py <项目>`（口型偏差 ≤1 帧 + 成片逐字比对 + 查重，修掉漏字、残留词和重复），再 `render.py` 出 1080p 预览，抽帧看一遍有没有挡脸、重叠。
   **查重是交付前的必做步骤**：`work/repeats.md` 里每一处可疑，都要用 `work/repeats/` 里切好的片段单独听写确认，把时间、内容、是不是真重复、怎么处理写进质检记录。有一处没处理完就不交付。一两个字的结巴机器常漏，成片还要从头听一遍；没人听过就如实告诉用户。
10. **给用户看**：直接给完整版，不给粗剪。复制了钩子时用 `render.py --hooks` 出 3 版让用户挑。按反馈改 → 重跑 7–9。
11. **封面与标题**：四套版式可选（怎么选、怎么写参数见 `references/covers.md`）：风格包自带的悬念封面 `cover-*`；通用大字封面 `bigtext-*`（真人照片 + 上下各约 4 个大字）；成果展示 `showcase-*`（做出了看得见的东西时用：标题 + 成果截图 + 人像）；数字冲击 `number-*`（有一个让人想点的真实数字或时间时用）。后两套支持 16:9、4:3、3:4、9:16，id 加 `-en` 是中英版。**人像先挑 3–4 张放进版式里渲染给用户选**：脸略侧、表情自然、带肩膀；不用正面大头加粗白边，不瘦脸、不重画。同一版式出 3 款文案，**只抛问题不给答案**；用户选定后写进 `src/video/covers.tsx`，标题简介写 `标题和简介.md`（简介里可以点题；默认不写“由 AI 制作”，合作咨询引导按用户需要加）。
12. **导出发布**：`render.py --4k` → `publish.py` → `out/发布包-<标题>/`，告诉用户只从这个文件夹上传。

## 硬规则

- 永远从中间文件按帧剪，绝不按时间戳直接剪原片（VFR 会让口型错位）。
- 切点以声音能量为准，whisper 时间只用于字幕和关键词定位。
- 不能只靠整段转写判断有没有重复：whisper 会把紧挨着说的两遍合并成一遍，必须单独听每一段（`repeats.py`）。
- 动画不能挡脸：全屏动画时人像缩到画中画并在动画上层。
- 文字一律在 Remotion 里做（本机 ffmpeg 没有 drawtext）。
- 平台尺寸见 `references/platforms.md`；抖音横封面是 4:3，不是 16:9。
- 竖屏视频的叠加画面要留安全边距（左右约 130px、顶部约 190px，1080 宽时），见 `references/platforms.md`。
- 封面、画面、简介默认不加“由 AI 制作”这类标签，用户明确要求时才加。
- 默认不加 BGM（代码合成的效果差）。用户要加时用有授权的真实曲库，说话时自动压低。
- 不覆盖已有项目目录；原片只读。

## 参考

- `references/retrospective.md`：复盘手册（坑、做对的、默认做法）
- `references/motion.md`：内置动效怎么用 + 每期要单独设计的镜头手法清单
- `references/source-check.md`：第 0 步，先看原片状态（已剪 / 已加速 / 已有字幕 / 竖屏）
- `references/project-files.md`：project.json / edl.json / scenes.tsx 写法
- `references/style-contract.md`：风格包必须提供的零件 + 新建风格流程
- `references/platforms.md`：各平台封面尺寸与上传要点
- `references/covers.md`：四套封面版式怎么选、怎么写、怎么选人像
- `references/shooting-checklist.md`：发给用户的拍摄清单
- 环境：ffmpeg、Node 18+、Python 3.9+（带 numpy）、openai-whisper（large-v3-turbo）；字体第一次使用时下载（Noto Serif SC / Noto Sans SC，tech 和 spectrum 另用 JetBrains Mono，均为 OFL），不依赖系统字体

## 版权 / Copyright

ky-video 的流程、剪辑脚本、项目模板和全部风格包（magazine、poster、cinema、tech、paper、spectrum 的组件、版式、封面模板）由 Kiren Yi 原创，版权所有。使用条件同 kyskills 仓库根目录的 `LICENSE`。再分发须取得书面授权，并保留 SKILL.md 开头的版权注释，以及每个脚本、风格包文件第一行的版权标识（`KYVIDEO-*-2611`）。

用这个 Skill 做出来的视频、封面和文案归用户所有，可以自由发布和营利。

**第三方（不属于本 Skill，使用时各自遵守其许可）**
- Remotion：有自己的许可证。个人和 3 人以下的公司免费；超过规模需要购买公司授权。替客户接单前要先确认。
- ffmpeg（LGPL/GPL）、openai-whisper（MIT）、React（MIT）：只作为本机工具调用，不随 Skill 分发。
- 字体：Noto Serif SC / Noto Sans SC（SIL Open Font License 1.1，许可证在各风格包的 `fonts/OFL.txt`）；tech 和 spectrum 另用 JetBrains Mono（SIL OFL 1.1，许可证在 `fonts/OFL-JetBrainsMono.txt`）。字体文件不随 Skill 附带，由 `scripts/fetch_fonts.py` 从 Google Fonts 官方仓库下载。
- 音效：全部由 `scripts/sfx.py` 用代码合成，没有第三方素材。BGM 若用曲库，需记录曲目来源和授权。
- `assets/examples/taste/` 是作者已公开发布的视频项目，只作为写法示例，版权归作者所有。

商用授权 / Commercial licensing：kirenyi16@gmail.com · kirenyi.com
