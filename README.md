<h1 align="center">
  <img src="xhs-typography-helper-guided/dist/xhs-typography-extension-guided/icons/icon128.png" alt="XHS Typography Helper" width="52" valign="middle" />
  &nbsp;小红书阅读排版助手
</h1>

<p align="center">
  <a href="https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.2.0"><img src="https://img.shields.io/badge/version-v1.2.0-ff2442?style=flat-square" alt="Version v1.2.0" /></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/lkgnjnkjjkogfhfnpmeeagkdbkghbinp"><img src="https://img.shields.io/badge/Edge%20Add--ons-Available-0078d4?style=flat-square" alt="Edge Add-ons Available" /></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Tampermonkey-f97316?style=flat-square" alt="Platform" /></a>
  <a href="PRIVACY.md"><img src="https://img.shields.io/badge/privacy-100%25%20Local-16a34a?style=flat-square" alt="100% Local Privacy" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-08C?style=flat-square" alt="License: MIT" /></a>
</p>

<h2 align="center">让小红书网页版的长文阅读更舒展</h2>

<p align="center">
  <b>独立调节正文与评论排版</b>：标题 / 正文字号 · 字重 · 字体 · 行距 · 字间距 · 段落与评论间距<br />
  长段智能呼吸分段 · 纯享文字模式 · 只看作者评论 · 本机字体与 JSON 配置导入导出 · 快捷键占用检测 · 100% 本地运行<br />
  <sub>默认楷体 / 字重 450 / 保留原生栏宽 · 评论区 <code>Enter</code> 发送 · 快捷分享给好友（Beta，<code>Alt + 1~4</code> + <code>Ctrl + Enter</code>）</sub>
</p>

<p align="center">
  <sub>
    <a href="#quick-start">快速开始</a> ·
    <a href="#功能导览">功能导览</a> ·
    <a href="#快捷键速查">快捷键速查</a> ·
    <a href="#使用边界与实测说明">使用边界</a> ·
    <a href="#常见问题faq">FAQ</a> ·
    <a href="#todo">TODO</a> ·
    <a href="#仓库结构-repository-structure">仓库结构</a> ·
    <a href="xhs-typography-helper-guided/docs/user-manual-2.pdf">用户手册 PDF</a>
  </sub>
</p>

---

<a id="quick-start"></a>

## 快速开始 (Quick Start)

选择一种安装方式即可，推荐使用 **01 Microsoft Edge 扩展商店（首选）**。

<details open>
<summary><b>01　Microsoft Edge Add-ons 商店 · 一键安装（首选）</b></summary>

`v1.2.0` 已同步打包（Edge 官方扩展商店当前已上架，等待新版本审核更新后自动推送；支持一键安装，无需手动解压或开启开发者模式）：

1. **打开商店详情页**：点击前往 [**小红书阅读排版助手（新手引导版）· Edge Add-ons**](https://microsoftedge.microsoft.com/addons/detail/lkgnjnkjjkogfhfnpmeeagkdbkghbinp)（发布者：`anyvolunteer`，CRX ID：`lkgnjnkjjkogfhfnpmeeagkdbkghbinp`，Store ID：`0RDCKDZW5GML`）。
2. **一键添加扩展**：点击右上角 **「获取」** → 弹窗确认 **「添加扩展」**，等待安装完成。
3. **固定图标并开始使用**：建议在浏览器工具栏将扩展图标固定（弹窗与页面内面板实时同步）。打开或刷新 `https://www.xiaohongshu.com` 并点开任意笔记：
   - 进入页面约 `350 ms` 后会自动弹出 **5 步交互式新手引导**（可随时跳过）；
   - 默认启用 **楷体 + 字重 450 + 不改变栏宽**（保留原生弹窗宽高比例），并支持顶部 **「导出 / 导入」JSON 配置**；
   - 常用快捷键：**`Alt + R`**（开/关排版对比原版）、**`Alt + P`**（纯享文字模式）、**`Alt + W`**（只看作者评论）、**`Alt + M`**（开关视频声音）、**`Enter`**（评论区发送）、**`Ctrl + Enter`**（分享确认框发送）。

> [!TIP]
> Chrome 用户请使用下方 **02 油猴脚本** 或 **03 导入扩展压缩包**。

</details>

<details>
<summary><b>02　油猴脚本（Tampermonkey / Violentmonkey）· ⚠️ 尚未真机测试</b></summary>

> [!WARNING]
> 本项目虽然同步构建了 `.user.js` 产物，但目前所有真实小红书网页端实测均基于 **浏览器扩展版** 完成。若在油猴环境下遇到样式注入、快捷键或存储兼容问题，请优先切回 **01 Edge 扩展商店** 或 **03 导入扩展压缩包**。

请先安装 **Tampermonkey（篡改猴）** 或 **Violentmonkey（暴力猴）**，再任选以下来源之一安装：

- **来源一：Greasy Fork 社区源（与 GitHub Raw 自动同步）**
  1. 打开 [**小红书阅读排版助手 · 新手引导版（Greasy Fork #611660）**](https://greasyfork.org/zh-CN/scripts/611660)；
  2. 点击 **「安装此脚本」**，随后打开或刷新 `https://www.xiaohongshu.com` 即可使用。
- **来源二：GitHub Raw 一键直装**
  - [`xhs-typography-helper-guided.user.js`](https://raw.githubusercontent.com/anyvolunteer/xhs-typography-helper/main/xhs-typography-helper-guided/dist/xhs-typography-helper-guided.user.js)
- **来源三：Releases 手动下载导入**
  - 前往 [**Releases v1.2.0**](https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.2.0) 下载 `.user.js`，在脚本管理器中选择「管理面板 → 实用工具 / 导入」（或拖入浏览器 / 新建脚本粘贴后 `Ctrl + S` 保存），刷新小红书页面即可。

</details>

<details>
<summary><b>03　Chrome / Edge 导入扩展压缩包 · 已真机实测</b></summary>

适合 Chrome 用户或希望离线安装的用户，已基于真实登录态桌面 Chrome / Edge 完整实测：

1. **下载扩展压缩包**：前往 [**GitHub Releases v1.2.0**](https://github.com/anyvolunteer/xhs-typography-helper/releases/tag/v1.2.0)，下载 `xhs-typography-extension-guided-v1.2.0.zip`。
2. **解压到固定文件夹**：将 `.zip` 解压到一个不会被误删的本地目录，确认目录内**直接包含 `manifest.json`**、`content.js`、`popup.html` 等文件。
3. **打开扩展管理页**：在地址栏输入并回车：
   - **Edge**：`edge://extensions/`
   - **Chrome**：`chrome://extensions/`
4. **开启「开发者模式」**：打开页面右上角（或左侧边栏）的开发者模式开关。
5. **加载扩展文件夹**：点击 **「加载已解压的扩展程序」**，选中包含 `manifest.json` 的那一层目录即可完成安装。
6. **开始使用**：建议将扩展图标固定到工具栏（弹窗与页面内面板实时同步）。打开或刷新 `https://www.xiaohongshu.com` 并点开任意笔记：
   - 首次进入页面约 `350 ms` 后会自动弹出 **5 步交互式引导**（可随时跳过）；
   - 常用快捷键：**`Alt + R`**（开/关排版对比原版）、**`Alt + P`**（纯享文字模式）、**`Alt + W`**（只看作者评论）、**`Alt + M`**（开关视频声音）。

</details>

<details>
<summary><b>04　从源码本地构建与测试（Node.js 18+）</b></summary>

源码与测试零第三方 npm 依赖，在 `xhs-typography-helper-guided/` 目录下执行：

```bash
# 进入主目录
cd xhs-typography-helper-guided

# 重新构建油猴脚本与 Chrome / Edge 扩展产物到 dist/
node scripts/build.mjs

# 校验构建产物语法
node --check dist/xhs-typography-extension-guided/content.js

# 运行排版引擎单元测试
node --test tests/typography.test.mjs
```

如需重新编译 Typst 文档（需本地安装 `typst`）：

```bash
typst compile docs/user-manual-2.typ docs/user-manual-2.pdf
typst compile docs/developer-manual.typ docs/developer-manual.pdf
```

</details>

---

## 功能导览

以下截图均来自真实登录态桌面 Chrome 浏览器的小红书现场实测页面（以长文笔记《十八岁那年发誓此生会成为快乐的苏格拉底》为主要演示对象）。

### 01　长文智能呼吸分段与原版一键对比

针对桌面端右侧文字栏偏窄、长段文字密集堆叠、字号偏小等痛点，插件按句末标点与超长逗号段落柔和分段，非破坏性保留原生 `span.note-text`（避免与 Vue 补丁冲突）及作者原文空行，并自动分离文末 `#话题标签`。随时按 **`Alt + R`** 即可在原版与优化排版间秒级切换对比。

<p align="center"><img src="xhs-typography-helper-guided/docs/assets-live/00-before-native.png" width="900" alt="原版密排效果" /></p>
<p align="center"><sub>按 <code>Alt + R</code> 暂停优化后的小红书原版密排效果（Chrome 真机实测）</sub></p>

### 02　新手 5 步交互式引导

首次安装进入小红书约 `350 ms` 后，左下角会自动弹出「新手引导」悬浮卡（可随时跳过，不再打扰），目标按钮亮起红色脉冲高亮框，依次带你完成：① 展开 `Aa 排版` 面板 → ② 试用一键预设或滑块调字号（如「大字护眼」：标题 `24 px` / 正文 `20 px` / 行距 `1.95` / 字间距 `0.06 em`）→ ③ 体验 `Alt + P` 纯享文字模式 → ④ 调用本机字体与保存方案（最多 3 个槽位）→ ⑤ 体验 `Alt + M` 视频声音控制与快捷分享。

<p align="center"><img src="xhs-typography-helper-guided/docs/assets-live/03-preset-large-step3.png" width="900" alt="点击大字护眼预设" /></p>
<p align="center"><sub>点击「大字护眼」预设后长文舒展放大，引导卡自动推进至 3 / 5</sub></p>

<details>
<summary><b>展开其余引导步骤实测截图（第 1、2、4、5 步）</b></summary>

| 第 1 步：高亮右下角 `Aa 排版` 入口 | 第 2 步：展开面板并提示调字号 |
| :---: | :---: |
| <img src="xhs-typography-helper-guided/docs/assets-live/01-entry-step1.png" alt="新手引导第1步：入口高亮" /> | <img src="xhs-typography-helper-guided/docs/assets-live/02-panel-open-step2.png" alt="新手引导第2步：展开面板" /> |

| 第 4 步：字体栏宽与保存「我的方案 1」 | 第 5 步：视频声音控制与全部完成 |
| :---: | :---: |
| <img src="xhs-typography-helper-guided/docs/assets-live/04-skip-and-save-slot.png" alt="新手引导第4步：保存方案与字体栏宽" /> | <img src="xhs-typography-helper-guided/docs/assets-live/05-video-mute-step5.png" alt="新手引导第5步：视频声音控制与全部完成" /> |

> **如何随时重播新手引导？** 完成或跳过后不会再自动打扰。后续可通过任意入口再次开启：① 悬浮面板右上角 **`?`** 按钮；② 扩展弹窗左下角 **「新手引导」**；③ Tampermonkey 菜单中的 **「开始 / 重播新手引导」**。

</details>

### 03　护眼底色、微空格与只看作者评论

在 **「高级」** 标签页可切换 **4 种阅读底色**（纯白 / 暖米黄纸张 / 淡豆沙绿 / 夜间深灰，仅作用于右侧阅读栏），并开启 **「中英文 / 数字自动加微空格」**（消除如 `第14个tips` 的粘连感且自动保护 URL）。按 **`Alt + W`** 可一键筛选并高亮作者评论与回复。

<p align="center"><img src="xhs-typography-helper-guided/docs/assets-live/06-warm-paper-cjk.png" width="900" alt="护眼底色与中英混排微空格" /></p>
<p align="center"><sub>暖米黄纸张护眼底色 + 中英文 / 数字自动加微空格效果</sub></p>

### 04　纯享文字模式与栏宽自适应

- **纯享文字模式（`Alt + P`）**：隐藏左侧图片区并将阅读栏居中展宽，像电子书一样读长文（检测到视频笔记 `data-type="video"` 时自动保护不隐藏画面）。
- **多源本机字体**：内置中文字体预设（`v1.2.0` 起新安装默认 **楷体**、字重 **450**），支持 Local Font Access API 扫描本机已安装字体及导入本地 `.ttf / .otf / .woff2`（存入 `IndexedDB` 持久生效），支持 `400–600` 字重调节。
- **配置导入导出（JSON）**：面板顶部「我的保存方案」栏新增 **「导出 / 导入」** 按钮，可一键备份或恢复当前排版参数及最多 3 个已保存方案（不含好友昵称、引导状态与悬浮球位置）；若导入的配置引用了本地字体文件，未在当前设备导入同名文件时会给出明确提示并安全回退。

> [!IMPORTANT]
> **`v1.2.0` 起默认开启「不改变栏宽」**，优先保留小红书原生的响应式弹窗宽高与图文栏比例，仅生效字体、字号、字重、行距与段落呼吸优化。如需加宽阅读栏或使用 `Alt + P` 隐藏左图居中展宽，在 **「字体栏宽」** 标签页关闭 **「不改变栏宽」** 即可。

| `Alt + P` 纯享文字模式居中单栏长文阅读 | 开启「不改变栏宽」保留原生弹窗尺寸 |
| :---: | :---: |
| <img src="xhs-typography-helper-guided/docs/assets-live/07-pure-text-mode.png" alt="纯享文字模式" /> | <img src="xhs-typography-helper-guided/docs/assets-live/08-lock-panel-width.png" alt="不改变栏宽模式" /> |

### 05　一键快捷分享给指定好友（Beta）

> [!TIP]
> 小红书原生「分享至」浮层在点击其他区域时会自动收起，因此 Beta 版采用 **「先点击探测 → 再打开小红书分享面板 → 列表自动刷新 → 点击保存」** 的非阻塞侦听流程。

在 **「分享」** 标签页完成绑定后，浏览任意笔记直接按 **`Alt + 1~4`** 即可自动选中目标好友（例如 **`保保存`**），再按 **`Ctrl + Enter`** 发送（留言框内按普通 `Enter` 可正常换行；评论区发送使用 **`Enter`**，两者互不冲突）。

<details>
<summary><b>展开 4 步好友绑定与实测截图</b></summary>

1. 点击 **「开始探测好友」**，按钮变为红色 **`停止探测 (30s)`**，插件开始后台监听；
2. 点击笔记右下角 **「分享」** 图标打开原生浮层，插件毫秒级捕获好友头像与昵称并回填到面板；
3. 选择槽位（如 `Alt + 1`）、点选好友昵称、开启 **「启用快捷分享给指定好友 (Beta)」** 并点击 **「保存」**；
4. 之后在任意笔记按 **`Alt + 1`** 自动打开分享并选中好友，按 **`Ctrl + Enter`** 发送。

| 步骤 1：进入 30s 侦听 | 步骤 2：自动捕获并刷新好友列表 |
| :---: | :---: |
| <img src="xhs-typography-helper-guided/docs/assets-live/09-share-probe-listening.png" alt="步骤1：进入探测监听" /> | <img src="xhs-typography-helper-guided/docs/assets-live/10-share-probe-refreshed.png" alt="步骤2：自动捕获并刷新列表" /> |

| 步骤 3：选中好友并点击「保存」 | 步骤 4：按 `Alt + 1` 自动选中待发 |
| :---: | :---: |
| <img src="xhs-typography-helper-guided/docs/assets-live/11-share-saved-slot1.png" alt="步骤3：保存好友绑定" /> | <img src="xhs-typography-helper-guided/docs/assets-live/12-quick-share-alt1-live.png" alt="步骤4：按Alt+1自动选中待发" /> |

</details>

---

## 快捷键速查

| 快捷键 | 功能 | 说明 |
| :--- | :--- | :--- |
| **`Alt + R`** | 排版总开关（开 / 关） | 秒级在原版密排与优化排版间对比切换（兼容 `e.code` 与非文本控件焦点） |
| **`Alt + P`** | 纯享文字模式 | 隐藏左侧图片并居中宽屏读长文（需先关闭「不改变栏宽」；视频笔记自动保护跳过） |
| **`Alt + W`** | 只看作者评论与回复 | 仅保留含作者标记的楼层并高亮作者边框 |
| **`Alt + M`** | 一键开关视频声音 | 单击防抖同步视频播放器静音 / 有声（`v1.2.0` 修复长按/Toast 重绘导致的音频卡顿） |
| **`Alt + 1~4`** | 快捷分享给指定好友（Beta） | 需先在「分享」页探测绑定并点击「保存」，且开启总开关 |
| **`Ctrl + Enter`** | 触发分享确认框「发送」 | 仅作用于好友分享弹窗（默认开启，可独立开关；`v1.2.0` 已移除 `Shift + Enter` 与分享 `Enter` 开关） |
| **`Enter`** | 评论区确认发送 | 默认开启（可独立开关）；`Shift + Enter` 保留换行，中文输入法选词与空内容不误发 |

> **快捷键占用检测**：在悬浮面板 **「高级」** 标签页点击 **「开始检测」**，逐个按下上述快捷键即可实时确认页内是否收到、是否被网页/输入法拦截（检测期间会临时拦截动作不误触发）。受浏览器安全沙盒限制，插件无法静默枚举操作系统或外部软件的全局热键；若检测时按下完全无反应，则多半被外部软件占用。

---

## 使用边界与实测说明

- **已真机实测（v1.1.0 核心）& 模拟验证（v1.2.0 新增）**：`v1.1.0` 桌面端 Chrome / Edge 扩展在真实登录态 `https://www.xiaohongshu.com/*` 页面完成实测（正文/评论排版、智能呼吸分段、纯享文字模式、护眼底色、字体导入与快捷分享）；`v1.2.0` 新增的 JSON 导入导出、新默认值、`Ctrl + Enter` / `Enter` 发送分流、`Alt + M` 防抖及快捷键占用检测已通过 `26/26` 单元测试与本地浏览器沙盒模拟实测，待用户在真实登录态视频笔记及评论区复核体感。
- **已上架 Edge 商店**：`v1.1.0` 已在 [**Microsoft Edge Add-ons 商店**](https://microsoftedge.microsoft.com/addons/detail/lkgnjnkjjkogfhfnpmeeagkdbkghbinp) 正式上架（CRX ID：`lkgnjnkjjkogfhfnpmeeagkdbkghbinp`，Store ID：`0RDCKDZW5GML`，发布者：`anyvolunteer`），`v1.2.0` 将同步提交更新审核。
- **尚未真机测试**：油猴脚本版（`.user.js` / Greasy Fork `#611660`）已同步构建并发布，但尚未完成完整真机实测；如遇兼容异常请优先切换回 **01 Edge 扩展商店** 或 **03 导入扩展压缩包**。
- **隐私与权限**：全部设置与导入字体仅保存在浏览器本地（扩展存储 / `IndexedDB`），不上传任何账号信息、笔记内容或阅读记录，详见 [`PRIVACY.md`](PRIVACY.md)。

---

## 常见问题（FAQ）

<details>
<summary><b>点击「开始探测好友」后，好友列表没有立即出现怎么办？</b></summary>

请确认在 30 秒倒计时内点击笔记右下角「分享」图标并等待好友头像渲染出来；如已超时可再次点击「开始探测好友」。扩展弹窗模式下探测结果同样会自动写入存储，重新打开扩展弹窗即可看到刷新的好友列表并点击「保存」。

</details>

<details>
<summary><b>扫描本机字体提示浏览器不支持或权限被拒怎么办？</b></summary>

请确保在桌面端 Chrome / Edge 103+ 的 `https://www.xiaohongshu.com` 页面中点击「扫描本机已安装字体」并允许授权；若仍受限，可直接点击 **「导入本地字体文件」** 选择 `.ttf / .otf / .woff2`，导入后会存入浏览器 `IndexedDB`，刷新仍自动生效。

</details>

<details>
<summary><b>为什么视频笔记按 <code>Alt + P</code> 没有隐藏左侧？</b></summary>

插件检测到当前笔记为视频（`data-type="video"`）时，为避免画面隐藏而声音仍在后台播放，会主动保留左侧视频区域。

</details>

<details>
<summary><b>想保留原作者的空行空段，或者不想改变小红书弹窗原本的宽度怎么办？</b></summary>

插件已完整保留作者原文中的 `\n\t\n` 等空行与空段间隔（即使开启智能分段也不会吞掉空行）；若希望弹窗与右侧栏完全沿用小红书原生响应式宽度，只需在「字体栏宽」页打开 **「不改变栏宽」** 开关即可。

</details>

---

## TODO

- [x] **导出 / 导入预设（JSON）**：`v1.2.0` 已支持导出与导入当前排版参数及已保存方案（不含好友昵称、引导状态与悬浮球位置），本地字体仅记录文件名并提示缺失。
- [ ] **按阅读栏宽度自适应字号**（暂缓）：根据阅读栏的实际宽度与浏览器显示比例动态计算字号。
- [x] **默认开启「不改变栏宽」**：`v1.2.0` 已将 `DEFAULT_CONFIG.lockPanelWidth` 改为 `true`（同时默认字体改为楷体、默认字重改为 `450`）。

<details>
<summary><b>展开实现说明</b></summary>

1. **导出 / 导入预设（已完成）**
   - 复用 `src/shared/config.js` 里的 `PROFILE_DATA_KEYS` 和 `extractProfileSnapshot()`，通过 `buildConfigExportPayload()` / `parseConfigImportPayload()` 读写带 `schema` 与 `schemaVersion` 的 JSON 文件（`Blob` + `URL.createObjectURL`，无需额外 `downloads` 权限）。
   - 如果配置引用了本地字体文件，只保留文件名作提示；导入时若当前浏览器未加载同名文件则提示并安全回退默认字体。

2. **按阅读栏宽度自适应字号（暂缓）**
   - 后续如启动再采用 `ResizeObserver` 监听 `.interaction-container` 宽度并配合防抖换算字号。

3. **默认开启「不改变栏宽」（已完成）**
   - 已将 `DEFAULT_CONFIG.lockPanelWidth` 改为 `true`，只影响新安装用户或恢复默认时，已保存的老配置保持原样。

</details>

---

## 仓库结构 (Repository Structure)

```text
xhs-typography-helper/
├── README.md                               # 仓库主说明文档
├── PRIVACY.md                              # 隐私政策（100% 本地运行）
├── LICENSE                                 # MIT 开源协议
├── xhs-typography-helper-guided/           # 唯一主版本（含可跳过的新手引导）
│   ├── src/
│   │   ├── shared/                         # 核心排版、分段、字体、评论筛选、引导与快捷分享模块
│   │   ├── extension/                      # Manifest V3 扩展入口与弹窗 UI
│   │   └── userscript/                     # 油猴脚本元数据与入口
│   ├── dist/                               # 构建产物（MV3 扩展目录 + .user.js）
│   ├── docs/
│   │   ├── assets-live/                    # 真实小红书页面实测截图（00–12）
│   │   ├── user-manual-2.typ / .pdf        # 用户使用手册（真机实测版）
│   │   └── developer-manual.typ / .pdf     # 开发者架构手册
│   ├── scripts/                            # build.mjs / generate-icons.mjs / make-video.mjs
│   └── tests/                              # 排版引擎单元测试与预览测试页
└── release-assets/                         # GitHub Release 产物与发布说明
```

> `v1.2.0` 起已移除仓库内的无引导备用版，统一维护 `xhs-typography-helper-guided/`（首次引导支持随时一键跳过）。

---

## 配套文档与开源协议

- **用户使用手册（真机实测版 PDF）**：[`xhs-typography-helper-guided/docs/user-manual-2.pdf`](xhs-typography-helper-guided/docs/user-manual-2.pdf)（源码：[`user-manual-2.typ`](xhs-typography-helper-guided/docs/user-manual-2.typ)）
- **开发者架构手册 PDF**：[`xhs-typography-helper-guided/docs/developer-manual.pdf`](xhs-typography-helper-guided/docs/developer-manual.pdf)（源码：[`developer-manual.typ`](xhs-typography-helper-guided/docs/developer-manual.typ)）
- **隐私政策**：[`PRIVACY.md`](PRIVACY.md)
- **开源协议**：[`LICENSE`](LICENSE)（MIT License）
