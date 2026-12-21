#set document(
  title: "小红书阅读排版助手 · 开发者架构与测试手册",
  author: "XHS Typography Helper",
)

#set page(
  paper: "a4",
  margin: (top: 2.2cm, bottom: 2cm, x: 1.9cm),
  header: context {
    if counter(page).get().first() > 1 [
      #set text(size: 8.5pt, fill: rgb("#777777"))
      #grid(
        columns: (1fr, 1fr),
        align: (left, right),
        [小红书阅读排版助手 · 开发者手册],
        [Architecture & QA v1.2.0],
      )
      #v(-0.4em)
      #line(length: 100%, stroke: 0.4pt + rgb("#e5e7eb"))
    ]
  },
  footer: context {
    align(center, text(size: 8.5pt, fill: rgb("#888888"))[第 #counter(page).display() 页])
  },
)

#set text(
  font: ("Noto Sans SC", "Microsoft YaHei", "Source Han Sans"),
  size: 10.2pt,
  fill: rgb("#1f2329"),
  lang: "zh",
)

#set par(justify: true, leading: 0.72em, spacing: 0.85em)
#set heading(numbering: "1.1")
#show raw: set text(font: ("Consolas", "Noto Sans SC"), size: 8.8pt)
#show raw.where(block: true): it => block(
  width: 100%,
  fill: rgb("#f6f8fa"),
  stroke: 0.5pt + rgb("#dfe3ea"),
  radius: 5pt,
  inset: 9pt,
  it,
)

#show heading.where(level: 1): it => {
  v(0.8em)
  block(
    width: 100%,
    below: 0.7em,
    stroke: (bottom: 1.4pt + rgb("#0f172a")),
    inset: (bottom: 5pt),
  )[
    #text(size: 14.5pt, weight: "bold", fill: rgb("#0f172a"), it)
  ]
}

#show heading.where(level: 2): it => {
  v(0.55em)
  text(size: 11.5pt, weight: "bold", fill: rgb("#1e3a8a"), it)
  v(0.15em)
}

#let notebox(title, body, accent: rgb("#1e3a8a"), bg: rgb("#eff6ff")) = {
  block(
    width: 100%,
    fill: bg,
    stroke: (left: 3pt + accent),
    radius: (right: 5pt),
    inset: 9pt,
    breakable: false,
  )[
    #text(weight: "bold", fill: accent)[#title]
    #v(0.2em)
    #body
  ]
}

#let shot(path, cap, width: 92%) = {
  figure(
    rect(stroke: 0.6pt + rgb("#d8dce3"), radius: 5pt, inset: 3pt, fill: rgb("#ffffff"))[
      #image(path, width: width)
    ],
    caption: text(size: 8.8pt, fill: rgb("#555555"))[#cap],
  )
}

// Cover
#align(center)[
  #v(1cm)
  #box(
    fill: rgb("#0f172a"),
    radius: 8pt,
    inset: (x: 13pt, y: 6pt),
  )[
    #text(fill: white, weight: "bold", size: 11pt)[DEVELOPER MANUAL · ARCHITECTURE & VERIFICATION]
  ]
  #v(0.55cm)
  #text(size: 21pt, weight: "bold", fill: rgb("#0f172a"))[小红书阅读排版助手 · 开发者手册]
  #v(0.25cm)
  #text(size: 11pt, fill: rgb("#555555"))[共享核心引擎、零依赖双端构建、真实 DOM 测绘与测试指南]
  #v(0.55cm)
  #notebox(
    "代码库路径与交付分支（v1.2.0 起统一主版本）",
    [
      - *主工程（新手引导版，唯一维护分支）*：`xhs-typography-helper-guided/`（`v1.2.0` 起已移除仓库内无引导版）\
      - *历史测试录像*：`recordings/xhs-full-walkthrough.mp4`（H.264 1280×800，35.17 s，保留不覆盖）
    ],
  )
  #v(0.5cm)
]

#outline(title: [目录], indent: auto, depth: 2)
#pagebreak()

= 整体架构与目录规范

系统采用 *共享核心 + 宿主适配器* 分层架构。所有核心排版引擎、状态管理与 Shadow DOM 控制面板代码均位于 `src/shared/`，通过零外部依赖的 Node.js 构建脚本（`scripts/build.mjs`）同时输出 *Tampermonkey 单文件脚本* 与 *Chrome / Edge Manifest V3 扩展*。

== 目录结构与模块职责

#table(
  columns: (1.2fr, 2.2fr),
  inset: 7pt,
  stroke: 0.5pt + rgb("#e0e3e9"),
  fill: (x, y) => if y == 0 { rgb("#f1f5f9") },
  [*路径*], [*职责说明*],
  [`src/shared/config.js`], [定义 `DEFAULT_CONFIG`（`lockPanelWidth: true`、`fontFamilyPreset: 'kaiti'`、`noteFontWeight: 450`）、`buildConfigExportPayload()` / `parseConfigImportPayload()` JSON 导入导出、3 槽位快照及 `sanitizeConfig()`。],
  [`src/shared/cssBuilder.js`], [根据配置动态生成作用域 CSS（`#noteContainer.note-container`），控制栏宽、字号/字重/行高、护眼色板、视频保护与 `@font-face`。],
  [`src/shared/smartBreak.js`], [Vue 非破坏性长段拆分（句末/超长纯逗号柔和分段）、`#tag` 独立归拢、URL 安全的盘古之白间距 `applyCjkAsciiSpacing()`。],
  [`src/shared/commentFilter.js`], [`onlyAuthorComments`（`Alt+W`）筛选逻辑：保留作者主评及包含作者回复的提问楼层上下文，并添加 `.xhs-typo-author-banner`。],
  [`src/shared/videoAudio.js`], [优先对接小红书 `xgplayer`（`.xgplayer-volume-muted` + `xg-volume > xg-icon`），导出 `getActiveMediaAnchor()` 配合 `runtime.js` 避免重复触发点击导致音频卡顿。],
  [`src/shared/shareShortcuts.js`], [整合 `.share-popup-container` `Ctrl+Enter` 发送、评论区 `Enter` 发送（含 `Shift+Enter` 换行与 IME 防护）、`Alt+1~4` 好友一键分享、`e.code` 兜底、非文本 `<input>` 放行与快捷键占用检测辅助函数。],
  [`src/shared/localFonts.js`], [封装 `window.queryLocalFonts()`（支持 `unsafeWindow`）与 IndexedDB 二进制本地字体（`.ttf/.otf/.woff2`）持久化存储。],
  [`src/shared/panelUI.js`], [基于 `attachShadow({ mode: 'open' })` 构建完全样式隔离的悬浮控制面板、配置导入导出、快捷键占用检测面板与视频声音快捷按钮。],
  [`src/shared/onboarding.js`], [5 步动作驱动型新手引导状态机，支持动作自动完成推进、单步跳过、跳过全部与 `?` 重播。],
  [`src/shared/runtime.js`], [统筹样式注入、过滤 Toast/面板节点的 rAF 节流 `MutationObserver`、视频状态变化才重应用的 `syncVideoModeIfNeeded()`、全局快捷键捕获/占用检测模式与外部存储事件同步。],
  [`src/userscript/`], [`header.txt` 元数据头与 `entry.js`（`GM_getValue`/`GM_setValue` + `GM_registerMenuCommand`）。],
  [`src/extension/`], [MV3 `manifest.json`、`content-entry.js`（`chrome.storage.local` + 消息通道）与同步弹窗 `popup.html/css/js`。],
  [`scripts/build.mjs` & `generate-icons.mjs`], [将 ES Modules 拓扑剥离 `import/export` 封装进 IIFE，并使用纯 Node `zlib` 生成 `16/48/128 px` PNG 图标。],
)

== 零依赖打包流程

执行 `node scripts/build.mjs` 时按依赖顺序拼接模块并注入 `'use strict';` IIFE：
- `dist/xhs-typography-helper[-guided].user.js`：`header.txt` + `config → cssBuilder → smartBreak → commentFilter → shareShortcuts → videoAudio → localFonts → panelUI → (onboarding) → runtime → userscript/entry`
- `dist/xhs-typography-extension[-guided]/content.js`：共享模块链 + `extension/content-entry.js`
- `dist/xhs-typography-extension[-guided]/popup.js`：`config → localFonts → extension/popup.js`

= 小红书真实 DOM 测绘与实测依据

所有关键选择器均在已登录 `https://www.xiaohongshu.com` 真实会话中逐一核验，并非静态猜测。

== 笔记弹窗容器与自适应结构

在桌面端视口下，无论从 `/explore` 瀑布流点击卡片打开弹窗，还是直接访问 `/explore/<id>?xsec_token=...`（带 `.undertake-ssr` 类），核心阅读结构一致：
- 外层容器：`div.note-detail-mask` → `div#noteContainer.note-container`（`data-type="normal"` 图文 / `data-type="video"` 视频）
- 左栏媒体：`div.media-container`（原生通过内联 `style="width: var(--undertake-media-width);"` 限制宽度，需在加宽模式下用 `!important` 重写 `flex` 与 `max-width`）
- 右栏阅读：`div.interaction-container`（原生固定 `400 px` 宽，是文字密集的最主要原因）
- 正文区域：`div.note-scroller` → `div.note-content` → `h1#detail-title.title` + `div#detail-desc.desc > span.note-text`（内含 `<span>`、表情 `img.note-content-emoji`、`@提及` `a.note-content-user`、`#话题` `a#hash-tag.tag`）
- 评论区域：`div.comments-container` → `div.list-container` → `div.parent-comment` → `div.comment-item` 与 `div.reply-container > div.list-container > div.comment-item.comment-item-sub`（作者标记为 `span.tag.xhs-tag-author`）

== 视频笔记与 `xgplayer` 静音实测细节

#notebox(
  "真机实测关键发现：xgplayer 不依赖 <video> muted 属性",
  [
    在真实视频笔记 `6b242fbf000000000901a21a` 实测中，`<video id="video-track">` 的 DOM `muted` 属性为 `null`；真正标识与控制静音的是播放器根节点的 `xgplayer-volume-muted` 类及 `<xg-volume class="xgplayer-volume"> > <xg-icon class="xgplayer-icon">`（见图 1、图 2）。\
    因此 `videoAudio.js` 优先读取 `.xgplayer.xgplayer-volume-muted` 并触发 `.xgplayer-icon.click()`，仅在不存在 `xgplayer` 时回退到修改 `video.muted` 并派发 `volumechange`。
  ],
  accent: rgb("#d97706"),
  bg: rgb("#fffbeb"),
)

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  shot("assets/10-live-xhs-video-muted.png", "真实视频笔记初始静音态（.xgplayer-volume-muted）", width: 100%),
  shot("assets/11-live-xhs-video-unmuted.png", "点击 xg-icon 切换为大音量态（.xgplayer-volume-large）", width: 100%),
)

== 分享弹窗原地切换实测细节

真实点击 `.engage-bar .share-wrapper .share-icon-container` 后（注意：点击外层 `.share-wrapper` 中心可能无效，必须点 `.share-icon-container`），挂载在 `body` 下的分享浮层流程如图 3–5 所示：

#grid(
  columns: (1fr, 1fr, 1fr),
  gutter: 8pt,
  shot("assets/12-live-xhs-share-popover.png", "body > .share-popup-container", width: 100%),
  shot("assets/13-live-xhs-share-selected.png", "选中后原地追加 --selected 与 footer", width: 100%),
  shot("assets/14-live-xhs-share-sent.png", "点击发送后弹出原生「发送成功」", width: 100%),
)

```text
body > div.share-popup-container > div.xhs-note-share-popup
  ├─ .xhs-note-share-popup-contacts-grid
  │    └─ .xhs-note-share-popup-contact-item (.--selected) > .xhs-note-share-popup-contact-name
  └─ .xhs-note-share-popup-footer (选中任意好友后原地替换 .xhs-note-share-popup-actions)
       ├─ textarea.xhs-note-share-popup-footer-textarea
       └─ .xhs-note-share-popup-footer-action > button.xhs-note-share-popup-footer-btn ("发送")
```

= 关键工程实现与防踩坑机制

== Vue 非破坏性文本重写与空行保留（`smartBreak.js`）
小红书前端由 Vue 维护虚拟 DOM，直接替换或拆分原生 `#detail-desc > span.note-text` 的 TextNode 会导致切换笔记时渲染异常。本方案采取：
+ 保留原生 `span.note-text` 完整不动，仅在需要重组时为其添加 `data-xhs-typo-hidden="1"`（通过 CSS 隐藏）；
+ 同步在其后挂载兄弟容器 `<div class="xhs-typo-formatted">`，并通过 `computeSignature()` 对比文本长度、标签数、图片数及开关状态，防止 `MutationObserver` 陷入无限重绘；
+ *空行空段保留修复*：实测真机笔记 `6ae74739`（见图 7）发现，小红书将正文里的空行编码为 `\n\t\n`（含制表符的空白行）。早期 `flush()` 会把 `\t` 裁空后跳过，导致空段丢失；现改为在 `fromNewline === true` 且前文非空时保留空段落 `[]` 并渲染 `<p class="xhs-typo-para xhs-typo-blank"><br></p>`（同时在末尾 `#tag` 前自动裁掉尾部空行）。
+ 对克隆的 `#hash-tag` 标签绑定代理点击，点击时转发调用 `originalTag.click()`，完整保留 SPA 路由跳转能力。

== 保护视频笔记、不改变栏宽开关与 Shadow DOM 按键穿透
- *不改变栏宽模式（`lockPanelWidth`）*：开启后 `cssBuilder.js` 会跳过对 `#noteContainer`、`.media-container`、`.interaction-container` 的所有宽度/高度与纯享居中覆盖，完全交还小红书原生 CSS 动态适配（仅保留纯文字排版、护眼底色与评论优化）。
- *视频保护*：`cssBuilder.js` 中纯享模式规则使用 `#noteContainer.note-container:not([data-type="video"])[data-xhs-typo-has-text="1"]`，避免隐藏视频画面后音频仍在后台空放。
- *Shadow DOM 输入保护*：面板内 `<input>` 触发 `keydown` 时，冒泡到 `window` 的 `e.target` 会被重定位为宿主 `#xhs-typo-helper-host`（`DIV`）。`isEditableEventTarget(e, doc)` 通过检查 `e.composedPath()[0]` 识别真实焦点元素，确保用户在搜索本机字体或改名保存方案时按快捷键或回车不会误触笔记操作。
- *防反选保护*：由于选中好友后联系人列表仍处于可见状态，连续按 `Alt+1` 时 `runQuickShareSlot()` 会检查 `classList.contains('xhs-note-share-popup-contact-item--selected')`，已选中则不再重复点击。

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  shot("assets/15-live-xhs-socrates.png", "真机实测 URL 1：多段长文 + 9 个 #话题（6acc20e3）", width: 100%),
  shot("assets/16-live-xhs-blanklines.png", "真机实测 URL 2：含 \\n\\t\\n 空行空段与无标题笔记（6ae74739）", width: 100%),
)

= 自动化测试、录屏与质量验证

== 测试用例与命令

#table(
  columns: (1.2fr, 1fr, 2fr),
  inset: 7pt,
  stroke: 0.5pt + rgb("#e0e3e9"),
  fill: (x, y) => if y == 0 { rgb("#f1f5f9") },
  [*检查项目*], [*主版 / 引导版结果*], [*覆盖内容*],
  [`node --test tests/typography.test.mjs`], [引导版 `26/26` 通过], [覆盖参数钳位、v1.2.0 默认值、JSON 导入导出与缺失本地字体告警、CSS 作用域与主题、`smartBreak` 空行保留、`lockPanelWidth` 宽度豁免、非文本 `<input>` 放行、`e.code` 兜底、`Ctrl+Enter` 分享 / `Enter` 评论发送分流、IME/repeat 防护、`getActiveMediaAnchor` 与引导状态机。],
  [`node --check` 语法校验], [全部通过], [校验生成的 `.user.js`、`content.js` 与 `popup.js`。],
  [扩展资产完整性检查], [全部通过], [校验两版 `manifest.json` 声明的 `content.js`、`popup.*` 与 `16/48/128` 图标文件均真实存在。],
)

== 全流程浏览器测试截图矩阵

以下为引导版在本地内置浏览器沙盒（`tests/preview-harness.html`）跑通的典型状态截图（对应测试录像 `recordings/xhs-full-walkthrough.mp4`）：

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  shot("assets/03-preset-large-step3.png", "验证：大字护眼预设与步骤 2 自动完成", width: 100%),
  shot("assets/06-warm-paper-author-cjk.png", "验证：暖米黄底色 + Alt+W 只看作者 + 盘古空格", width: 100%),
  shot("assets/07-pure-text-mode.png", "验证：Alt+P 纯享文字模式居中宽屏展示", width: 100%),
  shot("assets/09-share-enter-sent.png", "验证：Alt+1 选保保存后按 Enter 发送", width: 100%),
)

= 二次开发与维护指南

+ *新增排版控制项*：
  1. 在 `src/shared/config.js` 的 `DEFAULT_CONFIG`、`PROFILE_DATA_KEYS` 与 `sanitizeConfig()` 中注册字段；
  2. 在 `src/shared/cssBuilder.js` 中输出对应 scoped CSS；
  3. 在 `src/shared/panelUI.js` 与 `src/extension/popup.html` 中添加带 `data-bind="字段名"` 的控件即可自动双向绑定；
+ *新增新手引导步骤*：在引导版 `src/shared/onboarding.js` 的 `ONBOARDING_STEPS` 追加步骤对象，并在 `panelUI.js` / `runtime.js` 调用 `onUserAction('事件名')` 触发完成判定；
+ *重新构建与测试*：
```bash
node scripts/build.mjs
node --check dist/xhs-typography-extension-guided/content.js
node --test tests/typography.test.mjs
typst compile docs/user-manual-2.typ docs/user-manual-2.pdf
typst compile docs/developer-manual.typ docs/developer-manual.pdf
```
