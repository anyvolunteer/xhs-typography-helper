/**
 * Shadow-DOM floating trigger button (FAB) & draggable typography control panel.
 * Shared identically between Tampermonkey userscript and Chrome/Edge MV3 extension.
 */

import {
  DEFAULT_CONFIG,
  FONT_PRESETS,
  MAX_SAVED_PROFILES,
  READING_THEMES,
  STYLE_PRESETS,
  buildConfigExportPayload,
  extractProfileSnapshot,
  parseConfigImportPayload,
  sanitizeConfig,
} from './config.js';
import {
  clearLocalFontRecord,
  isLocalFontApiSupported,
  readFontFileAsDataUrl,
  saveLocalFontRecord,
  scanInstalledLocalFonts,
} from './localFonts.js';
import {
  SHORTCUT_CHECK_ITEMS,
  detectInternalShortcutConflicts,
} from './shareShortcuts.js';
import { getEffectiveVideoMuted } from './videoAudio.js';

const PANEL_CSS = `
:host {
  all: initial;
  font-family: "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
  color: #222;
}

* {
  box-sizing: border-box;
}

.fab-dock {
  position: fixed;
  z-index: 2147483640;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.fab-dock.is-hidden {
  display: none !important;
}

.fab,
.sound-fab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 36, 66, 0.22);
  background: rgba(255, 255, 255, 0.96);
  color: #222;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14);
  backdrop-filter: blur(10px);
  user-select: none;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}

.sound-fab {
  padding: 8px 12px;
  border-color: #e4e6eb;
  font-size: 12.5px;
}

.sound-fab.is-muted {
  color: #d61c36;
  border-color: rgba(255, 36, 66, 0.35);
  background: rgba(255, 245, 246, 0.96);
}

.fab:hover,
.sound-fab:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(255, 36, 66, 0.2);
  border-color: rgba(255, 36, 66, 0.55);
}

.fab-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff2442;
  transition: background 0.2s;
}

.fab.is-paused .fab-dot {
  background: #999;
}

.panel {
  position: fixed;
  z-index: 2147483645;
  right: 24px;
  bottom: 76px;
  width: 372px;
  max-width: calc(100vw - 24px);
  max-height: min(640px, calc(100vh - 96px));
  display: none;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #ebeef2;
  border-radius: 16px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  color: #222;
  font-size: 13px;
}

.panel.is-open {
  display: flex;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: linear-gradient(135deg, #fff5f6 0%, #ffffff 100%);
  border-bottom: 1px solid #f0f1f4;
  cursor: move;
  user-select: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: #ff2442;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.title {
  font-size: 14px;
  font-weight: 700;
  color: #1f2329;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #666;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  background: #f2f3f5;
  color: #222;
}

.switch {
  position: relative;
  display: inline-block;
  width: 38px;
  height: 20px;
  flex-shrink: 0;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider-toggle {
  position: absolute;
  inset: 0;
  background: #cfd4dc;
  border-radius: 999px;
  cursor: pointer;
  transition: 0.2s;
}

.slider-toggle::before {
  content: "";
  position: absolute;
  width: 16px;
  height: 16px;
  left: 2px;
  top: 2px;
  background: #fff;
  border-radius: 50%;
  transition: 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.switch input:checked + .slider-toggle {
  background: #ff2442;
}

.switch input:checked + .slider-toggle::before {
  transform: translateX(18px);
}

.presets {
  display: flex;
  gap: 6px;
  padding: 10px 14px;
  border-bottom: 1px solid #f2f3f5;
  background: #fafafa;
}

.preset-btn {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  background: #fff;
  color: #333;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.preset-btn:hover {
  border-color: #ff2442;
  color: #ff2442;
  background: #fff5f6;
}

.tabs {
  display: flex;
  border-bottom: 1px solid #f0f1f4;
  background: #fff;
  padding: 0 10px;
}

.tab-btn {
  flex: 1;
  padding: 10px 4px;
  border: none;
  background: transparent;
  color: #666;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
}

.tab-btn.is-active {
  color: #ff2442;
}

.tab-btn.is-active::after {
  content: "";
  position: absolute;
  left: 18%;
  right: 18%;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: #ff2442;
}

.body {
  padding: 12px 14px 14px;
  overflow-y: auto;
  flex: 1;
}

.tab-pane {
  display: none;
  flex-direction: column;
  gap: 12px;
}

.tab-pane.is-active {
  display: flex;
}

.control-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.control-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  color: #333;
}

.control-val {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: #ff2442;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #f7f8fa;
}

.toggle-label {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toggle-title {
  font-size: 12.5px;
  font-weight: 600;
  color: #222;
}

.toggle-desc {
  font-size: 11px;
  color: #777;
}

input[type="range"] {
  width: 100%;
  accent-color: #ff2442;
  cursor: pointer;
  margin: 0;
}

select,
input[type="text"],
input[type="search"] {
  width: 100%;
  padding: 7px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 12.5px;
  color: #222;
  background: #fff;
  outline: none;
}

select:focus,
input[type="text"]:focus,
input[type="search"]:focus {
  border-color: #ff2442;
}

.inline-group {
  display: flex;
  gap: 6px;
  align-items: center;
}

.btn {
  padding: 7px 11px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background: #fff;
  color: #333;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
}

.btn:hover {
  border-color: #ff2442;
  color: #ff2442;
}

.btn-primary {
  background: #ff2442;
  border-color: #ff2442;
  color: #fff;
}

.btn-primary:hover {
  background: #e61e3a;
  color: #fff;
}

.section-box {
  padding: 10px;
  border: 1px solid #eceef2;
  border-radius: 10px;
  background: #fbfcfd;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-title {
  font-size: 12px;
  font-weight: 700;
  color: #555;
}

.font-list {
  max-height: 145px;
  overflow-y: auto;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  background: #fff;
}

.font-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 9px;
  font-size: 12px;
  cursor: pointer;
  border-bottom: 1px solid #f4f5f7;
}

.font-item:last-child {
  border-bottom: none;
}

.font-item:hover {
  background: #fff5f6;
}

.font-item.is-selected {
  background: #ffe8eb;
  color: #d61c36;
  font-weight: 600;
}

.font-sample {
  font-size: 11.5px;
  color: #888;
  margin-left: 8px;
  flex-shrink: 0;
}

.status-msg {
  font-size: 11.5px;
  color: #666;
  line-height: 1.45;
}

.status-msg.is-error {
  color: #d61c36;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  border-top: 1px solid #f0f1f4;
  background: #fafafa;
  font-size: 11.5px;
  color: #777;
}

.hidden {
  display: none !important;
}

.theme-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.theme-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid #e4e6eb;
  border-radius: 10px;
  background: #fff;
  color: #222;
  font-size: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;
}

.theme-card:hover {
  border-color: #ff2442;
}

.theme-card.is-selected {
  border-color: #ff2442;
  background: #fff5f6;
  font-weight: 600;
  color: #d61c36;
}

.theme-swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
}

.saved-bar {
  padding: 8px 14px;
  background: #fdfdfd;
  border-bottom: 1px solid #f0f1f4;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.saved-bar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: #666;
}

.saved-slots {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.slot-empty {
  padding: 6px 4px;
  border: 1px dashed #d4d7de;
  border-radius: 8px;
  background: #fafafa;
  color: #666;
  font-size: 11.5px;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s;
}

.slot-empty:hover {
  border-color: #ff2442;
  color: #ff2442;
  background: #fff5f6;
}

.slot-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 5px 6px;
  border: 1px solid #e4e6eb;
  border-radius: 8px;
  background: #fff;
}

.slot-apply {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12px;
  font-weight: 600;
  color: #222;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.slot-apply:hover {
  color: #ff2442;
}

.slot-actions {
  display: flex;
  justify-content: space-between;
  gap: 2px;
}

.slot-mini-btn {
  border: none;
  background: #f4f5f7;
  color: #666;
  font-size: 10.5px;
  padding: 2px 5px;
  border-radius: 4px;
  cursor: pointer;
}

.slot-mini-btn:hover {
  background: #ffe8eb;
  color: #d61c36;
}

.rename-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.share-slot-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 1px solid #eceef2;
  border-radius: 8px;
  background: #fff;
  transition: border-color 0.15s, background 0.15s;
}

.share-slot-row.is-active {
  border-color: rgba(255, 36, 66, 0.55);
  background: #fff8f9;
}

.beta-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  margin-left: 5px;
  border-radius: 999px;
  background: #fff0f2;
  border: 1px solid rgba(255, 36, 66, 0.28);
  color: #d61c36;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  vertical-align: middle;
}

.status-msg.is-probing {
  color: #d97706;
  font-weight: 600;
}

.status-msg.is-success {
  color: #16a34a;
  font-weight: 600;
}

.hotkey-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 6px;
  border-radius: 6px;
  background: #f2f3f5;
  color: #333;
  white-space: nowrap;
}

.contact-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.contact-chip {
  padding: 4px 8px;
  border: 1px solid #e4e6eb;
  border-radius: 999px;
  background: #fff;
  font-size: 11.5px;
  color: #333;
  cursor: pointer;
}

.contact-chip:hover {
  border-color: #ff2442;
  color: #ff2442;
  background: #fff5f6;
}

.saved-io-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.io-mini-btn {
  border: 1px solid #dcdfe6;
  background: #fff;
  color: #555;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 6px;
  cursor: pointer;
}

.io-mini-btn:hover {
  border-color: #ff2442;
  color: #ff2442;
  background: #fff5f6;
}

.shortcut-check-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.shortcut-check-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 5px 7px;
  border: 1px solid #e6e8ed;
  border-radius: 7px;
  background: #fff;
  font-size: 11px;
}

.shortcut-check-item.is-ok {
  border-color: rgba(22, 163, 74, 0.4);
  background: #f0fdf4;
}

.shortcut-check-item.is-warn {
  border-color: rgba(217, 119, 6, 0.45);
  background: #fffbeb;
}

.shortcut-check-item.is-blocked {
  border-color: rgba(214, 28, 54, 0.45);
  background: #fff1f2;
}

.shortcut-state-badge {
  font-size: 10.5px;
  font-weight: 600;
  color: #888;
  white-space: nowrap;
}

.shortcut-check-item.is-ok .shortcut-state-badge {
  color: #15803d;
}

.shortcut-check-item.is-warn .shortcut-state-badge {
  color: #b45309;
}

.shortcut-check-item.is-blocked .shortcut-state-badge {
  color: #be123c;
}
`;

export function createFloatingUI({
  getConfig,
  updateConfig,
  resetConfig,
  onLocalFontChanged,
  onStartShareProbe,
  onCancelShareProbe,
  onScanShareContacts,
  onToggleVideoSound,
  onStartShortcutProbe,
  onStopShortcutProbe,
  onUserAction,
  onRestartTour,
}) {
  const host = document.createElement('div');
  host.id = 'xhs-typo-helper-host';
  const shadow = host.attachShadow({ mode: 'open' });

  const styleEl = document.createElement('style');
  styleEl.textContent = PANEL_CSS;
  shadow.appendChild(styleEl);

  const root = document.createElement('div');
  root.innerHTML = `
    <div class="fab-dock">
      <button class="sound-fab" type="button" data-action="toggle-video-sound" title="一键打开/关闭视频声音 (快捷键 Alt+M)">
        <span data-role="sound-icon">🔊</span>
        <span data-role="sound-label">视频声音</span>
      </button>
      <button class="fab" type="button" title="打开小红书排版调节面板 (快捷键 Alt+R 开关效果)">
        <span class="fab-dot"></span>
        <span>Aa 排版</span>
      </button>
    </div>

    <div class="panel" role="dialog" aria-label="小红书阅读排版助手">
      <div class="header" data-drag-handle="panel">
        <div class="header-left">
          <span class="brand-badge">Aa</span>
          <span class="title">小红书阅读排版助手</span>
        </div>
        <div class="header-actions">
          <button class="icon-btn" type="button" data-action="restart-tour" title="重新开始新手引导" style="font-size:13px;font-weight:700;">?</button>
          <label class="switch" title="总开关 (Alt+R)">
            <input type="checkbox" data-bind="enabled" />
            <span class="slider-toggle"></span>
          </label>
          <button class="icon-btn" type="button" data-action="close" title="收起面板">×</button>
        </div>
      </div>

      <div class="presets">
        <button class="preset-btn" type="button" data-preset="comfortable">舒适阅读</button>
        <button class="preset-btn" type="button" data-preset="large">大字护眼</button>
        <button class="preset-btn" type="button" data-preset="compact">紧凑微调</button>
        <button class="preset-btn" type="button" data-action="reset">恢复默认</button>
      </div>

      <div class="saved-bar">
        <div class="saved-bar-head">
          <span>我的保存方案（最多 ${MAX_SAVED_PROFILES} 个）</span>
          <div class="saved-io-actions">
            <button class="io-mini-btn" type="button" data-action="export-config" title="导出当前排版参数与已保存方案为 JSON">导出</button>
            <label class="io-mini-btn" style="display:inline-flex;align-items:center;cursor:pointer;" title="从 JSON 文件导入排版参数与方案">
              导入
              <input type="file" accept=".json,application/json" data-action="import-config" style="display:none;" />
            </label>
          </div>
        </div>
        <div class="status-msg hidden" data-role="saved-feedback" style="color:#ff2442;font-weight:600;"></div>
        <div class="saved-slots" data-role="saved-slots"></div>
        <div class="rename-row hidden" data-role="rename-row">
          <input type="text" maxlength="20" placeholder="输入方案名称..." data-role="rename-input" />
          <button class="btn btn-primary" type="button" data-action="confirm-rename">确定</button>
          <button class="btn" type="button" data-action="cancel-rename">取消</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn" type="button" data-tab="note">正文</button>
        <button class="tab-btn" type="button" data-tab="comment">评论</button>
        <button class="tab-btn" type="button" data-tab="font">字体栏宽</button>
        <button class="tab-btn" type="button" data-tab="share">分享</button>
        <button class="tab-btn" type="button" data-tab="advanced">高级</button>
      </div>

      <div class="body">
        <!-- Tab 1: Note Body -->
        <div class="tab-pane" data-pane="note">
          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">纯享文字模式 (Alt+P)</span>
              <span class="toggle-desc">隐藏左侧图片区，居中宽屏专注阅读长文</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="pureTextMode" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>正文字体大小</span>
              <span class="control-val" data-val="noteFontSize"></span>
            </div>
            <input type="range" min="13" max="30" step="1" data-bind="noteFontSize" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>标题字体大小</span>
              <span class="control-val" data-val="noteTitleSize"></span>
            </div>
            <input type="range" min="16" max="36" step="1" data-bind="noteTitleSize" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>正文行距（行高）</span>
              <span class="control-val" data-val="noteLineHeight"></span>
            </div>
            <input type="range" min="1.2" max="2.8" step="0.05" data-bind="noteLineHeight" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>正文字间距</span>
              <span class="control-val" data-val="noteLetterSpacing"></span>
            </div>
            <input type="range" min="-0.02" max="0.25" step="0.01" data-bind="noteLetterSpacing" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>段落间距（留白）</span>
              <span class="control-val" data-val="noteParaGap"></span>
            </div>
            <input type="range" min="0" max="32" step="2" data-bind="noteParaGap" />
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">长段文字智能呼吸分段</span>
              <span class="toggle-desc">遇到完整句号自动分段，缓解大段无换行压迫感</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="smartBreakEnabled" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="control-row" data-smart-break-detail>
            <div class="control-top">
              <span>每段包含句数</span>
              <span class="control-val" data-val="smartBreakSentences"></span>
            </div>
            <input type="range" min="1" max="5" step="1" data-bind="smartBreakSentences" />
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">文末 #话题标签 独立整理</span>
              <span class="toggle-desc">将挤在正文末尾的 #标签 换到下方独立对齐</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="separateHashtags" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">长文短图自适应</span>
              <span class="toggle-desc">短图笔记保持原比例，长文自动开启加宽与分段</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="autoAdaptByLength" />
              <span class="slider-toggle"></span>
            </label>
          </div>
        </div>

        <!-- Tab 2: Comments -->
        <div class="tab-pane" data-pane="comment">
          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">只看作者评论与回复 (Alt+W)</span>
              <span class="toggle-desc">仅保留含作者发言的评论楼层，并高亮作者标记</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="onlyAuthorComments" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">评论区 Enter 键确认发送</span>
              <span class="toggle-desc">默认开启；Shift+Enter 保留换行，输入法选词时不误发</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="commentSendEnabled" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">独立调节评论区文字</span>
              <span class="toggle-desc">开启后按下方参数调整主评论与回复字体间距</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="commentEnabled" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>评论字体大小</span>
              <span class="control-val" data-val="commentFontSize"></span>
            </div>
            <input type="range" min="12" max="26" step="1" data-bind="commentFontSize" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>评论行距（行高）</span>
              <span class="control-val" data-val="commentLineHeight"></span>
            </div>
            <input type="range" min="1.2" max="2.6" step="0.05" data-bind="commentLineHeight" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>评论字间距</span>
              <span class="control-val" data-val="commentLetterSpacing"></span>
            </div>
            <input type="range" min="-0.02" max="0.2" step="0.01" data-bind="commentLetterSpacing" />
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>评论条目上下间距</span>
              <span class="control-val" data-val="commentGap"></span>
            </div>
            <input type="range" min="4" max="32" step="2" data-bind="commentGap" />
          </div>
        </div>

        <!-- Tab 3: Fonts & Layout -->
        <div class="tab-pane" data-pane="font">
          <div class="control-row">
            <div class="control-top">
              <span>字体预设选择</span>
            </div>
            <select data-bind="fontFamilyPreset"></select>
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>字体应用范围</span>
            </div>
            <select data-bind="fontApplyScope">
              <option value="all">同时应用到正文与评论区</option>
              <option value="note-only">仅应用到笔记标题与正文</option>
            </select>
          </div>

          <div class="control-row">
            <div class="control-top">
              <span>字体粗细（字重）</span>
              <span class="control-val" data-val="noteFontWeight"></span>
            </div>
            <input type="range" min="400" max="600" step="50" data-bind="noteFontWeight" />
          </div>

          <div class="section-box">
            <div class="section-title">本机字体资源（3 种方式任选）</div>

            <div class="inline-group">
              <button class="btn btn-primary" type="button" data-action="scan-fonts">扫描本机已安装字体</button>
              <label class="btn" style="display:inline-flex;align-items:center;cursor:pointer;">
                导入本地字体文件
                <input type="file" accept=".ttf,.otf,.woff,.woff2" data-action="upload-font" style="display:none;" />
              </label>
            </div>

            <div class="inline-group">
              <input type="text" placeholder="或直接输入本机字体名，如 PingFang SC / LXGW WenKai" data-action="custom-font-input" />
              <button class="btn" type="button" data-action="apply-custom-font">应用</button>
            </div>

            <div class="status-msg" data-role="font-status"></div>

            <div class="hidden" data-role="scanned-font-box">
              <input type="search" placeholder="搜索本机字体名称..." data-action="filter-fonts" style="margin-bottom:6px;" />
              <div class="font-list" data-role="font-list"></div>
            </div>

            <div class="inline-group hidden" data-role="local-file-info">
              <span class="status-msg" data-role="local-file-name" style="flex:1;"></span>
              <button class="btn" type="button" data-action="clear-local-font">清除本地文件</button>
            </div>
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">不改变栏宽（保留小红书原生动态宽度）</span>
              <span class="toggle-desc">开启后仅优化文字排版，不调整弹窗与侧栏尺寸</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="lockPanelWidth" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div data-width-controls style="display:flex;flex-direction:column;gap:12px;">
            <div class="control-row">
              <div class="control-top">
                <span>右侧文字栏宽度</span>
                <span class="control-val" data-val="panelWidth"></span>
              </div>
              <input type="range" min="400" max="820" step="10" data-bind="panelWidth" />
            </div>

            <div class="control-row">
              <div class="control-top">
                <span>笔记弹窗总宽度上限</span>
                <span class="control-val" data-val="modalMaxWidth"></span>
              </div>
              <input type="range" min="940" max="1600" step="20" data-bind="modalMaxWidth" />
            </div>

            <div class="control-row">
              <div class="control-top">
                <span>弹窗高度占比</span>
                <span class="control-val" data-val="modalHeightVh"></span>
              </div>
              <input type="range" min="80" max="96" step="1" data-bind="modalHeightVh" />
            </div>
          </div>
        </div>

        <!-- Tab 4: Share & Send Shortcuts -->
        <div class="tab-pane" data-pane="share">
          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">启用快捷分享给指定好友<span class="beta-badge">Beta</span></span>
              <span class="toggle-desc">按下 Alt+1~4 自动点开分享并选中对应好友头像</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="shareQuickEnabled" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">选中好友后自动点击「发送」</span>
              <span class="toggle-desc">关闭时停在确认弹窗，按 Ctrl + Enter 即可确认发送</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="shareAutoConfirmSend" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="section-box">
            <div class="inline-group" style="justify-content:space-between;flex-wrap:wrap;">
              <span class="section-title">好友快捷键绑定（Alt + 1~4）<span class="beta-badge">Beta</span></span>
              <div class="inline-group">
                <button class="btn" type="button" data-action="probe-share-contacts">开始探测好友</button>
                <button class="btn btn-primary" type="button" data-action="save-share-slots">保存</button>
              </div>
            </div>
            <div data-role="share-slots" style="display:flex;flex-direction:column;gap:6px;"></div>
            <div class="status-msg" data-role="share-scan-status">提示：先点「开始探测好友」，再去点笔记「分享」打开好友面板；探测完成后会自动刷新到这里，再点「保存」即可。</div>
            <div class="contact-chips hidden" data-role="contact-chips"></div>
          </div>

          <div class="section-box">
            <div class="section-title">分享确认弹窗发送快捷键</div>
            <div class="toggle-row">
              <div class="toggle-label">
                <span class="toggle-title">启用发送快捷键</span>
                <span class="toggle-desc">弹出好友分享确认框时可用 Ctrl + Enter 直接发送</span>
              </div>
              <label class="switch">
                <input type="checkbox" data-bind="shareSendEnabled" />
                <span class="slider-toggle"></span>
              </label>
            </div>
            <div class="toggle-row">
              <div class="toggle-label">
                <span class="toggle-title">Ctrl + Enter 键发送</span>
                <span class="toggle-desc">仅作用于好友分享确认框，与评论区 Enter 发送互不冲突</span>
              </div>
              <label class="switch">
                <input type="checkbox" data-bind="shareSendBindCtrlEnter" />
                <span class="slider-toggle"></span>
              </label>
            </div>
            <div class="toggle-row">
              <div class="toggle-label">
                <span class="toggle-title">顶部显示触发提示</span>
              </div>
              <label class="switch">
                <input type="checkbox" data-bind="shareShowToast" />
                <span class="slider-toggle"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- Tab 5: Advanced Settings -->
        <div class="tab-pane" data-pane="advanced">
          <div class="section-box">
            <div class="section-title">护眼阅读底色（仅作用于右侧阅读栏）</div>
            <div class="theme-grid" data-role="theme-grid"></div>
          </div>

          <div class="toggle-row">
            <div class="toggle-label">
              <span class="toggle-title">中英文 / 数字自动加微空格</span>
              <span class="toggle-desc">盘古之白效果，消除如“第14个tips”之间的视觉粘连</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-bind="cjkAsciiSpacing" />
              <span class="slider-toggle"></span>
            </label>
          </div>

          <div class="control-row" data-adapt-detail>
            <div class="control-top">
              <span>长文自适应字数阈值</span>
              <span class="control-val" data-val="autoAdaptThreshold"></span>
            </div>
            <input type="range" min="40" max="400" step="20" data-bind="autoAdaptThreshold" />
          </div>

          <div class="section-box">
            <div class="section-title">视频声音默认策略（也可直接点右下角喇叭或 Alt+M）</div>
            <div class="inline-group">
              <select data-bind="videoSoundMode" style="flex:1;">
                <option value="native">跟随小红书原版默认</option>
                <option value="unmuted">打开视频时自动有声</option>
                <option value="muted">打开视频时自动静音</option>
              </select>
              <button class="btn" type="button" data-action="toggle-video-sound-panel">一键切换</button>
            </div>
          </div>

          <div class="section-box">
            <div class="section-title">快捷键提示</div>
            <div class="status-msg">
              • <strong>Alt + R</strong>：一键开启 / 暂停全部排版优化<br />
              • <strong>Alt + P</strong>：一键开启 / 关闭「纯享文字模式」<br />
              • <strong>Alt + W</strong>：一键开启 / 关闭「只看作者评论」(Writer)<br />
              • <strong>Alt + M</strong>：一键打开 / 关闭视频声音 (Mute)<br />
              • <strong>Alt + 1~4</strong>：一键分享给对应绑定好友<br />
              • <strong>Ctrl + Enter</strong>：分享确认框发送给好友<br />
              • <strong>Enter</strong>：评论区确认发送（Shift+Enter 换行）
            </div>
          </div>

          <div class="section-box">
            <div class="inline-group" style="justify-content:space-between;">
              <span class="section-title">快捷键占用检测</span>
              <button class="btn" type="button" data-action="toggle-shortcut-probe">开始检测</button>
            </div>
            <div class="status-msg" data-role="shortcut-probe-status">浏览器无法静默枚举系统热键（如 NVIDIA / 截图工具）。点击「开始检测」后逐个按下快捷键，检测期间会临时拦截动作不误触发。</div>
            <div class="shortcut-check-grid" data-role="shortcut-check-grid"></div>
          </div>
        </div>
      </div>

      <div class="footer">
        <span>设置自动保存 · 切换笔记即生效</span>
        <span>Alt+R / P / W / M</span>
      </div>
    </div>
  `;

  shadow.appendChild(root);

  const fabDock = shadow.querySelector('.fab-dock');
  const fab = shadow.querySelector('.fab');
  const soundFab = shadow.querySelector('.sound-fab');
  const soundIconEl = shadow.querySelector('[data-role="sound-icon"]');
  const soundLabelEl = shadow.querySelector('[data-role="sound-label"]');
  const panel = shadow.querySelector('.panel');
  const fontSelect = shadow.querySelector('select[data-bind="fontFamilyPreset"]');
  const customFontInput = shadow.querySelector('[data-action="custom-font-input"]');
  const fontStatusEl = shadow.querySelector('[data-role="font-status"]');
  const scannedFontBox = shadow.querySelector('[data-role="scanned-font-box"]');
  const fontListEl = shadow.querySelector('[data-role="font-list"]');
  const filterFontsInput = shadow.querySelector('[data-action="filter-fonts"]');
  const localFileInfoEl = shadow.querySelector('[data-role="local-file-info"]');
  const localFileNameEl = shadow.querySelector('[data-role="local-file-name"]');
  const themeGridEl = shadow.querySelector('[data-role="theme-grid"]');
  const savedSlotsEl = shadow.querySelector('[data-role="saved-slots"]');
  const savedFeedbackEl = shadow.querySelector('[data-role="saved-feedback"]');
  const renameRowEl = shadow.querySelector('[data-role="rename-row"]');
  const renameInputEl = shadow.querySelector('[data-role="rename-input"]');
  const shareSlotsEl = shadow.querySelector('[data-role="share-slots"]');
  const shareScanStatusEl = shadow.querySelector('[data-role="share-scan-status"]');
  const probeShareBtn = shadow.querySelector('[data-action="probe-share-contacts"]');
  const saveShareSlotsBtn = shadow.querySelector('[data-action="save-share-slots"]');
  const contactChipsEl = shadow.querySelector('[data-role="contact-chips"]');
  const toggleShortcutProbeBtn = shadow.querySelector('[data-action="toggle-shortcut-probe"]');
  const shortcutProbeStatusEl = shadow.querySelector('[data-role="shortcut-probe-status"]');
  const shortcutCheckGridEl = shadow.querySelector('[data-role="shortcut-check-grid"]');

  let scannedFonts = [];
  let scannedShareContacts = [];
  let activeShareSlotIdx = 0;
  let shareProbeActive = false;
  let shortcutProbeActive = false;
  let shortcutProbeResults = {};
  let renamingSlotIdx = -1;
  let savedFeedbackTimer = null;
  let isOpen = false;
  let suppressPanelClick = false;

  function flashSavedFeedback(msg, durationMs = 2600) {
    savedFeedbackEl.textContent = msg;
    savedFeedbackEl.classList.toggle('hidden', !msg);
    if (savedFeedbackTimer) clearTimeout(savedFeedbackTimer);
    if (!msg) return;
    savedFeedbackTimer = setTimeout(() => {
      savedFeedbackEl.textContent = '';
      savedFeedbackEl.classList.add('hidden');
    }, durationMs);
  }

  function renderShortcutCheckGrid() {
    if (!shortcutCheckGridEl) return;
    shortcutCheckGridEl.innerHTML = '';
    SHORTCUT_CHECK_ITEMS.forEach((item) => {
      const res = shortcutProbeResults[item.id];
      const cell = document.createElement('div');
      let cls = 'shortcut-check-item';
      let badgeText = '待测';
      if (res?.status === 'ok') {
        cls += ' is-ok';
        badgeText = `✅ ${res.label}`;
      } else if (res?.status === 'warn') {
        cls += ' is-warn';
        badgeText = `⚠ ${res.label}`;
      } else if (res?.status === 'blocked') {
        cls += ' is-blocked';
        badgeText = `⛔ ${res.label}`;
      }
      cell.className = cls;
      cell.title = item.desc;
      cell.innerHTML = `<span class="hotkey-pill" style="padding:1px 4px;font-size:10.5px;">${item.label}</span><span class="shortcut-state-badge">${badgeText}</span>`;
      shortcutCheckGridEl.appendChild(cell);
    });
  }

  function setShortcutProbeState(state) {
    shortcutProbeActive = Boolean(state?.active);
    if (state?.results && typeof state.results === 'object') {
      shortcutProbeResults = state.results;
    }
    if (toggleShortcutProbeBtn) {
      toggleShortcutProbeBtn.textContent = shortcutProbeActive
        ? `停止检测 (${state.remainingSec ?? 0}s)`
        : '开始检测';
      toggleShortcutProbeBtn.classList.toggle('btn-primary', shortcutProbeActive);
    }
    if (shortcutProbeStatusEl) {
      const internalConflicts = detectInternalShortcutConflicts(getConfig());
      const prefix = internalConflicts.length > 0 ? `内部冲突：${internalConflicts.join(' ')} ` : '';
      if (state?.lastEventText) {
        shortcutProbeStatusEl.textContent = `${prefix}${state.lastEventText}`;
      } else if (prefix) {
        shortcutProbeStatusEl.textContent = prefix;
      }
      shortcutProbeStatusEl.classList.toggle('is-probing', shortcutProbeActive);
      shortcutProbeStatusEl.classList.toggle('is-error', internalConflicts.length > 0 && !shortcutProbeActive);
    }
    renderShortcutCheckGrid();
  }

  function renderSavedProfiles() {
    const cfg = getConfig();
    const list = cfg.savedProfiles || [];
    savedSlotsEl.innerHTML = '';

    for (let i = 0; i < MAX_SAVED_PROFILES; i++) {
      const profile = list[i];
      if (!profile) {
        const emptyBtn = document.createElement('button');
        emptyBtn.type = 'button';
        emptyBtn.className = 'slot-empty';
        emptyBtn.textContent = `+ 保存方案 ${i + 1}`;
        emptyBtn.title = '保存当前字体与排版参数到此槽位';
        emptyBtn.addEventListener('click', () => {
          const nextList = list.slice();
          while (nextList.length < i) {
            nextList.push({
              id: `slot_${nextList.length + 1}`,
              name: `方案 ${nextList.length + 1}`,
              savedAt: Date.now(),
              data: extractProfileSnapshot(cfg),
            });
          }
          nextList[i] = {
            id: `slot_${i + 1}`,
            name: `我的方案 ${i + 1}`,
            savedAt: Date.now(),
            data: extractProfileSnapshot(cfg),
          };
          updateConfig({ savedProfiles: nextList.slice(0, MAX_SAVED_PROFILES) });
          flashSavedFeedback(`已保存到槽位 ${i + 1}`);
          onUserAction?.('profile-saved');
          syncUI();
        });
        savedSlotsEl.appendChild(emptyBtn);
        continue;
      }

      const card = document.createElement('div');
      card.className = 'slot-card';

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'slot-apply';
      applyBtn.textContent = profile.name;
      applyBtn.title = `点击一键应用「${profile.name}」`;
      applyBtn.addEventListener('click', () => {
        updateConfig({ ...profile.data, enabled: true });
        flashSavedFeedback(`已应用「${profile.name}」`);
        syncUI();
      });

      const actions = document.createElement('div');
      actions.className = 'slot-actions';

      const overwriteBtn = document.createElement('button');
      overwriteBtn.type = 'button';
      overwriteBtn.className = 'slot-mini-btn';
      overwriteBtn.textContent = '覆盖';
      overwriteBtn.title = '用当前参数覆盖此方案';
      overwriteBtn.addEventListener('click', () => {
        const nextList = list.slice();
        nextList[i] = {
          ...profile,
          savedAt: Date.now(),
          data: extractProfileSnapshot(getConfig()),
        };
        updateConfig({ savedProfiles: nextList });
        flashSavedFeedback(`已更新「${profile.name}」`);
        syncUI();
      });

      const renameBtn = document.createElement('button');
      renameBtn.type = 'button';
      renameBtn.className = 'slot-mini-btn';
      renameBtn.textContent = '改名';
      renameBtn.addEventListener('click', () => {
        renamingSlotIdx = i;
        renameInputEl.value = profile.name;
        renameRowEl.classList.remove('hidden');
        renameInputEl.focus();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'slot-mini-btn';
      delBtn.textContent = '删';
      delBtn.title = '删除此保存方案';
      delBtn.addEventListener('click', () => {
        const nextList = list.filter((_, idx) => idx !== i);
        if (renamingSlotIdx === i) {
          renamingSlotIdx = -1;
          renameRowEl.classList.add('hidden');
        }
        updateConfig({ savedProfiles: nextList });
        flashSavedFeedback('已删除方案');
        syncUI();
      });

      actions.appendChild(overwriteBtn);
      actions.appendChild(renameBtn);
      actions.appendChild(delBtn);
      card.appendChild(applyBtn);
      card.appendChild(actions);
      savedSlotsEl.appendChild(card);
    }
  }

  function setShareScanStatus(text, tone = 'normal') {
    shareScanStatusEl.classList.remove('is-error', 'is-probing', 'is-success');
    if (tone === 'error') shareScanStatusEl.classList.add('is-error');
    if (tone === 'probing') shareScanStatusEl.classList.add('is-probing');
    if (tone === 'success') shareScanStatusEl.classList.add('is-success');
    shareScanStatusEl.textContent = text;
  }

  function setShareProbeState(state) {
    shareProbeActive = Boolean(state?.active);
    if (probeShareBtn) {
      probeShareBtn.textContent = shareProbeActive
        ? `停止探测 (${state.remainingSec ?? 0}s)`
        : '开始探测好友';
      probeShareBtn.classList.toggle('btn-primary', shareProbeActive);
    }
    if (state?.message) {
      const tone =
        state.status === 'probing'
          ? 'probing'
          : state.status === 'success'
            ? 'success'
            : state.status === 'timeout'
              ? 'error'
              : 'normal';
      setShareScanStatus(state.message, tone);
    }
  }

  function readShareSlotsFromDom() {
    const cfg = getConfig();
    const baseSlots = cfg.shareQuickSlots || [];
    const rows = shareSlotsEl.querySelectorAll('.share-slot-row');
    if (rows.length === 0) return baseSlots;
    return baseSlots.map((slot, idx) => {
      const row = rows[idx];
      if (!row) return slot;
      const chk = row.querySelector('input[type="checkbox"]');
      const modeSel = row.querySelector('select');
      const targetInput = row.querySelector('input[type="text"]');
      return {
        ...slot,
        enabled: chk ? Boolean(chk.checked) : slot.enabled,
        matchMode: modeSel ? modeSel.value : slot.matchMode,
        targetValue: targetInput ? targetInput.value.trim() : slot.targetValue,
      };
    });
  }

  function renderShareSlots() {
    const cfg = getConfig();
    const slots = cfg.shareQuickSlots || [];
    shareSlotsEl.innerHTML = '';

    slots.forEach((slot, idx) => {
      const row = document.createElement('div');
      row.className = `share-slot-row${idx === activeShareSlotIdx ? ' is-active' : ''}`;
      row.addEventListener('click', () => {
        if (activeShareSlotIdx !== idx) {
          activeShareSlotIdx = idx;
          shareSlotsEl.querySelectorAll('.share-slot-row').forEach((r, rIdx) => {
            r.classList.toggle('is-active', rIdx === activeShareSlotIdx);
          });
        }
      });

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = Boolean(slot.enabled);
      chk.title = `启用 ${slot.hotkey}`;
      chk.addEventListener('change', () => {
        const next = readShareSlotsFromDom();
        updateConfig({ shareQuickSlots: next });
      });

      const pill = document.createElement('span');
      pill.className = 'hotkey-pill';
      pill.textContent = slot.hotkey;

      const modeSel = document.createElement('select');
      modeSel.style.width = '88px';
      modeSel.style.padding = '5px 4px';
      modeSel.innerHTML = `
        <option value="name">好友昵称</option>
        <option value="index">第几位</option>
      `;
      modeSel.value = slot.matchMode;
      modeSel.addEventListener('change', () => {
        const next = readShareSlotsFromDom();
        const nextVal =
          modeSel.value === 'index' && !/^\d+$/.test(next[idx].targetValue)
            ? String(idx + 1)
            : next[idx].targetValue;
        next[idx] = { ...next[idx], matchMode: modeSel.value, targetValue: nextVal };
        updateConfig({ shareQuickSlots: next });
        syncUI();
      });

      const targetInput = document.createElement('input');
      targetInput.type = 'text';
      targetInput.style.flex = '1';
      targetInput.style.padding = '5px 8px';
      targetInput.placeholder = slot.matchMode === 'index' ? '序号(如 1)' : '好友昵称(如 保保存)';
      targetInput.value = slot.targetValue || '';
      targetInput.addEventListener('focus', () => {
        activeShareSlotIdx = idx;
        shareSlotsEl.querySelectorAll('.share-slot-row').forEach((r, rIdx) => {
          r.classList.toggle('is-active', rIdx === activeShareSlotIdx);
        });
      });
      targetInput.addEventListener('change', () => {
        const next = readShareSlotsFromDom();
        next[idx] = { ...next[idx], targetValue: targetInput.value.trim(), enabled: true };
        updateConfig({ shareQuickSlots: next });
      });

      row.appendChild(chk);
      row.appendChild(pill);
      row.appendChild(modeSel);
      row.appendChild(targetInput);
      shareSlotsEl.appendChild(row);
    });
  }

  function renderShareContactChips() {
    if (scannedShareContacts.length === 0) {
      contactChipsEl.classList.add('hidden');
      contactChipsEl.innerHTML = '';
      return;
    }
    contactChipsEl.classList.remove('hidden');
    contactChipsEl.innerHTML = '';
    scannedShareContacts.forEach((name) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'contact-chip';
      chip.textContent = name;
      chip.title = `点击填入当前选中的 Alt+${activeShareSlotIdx + 1} 槽位`;
      chip.addEventListener('click', () => {
        const next = readShareSlotsFromDom();
        const slot = next[activeShareSlotIdx] || next[0];
        if (!slot) return;
        next[activeShareSlotIdx] = {
          ...slot,
          enabled: true,
          matchMode: 'name',
          targetValue: name,
        };
        updateConfig({ shareQuickSlots: next });
        setShareScanStatus(
          `已填入「${name}」到 Alt+${activeShareSlotIdx + 1}，请点击「保存」存住绑定`,
          'normal'
        );
        syncUI();
      });
      contactChipsEl.appendChild(chip);
    });
  }

  // Populate reading theme cards
  READING_THEMES.forEach((theme) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'theme-card';
    card.setAttribute('data-theme-id', theme.id);
    card.innerHTML = `<span class="theme-swatch" style="background:${theme.swatch};"></span><span>${theme.label}</span>`;
    card.addEventListener('click', () => {
      updateConfig({ readingTheme: theme.id });
      syncUI();
    });
    themeGridEl.appendChild(card);
  });

  // Populate font preset dropdown
  FONT_PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.label;
    fontSelect.appendChild(opt);
  });

  function formatDisplayValue(key, val) {
    if (key.endsWith('Size') || key.endsWith('Gap') || key === 'panelWidth' || key === 'modalMaxWidth') {
      return `${val} px`;
    }
    if (key === 'modalHeightVh') return `${val} vh`;
    if (key === 'noteFontWeight') {
      const weightNames = { 400: '400 标准', 450: '450 微粗', 500: '500 中等', 550: '550 偏粗', 600: '600 半粗' };
      return weightNames[val] || `${val}`;
    }
    if (key === 'autoAdaptThreshold') return `≥ ${val} 字`;
    if (key.endsWith('LetterSpacing')) return `${Number(val).toFixed(2)} em`;
    if (key.endsWith('LineHeight')) return `${Number(val).toFixed(2)}`;
    if (key === 'smartBreakSentences') return `${val} 句/段`;
    return String(val);
  }

  function renderScannedFonts(filterText = '') {
    const cfg = getConfig();
    const q = filterText.trim().toLowerCase();
    const filtered = q
      ? scannedFonts.filter((f) => f.family.toLowerCase().includes(q))
      : scannedFonts.slice(0, 120);

    fontListEl.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'font-item';
      empty.textContent = '没有匹配的字体';
      fontListEl.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const row = document.createElement('div');
      const isSelected =
        cfg.fontFamilyPreset === 'custom' && cfg.customFontFamily === item.family;
      row.className = `font-item${isSelected ? ' is-selected' : ''}`;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = item.family;

      const sampleSpan = document.createElement('span');
      sampleSpan.className = 'font-sample';
      sampleSpan.style.fontFamily = `"${item.family}", sans-serif`;
      sampleSpan.textContent = item.isCjk ? '小红书 Aa' : 'ABC 123';

      row.appendChild(nameSpan);
      row.appendChild(sampleSpan);
      row.addEventListener('click', () => {
        updateConfig({
          fontFamilyPreset: 'custom',
          customFontFamily: item.family,
        });
        syncUI();
      });
      frag.appendChild(row);
    });
    fontListEl.appendChild(frag);
  }

  function syncVideoButton() {
    const cfg = getConfig();
    const muted = getEffectiveVideoMuted(cfg, document);
    soundFab.classList.toggle('is-muted', muted);
    soundIconEl.textContent = muted ? '🔇' : '🔊';
    if (cfg.videoSoundMode === 'native') {
      soundLabelEl.textContent = muted ? '已静音' : '视频声音';
    } else {
      soundLabelEl.textContent = muted ? '视频已静音' : '视频有声';
    }
  }

  function syncUI() {
    const cfg = getConfig();

    fab.classList.toggle('is-paused', !cfg.enabled);
    fabDock.classList.toggle('is-hidden', !cfg.showFab);
    fabDock.style.bottom = `${cfg.fabBottom}px`;
    fabDock.style.right = `${cfg.fabRight}px`;
    syncVideoButton();

    // Bind checkboxes, ranges, selects
    shadow.querySelectorAll('[data-bind]').forEach((el) => {
      const key = el.getAttribute('data-bind');
      if (el.type === 'checkbox') {
        el.checked = Boolean(cfg[key]);
      } else {
        el.value = String(cfg[key]);
      }
    });

    // Value readouts
    shadow.querySelectorAll('[data-val]').forEach((el) => {
      const key = el.getAttribute('data-val');
      el.textContent = formatDisplayValue(key, cfg[key]);
    });

    // Tabs
    shadow.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-tab') === cfg.activeTab);
    });
    shadow.querySelectorAll('.tab-pane').forEach((pane) => {
      pane.classList.toggle('is-active', pane.getAttribute('data-pane') === cfg.activeTab);
    });

    // Conditional controls
    const smartDetail = shadow.querySelector('[data-smart-break-detail]');
    if (smartDetail) {
      smartDetail.style.opacity = cfg.smartBreakEnabled ? '1' : '0.45';
    }
    const adaptDetail = shadow.querySelector('[data-adapt-detail]');
    if (adaptDetail) {
      adaptDetail.style.opacity = cfg.autoAdaptByLength ? '1' : '0.45';
    }
    const widthControls = shadow.querySelector('[data-width-controls]');
    if (widthControls) {
      widthControls.style.opacity = cfg.lockPanelWidth ? '0.45' : '1';
      widthControls.style.pointerEvents = cfg.lockPanelWidth ? 'none' : '';
    }

    shadow.querySelectorAll('.theme-card').forEach((card) => {
      card.classList.toggle('is-selected', card.getAttribute('data-theme-id') === cfg.readingTheme);
    });

    customFontInput.value = cfg.customFontFamily || '';

    if (cfg.localFontFileName) {
      localFileInfoEl.classList.remove('hidden');
      localFileNameEl.textContent = `当前本地字体文件：${cfg.localFontFileName}`;
    } else {
      localFileInfoEl.classList.add('hidden');
    }

    if (scannedFonts.length > 0) {
      renderScannedFonts(filterFontsInput.value);
    }

    if (Array.isArray(cfg.detectedShareContacts) && cfg.detectedShareContacts.length > 0) {
      scannedShareContacts = cfg.detectedShareContacts.slice();
    }

    renderSavedProfiles();
    renderShareSlots();
    renderShareContactChips();
    renderShortcutCheckGrid();
  }

  function setOpen(nextOpen) {
    isOpen = Boolean(nextOpen);
    panel.classList.toggle('is-open', isOpen);
    if (isOpen) {
      syncUI();
      onUserAction?.('panel-opened');
    }
  }

  // Event bindings
  soundFab.addEventListener('click', () => {
    onToggleVideoSound?.();
    syncVideoButton();
    onUserAction?.('video-sound-toggled');
  });

  shadow.querySelector('[data-action="toggle-video-sound-panel"]').addEventListener('click', () => {
    onToggleVideoSound?.();
    syncUI();
    onUserAction?.('video-sound-toggled');
  });

  shadow.querySelector('[data-action="restart-tour"]').addEventListener('click', () => {
    onRestartTour?.();
  });

  fab.addEventListener('click', () => {
    if (suppressPanelClick) {
      suppressPanelClick = false;
      return;
    }
    setOpen(!isOpen);
  });

  shadow.querySelector('[data-action="close"]').addEventListener('click', () => setOpen(false));

  shadow.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      updateConfig({ activeTab: tab });
      onUserAction?.(`tab-${tab}`);
      syncUI();
    });
  });

  shadow.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const presetKey = btn.getAttribute('data-preset');
      const preset = STYLE_PRESETS[presetKey];
      if (preset) {
        updateConfig(preset.patch);
        onUserAction?.('preset-applied');
        syncUI();
      }
    });
  });

  shadow.querySelector('[data-action="reset"]').addEventListener('click', () => {
    resetConfig();
    syncUI();
  });

  shadow.querySelector('[data-action="export-config"]').addEventListener('click', () => {
    const payload = buildConfigExportPayload(getConfig());
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateTag = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `xhs-typography-config-${dateTag}.json`;
    (document.body || document.documentElement).appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    flashSavedFeedback('已导出排版配置 JSON');
  });

  shadow.querySelector('[data-action="import-config"]').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = parseConfigImportPayload(text, getConfig());
      if (!res.ok) {
        flashSavedFeedback(`导入失败：${res.error}`, 5000);
        return;
      }
      updateConfig({ ...res.patch, enabled: true });
      syncUI();
      if (res.missingLocalFonts.length > 0) {
        flashSavedFeedback(
          `已导入（提示：未检测到本地字体 ${res.missingLocalFonts.join('、')}，将回退默认）`,
          6000
        );
      } else {
        flashSavedFeedback(
          res.hasSavedProfiles
            ? `已导入配置及 ${res.profileCount} 个方案`
            : '已导入当前排版配置',
          3600
        );
      }
    } catch (err) {
      flashSavedFeedback(`导入失败：${err?.message || '读取文件出错'}`, 5000);
    }
  });

  toggleShortcutProbeBtn?.addEventListener('click', () => {
    if (shortcutProbeActive) {
      onStopShortcutProbe?.();
    } else {
      toggleShortcutProbeBtn.blur();
      onStartShortcutProbe?.();
    }
  });

  shadow.querySelector('[data-action="confirm-rename"]').addEventListener('click', () => {
    if (renamingSlotIdx < 0) return;
    const cfg = getConfig();
    const list = (cfg.savedProfiles || []).slice();
    if (list[renamingSlotIdx]) {
      const nextName = renameInputEl.value.trim() || list[renamingSlotIdx].name;
      list[renamingSlotIdx] = { ...list[renamingSlotIdx], name: nextName };
      updateConfig({ savedProfiles: list });
      flashSavedFeedback(`已重命名为「${nextName}」`);
    }
    renamingSlotIdx = -1;
    renameRowEl.classList.add('hidden');
    syncUI();
  });

  shadow.querySelector('[data-action="cancel-rename"]').addEventListener('click', () => {
    renamingSlotIdx = -1;
    renameRowEl.classList.add('hidden');
  });

  renameInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      shadow.querySelector('[data-action="confirm-rename"]').click();
    } else if (e.key === 'Escape') {
      shadow.querySelector('[data-action="cancel-rename"]').click();
    }
  });

  probeShareBtn.addEventListener('click', () => {
    if (shareProbeActive) {
      onCancelShareProbe?.();
      return;
    }
    if (typeof onStartShareProbe === 'function') {
      onStartShareProbe();
      return;
    }
    const names = typeof onScanShareContacts === 'function' ? onScanShareContacts() : [];
    if (!names || names.length === 0) {
      setShareScanStatus('当前未检测到打开的「分享至」弹窗，请重试。', 'error');
      scannedShareContacts = [];
      renderShareContactChips();
      return;
    }
    updateConfig({ detectedShareContacts: names });
    setShareScanStatus(`已识别 ${names.length} 位好友：点选槽位并点击「保存」即可。`, 'success');
    scannedShareContacts = names;
    renderShareContactChips();
  });

  saveShareSlotsBtn.addEventListener('click', () => {
    const next = readShareSlotsFromDom();
    const cfg = getConfig();
    updateConfig({ shareQuickSlots: next });
    flashSavedFeedback('已保存好友快捷键绑定');
    setShareScanStatus(
      cfg.shareQuickEnabled
        ? '✅ 已保存好友快捷键绑定，按 Alt+1~4 即可使用。'
        : '✅ 已保存绑定（如需使用请开启上方「启用快捷分享」总开关）。',
      'success'
    );
    syncUI();
  });

  shadow.querySelectorAll('[data-bind]').forEach((el) => {
    const key = el.getAttribute('data-bind');
    const eventName = el.type === 'range' ? 'input' : 'change';
    el.addEventListener(eventName, () => {
      const val = el.type === 'checkbox' ? el.checked : el.value;
      const next = sanitizeConfig({ ...getConfig(), [key]: val });
      updateConfig({ [key]: next[key] });
      if (
        key === 'noteFontSize' ||
        key === 'noteTitleSize' ||
        key === 'noteLineHeight' ||
        key === 'noteLetterSpacing' ||
        key === 'noteParaGap'
      ) {
        onUserAction?.('note-typography-changed');
      } else if (key === 'pureTextMode') {
        onUserAction?.('pure-text-toggled');
      } else if (key === 'onlyAuthorComments') {
        onUserAction?.('author-filter-toggled');
      }
      syncUI();
    });
  });

  shadow.querySelector('[data-action="apply-custom-font"]').addEventListener('click', () => {
    const val = customFontInput.value.trim();
    updateConfig({
      fontFamilyPreset: val ? 'custom' : 'inherit',
      customFontFamily: val,
    });
    fontStatusEl.classList.remove('is-error');
    fontStatusEl.textContent = val ? `已应用自定义字体：${val}` : '已恢复网页默认字体';
    syncUI();
  });

  customFontInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      shadow.querySelector('[data-action="apply-custom-font"]').click();
    }
  });

  shadow.querySelector('[data-action="scan-fonts"]').addEventListener('click', async () => {
    fontStatusEl.classList.remove('is-error');
    fontStatusEl.textContent = isLocalFontApiSupported()
      ? '正在请求本机字体权限，请在浏览器弹窗中点击“允许”...'
      : '正在检查浏览器本机字体接口...';

    const res = await scanInstalledLocalFonts();
    if (!res.ok) {
      fontStatusEl.classList.add('is-error');
      fontStatusEl.textContent = res.message;
      return;
    }

    scannedFonts = res.fonts;
    scannedFontBox.classList.remove('hidden');
    fontStatusEl.classList.remove('is-error');
    fontStatusEl.textContent = `已扫描到 ${scannedFonts.length} 个本机字体（已优先置顶中文字体），点击下方任意字体即可实时预览。`;
    renderScannedFonts(filterFontsInput.value);
  });

  filterFontsInput.addEventListener('input', () => {
    renderScannedFonts(filterFontsInput.value);
  });

  shadow.querySelector('[data-action="upload-font"]').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;

    try {
      fontStatusEl.classList.remove('is-error');
      fontStatusEl.textContent = `正在导入本地字体 ${file.name}...`;
      const record = await readFontFileAsDataUrl(file);
      await saveLocalFontRecord(record);
      await onLocalFontChanged(record);
      updateConfig({
        fontFamilyPreset: 'local-file',
        localFontFileName: record.name,
      });
      fontStatusEl.textContent = `已导入并应用本地字体文件：${record.name}（刷新后仍自动生效）`;
      syncUI();
    } catch (err) {
      fontStatusEl.classList.add('is-error');
      fontStatusEl.textContent = err?.message || '导入字体失败';
    }
  });

  shadow.querySelector('[data-action="clear-local-font"]').addEventListener('click', async () => {
    await clearLocalFontRecord();
    await onLocalFontChanged(null);
    const cfg = getConfig();
    updateConfig({
      localFontFileName: '',
      fontFamilyPreset: cfg.fontFamilyPreset === 'local-file' ? 'system-sans' : cfg.fontFamilyPreset,
    });
    fontStatusEl.classList.remove('is-error');
    fontStatusEl.textContent = '已清除本地字体文件。';
    syncUI();
  });

  // Draggable FAB
  {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origRight = 24;
    let origBottom = 28;

    fab.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      const cfg = getConfig();
      origRight = cfg.fabRight;
      origBottom = cfg.fabBottom;
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;
      const nextRight = Math.max(12, Math.min(window.innerWidth - 180, origRight - dx));
      const nextBottom = Math.max(12, Math.min(window.innerHeight - 48, origBottom - dy));
      fabDock.style.right = `${nextRight}px`;
      fabDock.style.bottom = `${nextBottom}px`;
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        suppressPanelClick = true;
        updateConfig({
          fabRight: parseInt(fabDock.style.right, 10) || DEFAULT_CONFIG.fabRight,
          fabBottom: parseInt(fabDock.style.bottom, 10) || DEFAULT_CONFIG.fabBottom,
        });
      }
    });
  }

  // Draggable Panel
  {
    const dragHandle = shadow.querySelector('[data-drag-handle="panel"]');
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;

    dragHandle.addEventListener('mousedown', (e) => {
      if (e.target.closest('button, label, input')) return;
      dragging = true;
      const rect = panel.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      startLeft = rect.left;
      startTop = rect.top;
      panel.style.left = `${startLeft}px`;
      panel.style.top = `${startTop}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const nextLeft = Math.max(8, Math.min(window.innerWidth - 160, startLeft + (e.clientX - startX)));
      const nextTop = Math.max(8, Math.min(window.innerHeight - 80, startTop + (e.clientY - startY)));
      panel.style.left = `${nextLeft}px`;
      panel.style.top = `${nextTop}px`;
    });

    window.addEventListener('mouseup', () => {
      dragging = false;
    });
  }

  return {
    host,
    shadow,
    syncUI,
    syncVideoButton,
    setShareProbeState,
    setShortcutProbeState,
    openPanel(tabName) {
      if (tabName) {
        updateConfig({ activeTab: tabName });
      }
      setOpen(true);
    },
    closePanel() {
      setOpen(false);
    },
    togglePanel() {
      setOpen(!isOpen);
    },
  };
}
