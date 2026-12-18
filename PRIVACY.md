# 隐私政策 / Privacy Policy

## 中文说明

**小红书阅读排版助手（XHS Typography Helper）** 非常重视您的隐私与数据安全：

1. **100% 本地运行**：本扩展与油猴脚本仅在您访问小红书网页端（`https://www.xiaohongshu.com/*`）时在浏览器本地执行排版与界面增强逻辑，不依赖、不加载任何远程代码（No Remote Code）。
2. **零数据收集与零网络上传**：本工具不会收集、记录、统计或向任何第三方服务器传输您的浏览记录、账号信息、笔记内容、好友昵称或任何个人数据。
3. **纯本地存储**：
   - 您的排版参数、快捷方案及快捷键绑定仅保存在浏览器本地的 `chrome.storage`（或脚本存储 `GM_setValue` / `localStorage`）中；
   - 您导入的自定义字体文件（`.ttf` / `.otf` / `.woff` / `.woff2`）仅保存在浏览器的本地 `IndexedDB` 中，不会上传至云端。
4. **最小权限原则**：扩展仅申请 `storage` 权限及 `https://www.xiaohongshu.com/*` 站点访问权限；调用系统本机字体列表（`window.queryLocalFonts()`）仅在您主动点击「扫描本机已安装字体」并经浏览器授权后于本地生效。

---

## English Statement

**XHS Typography Helper** is committed to protecting your privacy:

1. **100% Local Execution**: Both the browser extension and the userscript run strictly locally inside your browser on `https://www.xiaohongshu.com/*`. No remote code is fetched or executed.
2. **Zero Data Collection or Transmission**: The extension collects, tracks, and transmits **zero** user data. Neither your browsing activity, account details, note content, friend nicknames, nor any other personal information ever leaves your browser.
3. **Local-Only Storage**:
   - Your typography settings, saved presets, and shortcut bindings are stored solely in local `chrome.storage` (or local userscript storage);
   - Custom font files imported by you (`.ttf` / `.otf` / `.woff` / `.woff2`) are persisted solely in your browser's local `IndexedDB`.
4. **Minimal Permissions**: The extension only requests `storage` permission and host access to `https://www.xiaohongshu.com/*`. Local Font Access (`window.queryLocalFonts()`) is only triggered on explicit user action with browser permission and stays strictly on your device.
