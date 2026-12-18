# 小红书阅读排版助手（XHS Typography Helper）v1.1.0

[![Version](https://img.shields.io/badge/version-v1.1.0-ff2442.svg)](https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.1.0)
[![Edge Add-ons](https://img.shields.io/badge/Edge%20Add--ons-In%20Review-f59e0b.svg)](#如何使用--how-to-use)
[![Platform](https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Tampermonkey-blue.svg)](#如何使用--how-to-use)
[![Privacy](https://img.shields.io/badge/privacy-100%25%20Local-16a34a.svg)](PRIVACY.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

专为小红书网页端（`https://www.xiaohongshu.com/*`）打造的阅读排版增强工具。解决桌面网页端阅读长文笔记时右侧文字栏偏窄、大段文字密集堆叠、字号偏小、缺少呼吸间距及评论区难筛选作者回复等痛点，同时提供 **Chrome / Edge 浏览器扩展（Manifest V3，已真机实测）** 与 **油猴脚本（Tampermonkey / Violentmonkey，⚠️ 尚未真机测试）** 两种安装形态。

> **Microsoft Edge Add-ons 商店状态**：`🟡 已提交审核（In review）`（新手引导版 v1.1.0，Store ID：`0RDCKDZW5GML`，等待微软审核通过后即可在 Edge 商店一键安装；审核期间请先通过下方「方式一：GitHub Releases 手动下载导入」安装使用）。
>
> 本文档说明与全部截图均基于真实登录态桌面 Chrome 浏览器的小红书现场实测页面（以长文笔记《十八岁那年发誓此生会成为快乐的苏格拉底》为主要演示对象）。

---

## 目录

- [核心功能](#核心功能)
- [两个版本如何选择？](#两个版本如何选择)
- [如何使用 / How to Use](#如何使用--how-to-use)
- [优化前后直观对比（Chrome 真机实测）](#优化前后直观对比chrome-真机实测)
- [新用户 5 步交互式引导全流程](#新用户-5-步交互式引导全流程)
- [进阶阅读与真实小红书场景实战](#进阶阅读与真实小红书场景实战)
- [快捷键速查表](#快捷键速查表)
- [常见问题（FAQ）](#常见问题faq)
- [配套文档与隐私说明](#配套文档与隐私说明)

---

## 核心功能

- **正文与评论区独立调节**：标题字号、正文字号、行高（行距）、字间距、段落间距与评论区排版参数独立可调，互不干扰。
- **长段文字智能呼吸分段**：按句末标点与超长逗号段落柔和分段，非破坏性保留原生 Vue 节点与作者原文空行，并自动整理文末 `#话题标签`，按 `Alt + R` 可秒级切换还原对比。
- **纯享文字模式与栏宽自适应**：`Alt + P` 一键隐藏左侧图片居中宽屏读长文（视频笔记自动保护）；支持自由拉宽右侧文字栏与弹窗尺寸，也可开启「不改变栏宽」保留原生动态比例。
- **多源本机字体调用与字重调节**：支持内置高清中文字体预设、基于 Local Font Access API 扫描本机已安装字体，以及导入本地 `.ttf / .otf / .woff2` 字体（存入 `IndexedDB` 持久生效），支持 `400–600` 字重调节。
- **护眼底色、微空格与方案保存**：提供 4 种阅读底色（纯白 / 暖米黄 / 淡豆沙绿 / 夜间深灰）、中英文数字自动加微空格（保护 URL），以及最多 3 个自定义保存方案槽位。
- **互动与效率增强**：支持只看作者评论与回复（`Alt + W`）、一键开关视频声音（`Alt + M`）以及快捷分享给指定好友（Beta，`Alt + 1~4` + `Enter` 发送）。
- **新手交互式引导（引导版专属）**：首次进入小红书自动启动 5 步手把手交互式引导，后续可随时通过面板右上角 `?` 或扩展弹窗重播。

---

## 两个版本如何选择？

仓库内同时维护两个完全同步核心排版能力的版本，均包含正文/评论独立排版、长段智能呼吸分段、`Alt + P` 纯享文字模式、`Alt + W` 只看作者评论、`Alt + M` 视频静音开关、本地字体导入与 Beta 快捷好友分享：

| 版本目录 | 适用人群 | 差异说明 |
| :--- | :--- | :--- |
| **`xhs-typography-helper-guided/`（新手引导版，推荐首次安装）** | 新用户 / 希望快速上手全部功能的用户 | 在完整功能基础上内置 **5 步交互式新手引导** 与 `?` 随时重播入口，首次进入小红书时会自动一步步带你完成面板展开、字号调节、纯享模式、方案保存与视频声音控制。 |
| **`xhs-typography-helper/`（日常纯净版）** | 老用户 / 喜欢极简开箱即用的用户 | 安装即用，无首次引导浮窗，适合已经熟悉快捷键和面板操作的用户长期日常使用。 |

---

## 如何使用 / How to Use

> **Microsoft Edge Add-ons 商店**：`🟡 已提交审核（In review）`（新手引导版 v1.1.0，Store ID：`0RDCKDZW5GML`，等待微软审核通过后即可一键安装；审核期间请优先通过下方「方式一：GitHub Releases 手动下载导入」安装使用）。

请前往本仓库的 [**GitHub Releases (v1.1.0)**](https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.1.0) 下载对应安装包（也可按需从源码自行构建）。

### 方式一：手动下载扩展压缩包导入（Chrome / Edge，已真机实测推荐）

无需安装任何脚本管理器，已经在真实登录态桌面 Chrome / Edge 环境完整实测，推荐所有用户优先使用此方式：

1. **下载扩展压缩包**：前往 [**Releases v1.1.0**](https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.1.0)，按需下载一个 `.zip` 文件：
   - **新手引导版（首次使用推荐）**：`xhs-typography-extension-guided-v1.1.0.zip`
   - **日常纯净版**：`xhs-typography-extension-v1.1.0.zip`
2. **解压到本地固定文件夹**：右键将 `.zip` 解压到一个不会被误删的本地文件夹中（注意确认解压后的目录内**直接包含 `manifest.json`**、`content.js`、`popup.html` 等文件）。
3. **打开浏览器扩展管理页**：在浏览器地址栏输入并回车：
   - **Edge**：`edge://extensions/`
   - **Chrome**：`chrome://extensions/`
4. **开启开发者模式**：打开扩展管理页面右上角（或左侧边栏）的 **「开发者模式」** 开关。
5. **加载扩展文件夹**：点击 **「加载已解压的扩展程序」**，选中第 2 步解压出来的文件夹（即包含 `manifest.json` 的那一层目录）即可完成安装。
6. **开始使用**：
   - 建议将扩展图标固定到浏览器工具栏（点击图标即可弹出设置面板，与页面内面板实时同步）。
   - 打开或刷新 `https://www.xiaohongshu.com`，点击任意一篇笔记：
     - 若安装的是 **新手引导版**，进入页面约 `350 ms` 后会自动弹出 **5 步交互式引导**，带你认识右下角 **`Aa 排版`** 悬浮按钮并一步步试用核心功能；
     - 常用快捷键：**`Alt + R`**（开/关排版总开关对比原版）、**`Alt + P`**（纯享文字模式）、**`Alt + W`**（只看作者评论与回复）、**`Alt + M`**（一键开关视频声音）。

### 方式二：油猴脚本（Tampermonkey / Violentmonkey）—— ⚠️ 未测试（Untested）

> [!WARNING]
> **⚠️ 注意：油猴脚本版目前尚未经过完整真机实测（Untested）**
> 本项目虽然同步构建了 `.user.js` 油猴脚本产物，但目前所有真实小红书网页端实测均基于 **方式一（Chrome / Edge 浏览器扩展版）** 完成。如果你在油猴环境下遇到样式注入、快捷键或存储兼容问题，建议优先切换使用 **方式一（扩展压缩包导入）**。

请先确保浏览器已安装 **Tampermonkey（篡改猴）** 或 **Violentmonkey（暴力猴）** 扩展，然后任选以下两种来源之一安装：

#### 来源一：从 Greasy Fork 社区源安装（仅新手引导版，与 GitHub Raw 自动同步）
1. 确保已安装 **Tampermonkey（篡改猴）** 或 **Violentmonkey（暴力猴）**；
2. 打开 Greasy Fork 脚本主页：[**小红书阅读排版助手 · 新手引导版（Greasy Fork #611660）**](https://greasyfork.org/zh-CN/scripts/611660)；
3. 点击页面上的 **「安装此脚本」** 按钮完成安装；
4. 打开或刷新 `https://www.xiaohongshu.com` 即可使用（若遇到任何异常或兼容问题，请切换回 **方式一**）。

#### 来源二：从 GitHub 源一键直装 / 手动下载
- **方式 A（Raw 链接一键直装，推荐）**：在已安装 Tampermonkey / Violentmonkey 的浏览器中直接点击下方链接，即可自动唤起脚本安装页面：
  - **新手引导版（Raw 直装）**：[`xhs-typography-helper-guided.user.js`](https://raw.githubusercontent.com/anyvolunteer/xhs-typography-helper/main/xhs-typography-helper-guided/dist/xhs-typography-helper-guided.user.js)
  - **日常纯净版（Raw 直装）**：[`xhs-typography-helper.user.js`](https://raw.githubusercontent.com/anyvolunteer/xhs-typography-helper/main/xhs-typography-helper/dist/xhs-typography-helper.user.js)
- **方式 B（Releases 手动下载导入）**：前往 [**Releases v1.1.0**](https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.1.0) 下载 `xhs-typography-helper-guided.user.js` 或 `xhs-typography-helper.user.js` 后，打开脚本管理器的 **「管理面板」→「实用工具 / 导入」** 导入（或拖入浏览器 / 新建脚本粘贴全部代码并按 `Ctrl + S` 保存），随后刷新 `https://www.xiaohongshu.com` 即可。

### 方式三：从源码本地构建

项目源码位于各版本的 `src/` 目录，构建与测试不依赖任何第三方 npm 包（Node.js 18+ 即可）：

```bash
# 进入新手引导版（或替换为 cd xhs-typography-helper 进入日常纯净版）
cd xhs-typography-helper-guided

# 重新构建油猴脚本与 Chrome/Edge 扩展产物到 dist/
node scripts/build.mjs

# 运行排版引擎单元测试
node --test tests/typography.test.mjs
```

---

## 优化前后直观对比（Chrome 真机实测）

打开小红书网页端长文笔记（例如《十八岁那年发誓此生会成为快乐的苏格拉底》）时，按 `Alt + R` 暂停优化可看到原版状态：右侧阅读栏偏窄，作者长段未留足够呼吸间距，大段文字紧密堆叠在一起，阅读压力明显。开启排版优化后，插件会自动优化字号、行高、字间距、智能呼吸分段并分离文末 `#话题标签`（不破坏原生 Vue 节点，按 `Alt + R` 可秒级切换恢复原样）。

![原版密排效果](xhs-typography-helper-guided/docs/assets-live/00-before-native.png)
*Chrome 真机实测：按 `Alt + R` 暂停优化后的小红书原版密排效果*

---

## 新用户 5 步交互式引导全流程

首次加载**新手引导版**进入小红书页面约 `350 ms` 后，页面左下角会自动弹出 **「新手引导」** 悬浮卡片，同时目标按钮亮起红色呼吸脉冲高亮框。你可以跟着引导亲手点击操作，也可随时点击 **「跳过此步」**、**「上一步 / 下一步」** 或 **「跳过全部引导」**。

### 第 1 步：打开排版设置面板

引导卡第 1 步会在小红书发现页高亮提示右下角 **`Aa 排版`** 按钮，等待你亲自点击展开：

![新手引导第1步：入口高亮](xhs-typography-helper-guided/docs/assets-live/01-entry-step1.png)
*Chrome 真机实测：首次进入小红书弹出「新手引导 · 1 / 5」，右下角 `Aa 排版` 按钮脉冲高亮*

点击右下角 **`Aa 排版`** 后，右侧悬浮控制面板展开，引导卡自动完成第 1 步并推进至 **第 2 步**：

![新手引导第2步：展开面板](xhs-typography-helper-guided/docs/assets-live/02-panel-open-step2.png)
*Chrome 真机实测：展开面板后自动进入「新手引导 · 2 / 5：调节字体大小与舒适度」*

### 第 2 步：试用一键预设或滑块调字号

在面板顶部的快捷预设栏中点击 **「大字护眼」**（或拖动任意字号、行距滑块），笔记标题立即放大到 `24 px`、正文放大到 `20 px`、行距 `1.95`、字间距 `0.06 em`。引导卡实时检测到变化后，自动推进至 **第 3 步**：

![新手引导第3步：点击大字护眼预设](xhs-typography-helper-guided/docs/assets-live/03-preset-large-step3.png)
*Chrome 真机实测：点击「大字护眼」预设后长文立即舒展放大，进入「新手引导 · 3 / 5」*

### 第 3–4 步：体验纯享 / 只看作者与保存方案

- **第 3 步**：按下 **`Alt + P`**（或打开「纯享文字模式」开关）可进入居中宽屏纯享阅读；随后自动推进至 **第 4 步**。
- **第 4 步**：
  1. 切换到 **「字体栏宽」** 标签页，可调用本机已安装字体（如霞鹜文楷）、导入本地 `.ttf / .otf / .woff2` 字体文件并调节 `400–600` 字重；若想保持小红书原生动态宽度的弹窗比例，可开启 **「不改变栏宽（保留小红书原生动态宽度）」**；
  2. 点击顶部 **「我的保存方案（最多 3 个）」** 中的 **`+ 保存方案 1`**，将当前参数保存为 **「我的方案 1」**，支持一键应用、覆盖、改名与删除：

![新手引导第4步：保存方案与字体栏宽](xhs-typography-helper-guided/docs/assets-live/04-skip-and-save-slot.png)
*Chrome 真机实测：保存「我的方案 1」并切换至「字体栏宽」页，自动推进至第 5 步*

### 第 5 步：视频声音控制、快捷分享与完成引导

第 5 步引导你体验右下角的 **「🔊 视频声音」** 按钮（快捷键 **`Alt + M`**）与 **「分享」** 标签页的快捷好友绑定（Beta）。切到「分享」页或点击一次视频声音按钮后，5 格进度条全部变绿，提示 **「✅ 全部引导完成！祝你在小红书阅读愉快。」**，点击 **「完成引导」** 即可收起卡片：

![新手引导第5步：视频声音控制与全部完成](xhs-typography-helper-guided/docs/assets-live/05-video-mute-step5.png)
*Chrome 真机实测：5 步引导全部完成，点击「完成引导」即可收起悬浮提示卡*

> **如何随时重新打开新手引导？**
> 完成或跳过引导后不会再自动弹出打扰你。若之后想重新复习一遍，可通过以下任意入口再次启动：
> 1. 点击悬浮面板右上角的 **`?`** 图标按钮；
> 2. 在 Chrome / Edge 扩展弹窗左下角点击 **「新手引导」**；
> 3. 在 Tampermonkey 菜单中点击 **「开始 / 重播新手引导」**。

---

## 进阶阅读与真实小红书场景实战

### 护眼阅读底色与中英混排微空格

打开 **「高级」** 标签页可以选择 4 种阅读底色（原版纯白 / 暖米黄纸张 / 淡豆沙绿 / 夜间深灰，仅作用于右侧阅读栏），并开启 **「中英文 / 数字自动加微空格」**（盘古之白效果，消除如 `第14个tips` 的粘连感并自动保护 URL 不被拆断），同时可随时按下 **`Alt + W`** 切换「只看作者评论与回复」：

![护眼底色与中英混排微空格](xhs-typography-helper-guided/docs/assets-live/06-warm-paper-cjk.png)
*Chrome 真机实测：暖米黄纸张护眼底色 + 中英文 / 数字自动加微空格效果*

### 纯享文字模式（`Alt + P`）与「不改变栏宽」模式

- **纯享文字模式（`Alt + P`）**：阅读长文干货帖时按下 `Alt + P`，系统隐藏左侧图片区并将阅读栏居中展宽，像读电子书一样沉浸阅读（视频笔记会自动保护不隐藏画面，防止音频空放）。
- **不改变栏宽（保留小红书原生动态宽度）**：如果你只想优化文字字体、字重与段落排版，希望弹窗宽高完全沿用小红书原生响应式适配，只需在「字体栏宽」页开启此开关即可。

| `Alt + P` 纯享文字模式居中单栏长文阅读 | 开启「不改变栏宽」保留原生弹窗尺寸 |
| :---: | :---: |
| ![纯享文字模式](xhs-typography-helper-guided/docs/assets-live/07-pure-text-mode.png) | ![不改变栏宽模式](xhs-typography-helper-guided/docs/assets-live/08-lock-panel-width.png) |

### 一键快捷分享给指定好友（Beta：`Alt + 1~4` + `Enter` 发送）

> **Beta 功能提示：为什么采用「先点探测、再开分享面板」？**
> 小红书原生「分享至」浮层会在点击页面其他区域时自动收起。如果先打开小红书分享面板、再去点插件面板里的读取按钮，小红书分享浮层会瞬间关闭导致读不到好友列表。因此 Beta 版采用了 **「先开启探测 → 再打开小红书分享面板 → 列表自动刷新 → 点保存」** 的非阻塞侦听流程。

在 **「分享」** 标签页绑定好友快捷键的 4 步操作如下：

1. 先点击 **「开始探测好友」**，按钮变为红色 **`停止探测 (30s)`**，顶部出现提示条，此时插件已开始在后台监听；
2. 直接去点击笔记右下角的 **「分享」** 图标打开小红书「分享至」浮层；插件会在毫秒级捕获全部好友头像昵称，并自动把好友按钮列表刷新回插件面板中；
3. 先点选需要绑定的槽位（如 `Alt + 1`），点击下方刷新出的好友昵称（例如 **`保保存`**），开启上方 **「启用快捷分享给指定好友 (Beta)」** 开关，最后点击 **「保存」** 存住配置；
4. 以后浏览任意笔记时直接按 **`Alt + 1`**，即可自动点开分享浮层并精准选中「保保存」，再按 **`Enter`** 键即可发送。

| 步骤 1：先点「开始探测好友」进入 30s 侦听 | 步骤 2：点开分享后自动捕获并刷新好友列表 |
| :---: | :---: |
| ![步骤1：进入探测监听](xhs-typography-helper-guided/docs/assets-live/09-share-probe-listening.png) | ![步骤2：自动捕获并刷新列表](xhs-typography-helper-guided/docs/assets-live/10-share-probe-refreshed.png) |

| 步骤 3：填入好友昵称并点击「保存」存住绑定 | 步骤 4：按 `Alt + 1` 自动选中「保保存」待发 |
| :---: | :---: |
| ![步骤3：保存好友绑定](xhs-typography-helper-guided/docs/assets-live/11-share-saved-slot1.png) | ![步骤4：按Alt+1自动选中待发](xhs-typography-helper-guided/docs/assets-live/12-quick-share-alt1-live.png) |

---

## 快捷键速查表

| 快捷键 | 对应功能 | 说明 |
| :--- | :--- | :--- |
| **`Alt + R`** | 总开关（开 / 关排版优化） | 随时在原版排版与优化排版之间一键对比 |
| **`Alt + P`** | 纯享文字模式 | 隐藏左侧图片并居中宽屏读长文（视频笔记自动保护跳过） |
| **`Alt + W`** | 只看作者评论与回复 | 仅保留含作者标记的楼层并高亮作者边框 |
| **`Alt + M`** | 一键开关视频声音 | 同步切换视频笔记播放器静音 / 有声状态 |
| **`Alt + 1~4`** | 一键分享给指定好友（Beta） | 需在「分享」页探测并点击「保存」绑定，同时开启总开关 |
| **`Enter` / `Shift+Enter`** | 触发分享确认框「发送」 | 在留言框聚焦时仅 `Shift+Enter` 触发，不干扰输入换行 |

---

## 常见问题（FAQ）

- **Q：点击「开始探测好友」后，好友列表没有立即出现怎么办？**
  请确认在 30 秒倒计时内点击笔记右下角「分享」图标并等待好友头像渲染出来；如若超时可再点一次「开始探测好友」。扩展弹窗模式下探测结果同样会自动写入存储，重新点开扩展弹窗即可看到已刷新的好友列表并点击「保存」。
- **Q：扫描本机字体提示浏览器不支持或权限被拒怎么办？**
  请确保在桌面端 Chrome / Edge 103+ 的 `https://www.xiaohongshu.com` 页面中点击「扫描本机已安装字体」并允许授权；若仍受限，可直接点 **「导入本地字体文件」** 选择 `.ttf / .otf / .woff2`，导入后会存入浏览器 `IndexedDB`，刷新仍自动生效。
- **Q：为什么视频笔记按 `Alt + P` 没有隐藏左侧？**
  插件检测到当前笔记为视频（`data-type="video"`）时，为避免画面隐藏而声音仍在后台播放，会主动保留视频区域。
- **Q：想保留原作者写的空行空段，或者不想改变小红书弹窗原本的宽度怎么办？**
  插件已完整保留作者原文中的 `\n\t\n` 等空行与空段间隔（即使开启智能分段也不会吞掉空行）；如果你希望弹窗与右侧栏完全沿用小红书原生动态适应宽度，只需在「字体栏宽」标签页打开 **「不改变栏宽」** 开关即可。

---

## 配套文档与隐私说明

- **用户使用手册（真机实测版 PDF）**：[`xhs-typography-helper-guided/docs/user-manual-2.pdf`](xhs-typography-helper-guided/docs/user-manual-2.pdf)（Typst 源码：[`user-manual-2.typ`](xhs-typography-helper-guided/docs/user-manual-2.typ)）
- **开发者架构手册 PDF**：[`xhs-typography-helper-guided/docs/developer-manual.pdf`](xhs-typography-helper-guided/docs/developer-manual.pdf)
- **隐私政策**：[`PRIVACY.md`](PRIVACY.md)
- **开源协议**：[`LICENSE`](LICENSE)（MIT License）
