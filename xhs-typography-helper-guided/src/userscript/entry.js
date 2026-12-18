/**
 * Tampermonkey / Violentmonkey userscript entry.
 */

import { STORAGE_KEY } from '../shared/config.js';
import { startTypographyRuntime } from '../shared/runtime.js';

function loadFromUserscript() {
  try {
    if (typeof GM_getValue === 'function') {
      const val = GM_getValue(STORAGE_KEY, null);
      if (val && typeof val === 'object') return val;
      if (typeof val === 'string') return JSON.parse(val);
    }
  } catch {
    // fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveFromUserscript(cfg) {
  try {
    if (typeof GM_setValue === 'function') {
      GM_setValue(STORAGE_KEY, cfg);
    }
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

startTypographyRuntime({
  loadConfig: async () => loadFromUserscript(),
  saveConfig: (cfg) => saveFromUserscript(cfg),
}).then((controller) => {
  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('打开/收起排版设置面板', () => controller.togglePanel());
    GM_registerMenuCommand('开始 / 重播新手引导', () => controller.restartTour());
    GM_registerMenuCommand('一键开启/关闭排版优化 (Alt+R)', () => {
      const cur = controller.getConfig();
      controller.updateConfig({ enabled: !cur.enabled });
    });
    GM_registerMenuCommand('恢复默认排版设置', () => controller.resetConfig());
  }
});
