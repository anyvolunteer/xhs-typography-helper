#set document(
  title: "小红书阅读排版助手（新手引导版）用户使用手册",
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
        [小红书阅读排版助手（新手引导版）· 用户使用手册],
        [v1.1.0],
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
  size: 10.5pt,
  fill: rgb("#222222"),
  lang: "zh",
)

#set par(justify: true, leading: 0.72em, spacing: 0.9em)
#set heading(numbering: "1.1")
#show raw: set text(font: ("Consolas", "Noto Sans SC"), size: 9pt)

#show heading.where(level: 1): it => {
  v(0.8em)
  block(
    width: 100%,
    below: 0.7em,
    stroke: (bottom: 1.4pt + rgb("#ff2442")),
    inset: (bottom: 5pt),
  )[
    #text(size: 15pt, weight: "bold", fill: rgb("#1f2329"), it)
  ]
}

#show heading.where(level: 2): it => {
  v(0.6em)
  text(size: 12pt, weight: "bold", fill: rgb("#b42336"), it)
  v(0.2em)
}

#let callout(title, body, accent: rgb("#ff2442"), bg: rgb("#fff5f6")) = {
  block(
    width: 100%,
    fill: bg,
    stroke: (left: 3pt + accent),
    radius: (right: 6pt),
    inset: 10pt,
    breakable: false,
  )[
    #text(weight: "bold", fill: accent)[#title]
    #v(0.25em)
    #body
  ]
}

#let shot(path, cap, width: 92%) = {
  figure(
    rect(stroke: 0.6pt + rgb("#d8dce3"), radius: 6pt, inset: 3pt, fill: rgb("#ffffff"))[
      #image(path, width: width)
    ],
    caption: text(size: 9pt, fill: rgb("#555555"))[#cap],
  )
}

// Cover Header
#align(center)[
  #v(1.2cm)
  #box(
    fill: rgb("#ff2442"),
    radius: 10pt,
    inset: (x: 14pt, y: 7pt),
  )[
    #text(fill: white, weight: "bold", size: 12pt)[XHS Typography Helper · Guided Edition v1.1.0]
  ]
  #v(0.6cm)
  #text(size: 22pt, weight: "bold", fill: rgb("#1f2329"))[小红书阅读排版助手 · 用户使用手册]
  #v(0.3cm)
  #text(size: 11.5pt, fill: rgb("#555555"))[从零安装、5 步交互式新手引导到全功能高效阅读完整指南]
  #v(0.6cm)
  #callout(
    "本手册适用对象与配套资料",
    [
      本手册面向首次使用本插件的读者，按真实新用户进入页面的顺序逐步演示操作。\
      配套测试演示录像：`recordings/xhs-full-walkthrough.mp4`（1280×800 H.264，包含完整新手引导与真机实测流程）。
    ],
    accent: rgb("#ff2442"),
    bg: rgb("#fff7f8"),
  )
  #v(0.6cm)
]

#outline(title: [目录], indent: auto, depth: 2)
#pagebreak()

= 安装与快速启用

插件同时提供 *油猴脚本* 与 *Chrome / Edge 浏览器扩展（Manifest V3）* 两种安装形态，核心排版能力与快捷键完全一致。

#table(
  columns: (auto, 1fr, 1fr),
  inset: 8pt,
  stroke: 0.5pt + rgb("#e0e3e9"),
  fill: (x, y) => if y == 0 { rgb("#f8f9fb") },
  [*安装形态*], [*交付路径*], [*适合场景与安装步骤*],
  [油猴脚本版\ (引导版)],
  [`dist/xhs-typography-helper-guided.user.js`],
  [已装有 Tampermonkey / Violentmonkey 的用户：拖入管理面板或新建脚本粘贴保存即可。],
  [Chrome / Edge\ 扩展版 (引导版)],
  [`dist/xhs-typography-extension-guided/`],
  [无需额外脚本管理器：在 `chrome://extensions/` 或 `edge://extensions/` 开启「开发者模式」，点击「加载已解压的扩展程序」选择该目录。],
)

#callout(
  "两个版本如何选择？",
  [
    - `xhs-typography-helper` 为日常纯净版，安装即用。\
    - `xhs-typography-helper-guided`（本手册演示版本）增加了 *5 步交互式新手引导* 与 `?` 重播入口，首次进入小红书时会自动一步步带你上手全部核心功能。
  ],
  accent: rgb("#2563eb"),
  bg: rgb("#eff6ff"),
)

= 优化前后直观对比

打开小红书网页端任意长文笔记时，原版右侧阅读栏默认宽度仅约 `400 px`，且作者未手动换行时整段文字会紧密堆叠在一起，阅读压力很大（见图 1）。启用本插件后，可自动加宽文字栏、智能呼吸分段并分离文末 `#话题标签`。

#shot("assets/00-before-native.png", "未开启排版优化前的小红书原版笔记视图（右侧栏窄、大段文字紧密堆叠）")

= 新用户 5 步交互式引导全流程

首次使用引导版进入小红书页面约 `350 ms` 后，页面左下角会自动出现 *「新手引导」* 悬浮卡片，同时目标按钮会亮起红色呼吸脉冲高亮框。你可以跟着引导亲手点按操作，也可以随时点击 *「跳过此步」* 或 *「跳过全部引导」*。

== 第 1 步：打开排版设置面板

引导卡第 1 步会高亮提示页面右下角的 *`Aa 排版`* 按钮，等待你亲自点击它（见图 2）。

#shot("assets/01-entry-step1.png", "首次进入页面时弹出「新手引导 · 1 / 5」，右下角 Aa 排版按钮出现红色脉冲提示框")

点击右下角 *`Aa 排版`* 后，右侧控制面板展开，引导卡自动将第 1 步进度条标绿，并推进至 *第 2 步*（见图 3）。

#shot("assets/02-panel-open-step2.png", "点开排版设置面板后自动进入「新手引导 · 2 / 5：调节字体大小与舒适度」")

== 第 2 步：试用一键预设或滑块调字号

在面板顶部的快捷预设栏中点击 *「大字护眼」*（或拖动任意字号、行距滑块），笔记标题立即放大到 `24 px`、正文放大到 `20 px`、行距 `1.95`、字间距 `0.06 em`。引导卡会实时检测到操作并提示 *「✅ 已生效！文字已经变得更清晰舒展了。」*（见图 4）。

#shot("assets/03-preset-large-step3.png", "点击「大字护眼」预设后排版实时放大，第 2 步完成并准备进入第 3 步")

== 第 3 步：跳过某一步骤与第 4 步保存方案

如果在第 3 步「试试纯享文字或只看作者」时你暂时不想切换，可以直接点击引导卡底部的 *「跳过此步」*。进度条第 3 格会变成浅灰「已跳过」状态，并立刻进入 *第 4 步*。

在第 4 步中，你可以：
+ 切换到 *「字体栏宽」* 标签页，通过「扫描本机已安装字体」「导入本地字体文件（`.ttf/.otf/.woff2`）」或手动输入，调用电脑本地字体资源，并调节 `400–600` 字重解决 Windows 下字体发虚问题；若只想改字体和间距、保持小红书原生的动态适应宽度，可以开启 *「不改变栏宽（保留小红书原生动态宽度）」* 开关；
+ 点击顶部 *「我的保存方案（最多 3 个）」* 中的 *`+ 保存方案 1`*，把当前整套参数保存为 *「我的方案 1」*（支持一键应用、覆盖更新、行内改名与删除），见图 5。

#shot("assets/04-skip-and-save-slot.png", "第 3 步已跳过（灰格），第 4 步保存「我的方案 1」并切到字体栏宽页后自动进入第 5 步")

== 第 5 步：一键开关视频声音与完成引导

第 5 步引导你体验右下角的 *「🔊 视频声音」* 按钮（快捷键 *`Alt + M`*）：
- 点击 *`🔊 视频声音`* 后，按钮立即切换为 *`🔇 视频已静音`*（红底提示），并同步控制小红书视频播放器静音；再次点击或按 *`Alt + M`* 即可恢复声音。
- 引导卡显示 *「✅ 全部引导完成！祝你在小红书阅读愉快。」*，点击 *「完成引导」* 即可收起卡片（见图 6）。

#shot("assets/05-video-mute-step5.png", "点击右下角视频声音按钮切换为「🔇 视频已静音」，5 步全部完成准备收起引导")

#callout(
  "如何随时重新打开新手引导？",
  [
    完成或跳过引导后不会再自动弹出打扰你。若之后想重新复习一遍，可通过以下任意入口再次启动：\
    1. 点击悬浮面板右上角的 *`?`* 图标按钮；\
    2. 在 Chrome / Edge 扩展弹窗左下角点击 *「新手引导」*；\
    3. 在 Tampermonkey 菜单中点击 *「开始 / 重播新手引导」*。
  ],
  accent: rgb("#16a34a"),
  bg: rgb("#f0fdf4"),
)

= 进阶阅读与真实小红书场景实战

== 护眼阅读底色、中英混排微空格与只看作者（`Alt + W`）

打开「*高级*」标签页可以选择 4 种阅读底色（原版纯白 / 暖米黄纸张 / 淡豆沙绿 / 夜间深灰），并开启 *「中英文 / 数字自动加微空格」*（消除如 `第14个tips` 之间的粘连感，变为 `第 14 个 tips`）。同时按下 *`Alt + W`* 可开启「只看作者评论与回复」，仅保留作者发言及相关问答楼层（见图 7）。

#shot("assets/06-warm-paper-author-cjk.png", "暖米黄纸张底色 + 中英文数字自动加微空格效果（14 个防止祸从口出的小 tips）")

== 纯享文字模式（`Alt + P`）

阅读纯文字干货帖时按下 *`Alt + P`*（或在「正文」页打开「纯享文字模式」），系统会自动隐藏左侧配图区并将阅读栏居中展宽到 `740 px` 以上，像读电子书一样沉浸看长文（见图 8）。注：对于视频笔记，为防止隐藏画面后音频还在后台播放，插件会自动保护不隐藏视频区。

#shot("assets/07-pure-text-mode.png", "按 Alt + P 进入「纯享文字模式」，左侧图片收起，正文居中宽屏展示")

== 一键快捷分享给指定好友（`Alt + 1~4` + `Enter` 发送）

在「*分享*」标签页中点开一次笔记右下角分享图标后，点击 *「读取已打开的分享列表」*，即可直接把常联系的好友（例如 *`保保存`*）绑定到 *`Alt + 1` ~ `Alt + 4`*。开启总开关后：
+ 浏览任意笔记时直接按 *`Alt + 1`*，插件会自动点开分享面板并选中「保保存」（见图 9）；
+ 此时直接敲 *`Enter`*（或 *`Shift + Enter`*）即可触发「发送」（见图 10）。若在「分享」页勾选了「选中好友后自动点击发送」，则连回车都不用按，一步直达！

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  shot("assets/08-quick-share-alt1.png", "按 Alt+1 自动选中「保保存」并弹出提示", width: 100%),
  shot("assets/09-share-enter-sent.png", "按 Enter 触发「发送」并显示「已触发发送」", width: 100%),
)

在真实登录态小红书页面中向「*保保存*」实测分享的完整过程截图如下（图 11–13）：

#grid(
  columns: (1fr, 1fr, 1fr),
  gutter: 8pt,
  shot("assets/12-live-xhs-share-popover.png", "真实小红书「分享至」好友面板", width: 100%),
  shot("assets/13-live-xhs-share-selected.png", "选中「保保存」出现发送底栏", width: 100%),
  shot("assets/14-live-xhs-share-sent.png", "触发发送后弹出「发送成功」", width: 100%),
)

= 快捷键速查与常见问题

#table(
  columns: (auto, auto, 1fr),
  inset: 8pt,
  stroke: 0.5pt + rgb("#e0e3e9"),
  fill: (x, y) => if y == 0 { rgb("#f8f9fb") },
  [*快捷键*], [*对应功能*], [*说明*],
  [`Alt + R`], [总开关（开 / 关排版优化）], [随时在原版排版与优化排版之间一键对比],
  [`Alt + P`], [纯享文字模式], [隐藏左侧图片并居中宽屏读长文（视频笔记自动保护跳过）],
  [`Alt + W`], [只看作者评论与回复], [仅保留含作者标记的楼层并高亮作者边框],
  [`Alt + M`], [一键开关视频声音], [同步切换视频笔记播放器静音/有声状态],
  [`Alt + 1~4`], [一键分享给指定好友], [需在「分享」页启用总开关并绑定昵称或序号],
  [`Enter` / `Shift+Enter`], [触发分享确认框「发送」], [在留言框聚焦时仅 `Shift+Enter` 触发，不干扰输入换行],
)

== 常见问题（FAQ）
- *Q：扫描本机字体提示浏览器不支持或权限被拒怎么办？*
  请确保在桌面端 Chrome / Edge 103+ 的 `https://www.xiaohongshu.com` 页面中点击「扫描本机已安装字体」并允许授权；若仍受限，可直接点 *「导入本地字体文件」* 选择 `.ttf / .otf / .woff2`，导入后会存入浏览器 IndexedDB，刷新仍自动生效。
- *Q：为什么视频笔记按 `Alt + P` 没有隐藏左侧？*
  插件检测到当前笔记为视频（`data-type="video"`）时，为避免画面隐藏而声音仍在后台播放，会主动保留视频区域。
- *Q：保存的 3 个方案会丢失吗？*
  配置保存在 Tampermonkey 存储 / 扩展 `chrome.storage.local` 及页面 `localStorage` 中，刷新或切换笔记都会自动保持。
- *Q：想保留原作者写的空行空段，或者不想改变小红书弹窗原本的宽度怎么办？*
  插件已完整保留作者原文中的空行与空段间隔（即使开启智能分段也不会吞掉空行）；如果你希望弹窗与右侧栏完全沿用小红书原生动态适应宽度，只需在「字体栏宽」标签页打开 *「不改变栏宽」* 开关即可。
