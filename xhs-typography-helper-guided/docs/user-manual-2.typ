#set document(
  title: "小红书阅读排版助手（新手引导版）用户使用手册 · 真机实测版",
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
        [小红书阅读排版助手（新手引导版）· 用户使用手册（真机实测版）],
        [v1.2.0 · Guided Edition],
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
    #text(fill: white, weight: "bold", size: 12pt)[XHS Typography Helper · Guided Edition v1.2.0]
  ]
  #v(0.6cm)
  #text(size: 22pt, weight: "bold", fill: rgb("#1f2329"))[小红书阅读排版助手 · 用户使用手册（真机实测版）]
  #v(0.3cm)
  #text(size: 11.5pt, fill: rgb("#555555"))[Chrome 真实登录态全流程实测：5 步交互式新手引导、长文排版与 Beta 快捷分享指南]
  #v(0.6cm)
  #callout(
    "本手册适用对象与配套真机演示录像",
    [
      本手册全部插图均截取自真实登录态桌面 Chrome 浏览器的小红书现场页面（以长文笔记「十八岁那年发誓此生会成为快乐的苏格拉底」为主要演示对象）。\
      配套 3 倍速真机演示录像：`recordings/xhs-chrome-live-recording.mp4`（1920×1080 H.264，截取原实测前 3 分 02 秒并按 3 倍速处理至约 61 秒，完整覆盖引导与核心排版实测流程）。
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
  "版本说明（v1.2.0）",
  [
    自 `v1.2.0` 起项目统一维护 *新手引导版*（首次进入小红书自动弹出 5 步引导，可随时一键跳过），已移除无引导分支。新安装与「恢复默认」现默认开启 *不改变栏宽*、字体预设 *楷体*、字重 *450*，并新增 *JSON 配置导入导出*、*评论区 `Enter` 发送* 与 *快捷键占用检测*。
  ],
  accent: rgb("#2563eb"),
  bg: rgb("#eff6ff"),
)

= 优化前后直观对比（Chrome 真机实测）

打开小红书网页端长文笔记（例如《十八岁那年发誓此生会成为快乐的苏格拉底》）时，按 `Alt + R` 暂停优化可看到原版状态：右侧阅读栏偏窄，作者长段未留足够呼吸间距，大段文字紧密堆叠在一起，阅读压力明显（见图 1）。开启排版优化后，会自动调整字号、行高、智能呼吸分段并分离文末 `#话题标签`。

#shot("assets-live/00-before-native.png", "Chrome 真机实测：按 Alt+R 暂停优化后的小红书原版密排效果", width: 92%)

= 新用户 5 步交互式引导全流程

首次加载引导版进入小红书页面约 `350 ms` 后，页面左下角会自动弹出 *「新手引导」* 悬浮卡片，同时右下角目标按钮亮起红色呼吸脉冲高亮框。你可以跟着引导亲手点击操作，也可随时点击 *「跳过此步」* 或 *「跳过全部引导」*。

== 第 1 步：打开排版设置面板

引导卡第 1 步会在小红书发现页高亮提示右下角 *`Aa 排版`* 按钮，等待你亲自点击展开（见图 2）。

#shot("assets-live/01-entry-step1.png", "Chrome 真机实测：首次进入小红书弹出「新手引导 · 1 / 5」，右下角 Aa 排版按钮脉冲高亮")

点击右下角 *`Aa 排版`* 后，右侧悬浮控制面板展开，引导卡自动完成第 1 步并推进至 *第 2 步*（见图 3）。

#shot("assets-live/02-panel-open-step2.png", "Chrome 真机实测：展开面板后自动进入「新手引导 · 2 / 5：调节字体大小与舒适度」")

== 第 2 步：试用一键预设或滑块调字号

在面板顶部的快捷预设栏中点击 *「大字护眼」*（或拖动任意字号、行距滑块），笔记标题立即放大到 `24 px`、正文放大到 `20 px`、行距 `1.95`、字间距 `0.06 em`。引导卡实时检测到变化后，自动推进至 *第 3 步*（见图 4）。

#shot("assets-live/03-preset-large-step3.png", "Chrome 真机实测：点击「大字护眼」预设后长文立即舒展放大，进入「新手引导 · 3 / 5」")

== 第 3–4 步：体验纯享 / 只看作者与保存方案

在第 3 步中，按下 *`Alt + P`*（或打开「纯享文字模式」开关）可进入居中宽屏纯享阅读；随后自动推进至 *第 4 步*：
+ 切换到 *「字体栏宽」* 标签页，可调用本机已安装字体（如霞鹜文楷）、导入本地 `.ttf/.otf/.woff2` 字体文件并调节 `400–600` 字重；若想保持小红书原生动态宽度的弹窗比例，可开启 *「不改变栏宽（保留小红书原生动态宽度）」*；
+ 点击顶部 *「我的保存方案（最多 3 个）」* 中的 *`+ 保存方案 1`*，将当前参数保存为 *「我的方案 1」*，支持一键应用、覆盖、改名与删除（见图 5）。

#shot("assets-live/04-skip-and-save-slot.png", "Chrome 真机实测：保存「我的方案 1」并切换至「字体栏宽」页，自动推进至第 5 步")

== 第 5 步：视频声音控制、快捷分享与完成引导

第 5 步引导你体验右下角的 *「🔊 视频声音」* 按钮（快捷键 *`Alt + M`*）与 *「分享」* 标签页的快捷好友绑定（Beta）。切到「分享」页或点击一次视频声音按钮后，5 格进度条全部变绿，提示 *「✅ 全部引导完成！祝你在小红书阅读愉快。」*，点击 *「完成引导」* 即可收起卡片（见图 6）。

#shot("assets-live/05-video-mute-step5.png", "Chrome 真机实测：5 步引导全部完成，点击「完成引导」即可收起悬浮提示卡")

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

== 护眼阅读底色与中英混排微空格

打开「*高级*」标签页可以选择 4 种阅读底色（原版纯白 / 暖米黄纸张 / 淡豆沙绿 / 夜间深灰），并开启 *「中英文 / 数字自动加微空格」*（盘古之白效果，自动保护 URL 不被拆断），同时可随时按下 *`Alt + W`* 切换「只看作者评论与回复」（见图 7）。

#shot("assets-live/06-warm-paper-cjk.png", "Chrome 真机实测：暖米黄纸张护眼底色 + 中英文 / 数字自动加微空格效果")

== 纯享文字模式（`Alt + P`）与「不改变栏宽」模式

- *纯享文字模式（`Alt + P`）*：阅读长文干货帖时按下 `Alt + P`，系统隐藏左侧图片区并将阅读栏居中展宽，像读电子书一样沉浸阅读（视频笔记会自动保护不隐藏画面，防止音频空放），见图 8。注：`v1.2.0` 默认开启「不改变栏宽」，如需隐藏左图居中展宽请先关闭该开关。
- *不改变栏宽（保留小红书原生动态宽度）*：`v1.2.0` 默认开启，仅优化文字字体（默认楷体）、字重（默认 `450`）与段落排版，弹窗宽高沿用小红书原生响应式适配，见图 9。
- *配置导入 / 导出（JSON）*：面板顶部「我的保存方案」栏提供 *导出 / 导入* 按钮，可备份或恢复当前排版参数与最多 3 个保存方案（不含好友昵称、引导状态与悬浮球位置）；本地字体仅记录文件名并在缺失时提示。

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  shot("assets-live/07-pure-text-mode.png", "Alt+P 纯享文字模式居中单栏长文阅读", width: 100%),
  shot("assets-live/08-lock-panel-width.png", "开启「不改变栏宽」保留原生弹窗尺寸", width: 100%),
)

== 一键快捷分享给指定好友（Beta：`Alt + 1~4` + `Ctrl + Enter` 发送）

#callout(
  "Beta 功能提示：为什么采用「先点探测、再开分享面板」？",
  [
    小红书原生「分享至」浮层会在点击页面其他区域时自动收起。如果先打开小红书分享面板、再去点插件面板里的读取按钮，小红书分享浮层会瞬间关闭导致读不到好友列表。\
    因此 Beta 版采用了 *「先开启探测 → 再打开小红书分享面板 → 列表自动刷新 → 点保存」* 的非阻塞侦听流程。
  ],
  accent: rgb("#d97706"),
  bg: rgb("#fffbeb"),
)

在「*分享*」标签页绑定好友快捷键的操作步骤如下：
+ 先点击 *「开始探测好友」*，按钮变为红色 *`停止探测 (30s)`*，顶部出现提示条，此时插件已开始在后台监听（见图 10）；
+ 直接去点击笔记右下角的 *「分享」* 图标打开小红书「分享至」浮层；插件会在毫秒级捕获全部好友头像昵称，并自动把好友按钮列表刷新回插件面板中（见图 11）；
+ 先点选需要绑定的槽位（如 `Alt + 1`），点击下方刷新出的好友昵称（例如 *`保保存`*），开启上方 *「启用快捷分享给指定好友 (Beta)」* 开关，最后点击 *「保存」* 存住配置（见图 12）；
+ 以后浏览任意笔记时直接按 *`Alt + 1`*，即可自动点开分享浮层并精准选中「保保存」，再按 *`Ctrl + Enter`* 键即可发送（见图 13；留言框内按普通 `Enter` 可正常换行）。

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  shot("assets-live/09-share-probe-listening.png", "步骤 1：先点「开始探测好友」进入 30s 侦听", width: 100%),
  shot("assets-live/10-share-probe-refreshed.png", "步骤 2：点开分享后自动捕获并刷新好友列表", width: 100%),
  shot("assets-live/11-share-saved-slot1.png", "步骤 3：填入好友昵称并点击「保存」存住绑定", width: 100%),
  shot("assets-live/12-quick-share-alt1-live.png", "步骤 4：按 Alt+1 自动选中「保保存」待发", width: 100%),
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
  [`Alt + M`], [一键开关视频声音], [单击防抖同步切换视频播放器静音/有声状态（修复音频卡顿）],
  [`Alt + 1~4`], [一键分享给指定好友（Beta）], [需在「分享」页探测并点击「保存」绑定，同时开启总开关],
  [`Ctrl + Enter`], [触发分享确认框「发送」], [仅作用于好友分享弹窗（默认开启，可开关）],
  [`Enter`], [评论区确认发送], [默认开启（可开关）；`Shift + Enter` 保留换行，输入法选词不误发],
)

#callout(
  "如何检测快捷键是否被占用？",
  [
    在悬浮面板 *「高级」* 标签页点击 *「开始检测」*，逐个按下快捷键即可实时查看是否收到、是否被页内脚本或输入法干扰（检测期间会临时拦截动作不误触发）。受浏览器安全限制无法静默枚举系统全局热键；若按下后仍显示「待测」，多半被外部软件（如 NVIDIA 浮层或截图工具）占用。
  ],
  accent: rgb("#2563eb"),
  bg: rgb("#eff6ff"),
)

== 常见问题（FAQ）
- *Q：点击「开始探测好友」后，好友列表没有立即出现怎么办？*
  请确认在 30 秒倒计时内点击笔记右下角「分享」图标并等待好友头像渲染出来；如若超时可再点一次「开始探测好友」。扩展弹窗模式下探测结果同样会自动写入存储，重新点开扩展弹窗即可看到已刷新的好友列表并点击「保存」。
- *Q：扫描本机字体提示浏览器不支持或权限被拒怎么办？*
  请确保在桌面端 Chrome / Edge 103+ 的 `https://www.xiaohongshu.com` 页面中点击「扫描本机已安装字体」并允许授权；若仍受限，可直接点 *「导入本地字体文件」* 选择 `.ttf / .otf / .woff2`，导入后会存入浏览器 IndexedDB，刷新仍自动生效。
- *Q：为什么视频笔记按 `Alt + P` 没有隐藏左侧？*
  插件检测到当前笔记为视频（`data-type="video"`）时，为避免画面隐藏而声音仍在后台播放，会主动保留视频区域。
- *Q：想保留原作者写的空行空段，或者不想改变小红书弹窗原本的宽度怎么办？*
  插件已完整保留作者原文中的 `\n\t\n` 等空行与空段间隔（即使开启智能分段也不会吞掉空行）；如果你希望弹窗与右侧栏完全沿用小红书原生动态适应宽度，只需在「字体栏宽」标签页打开 *「不改变栏宽」* 开关即可。
