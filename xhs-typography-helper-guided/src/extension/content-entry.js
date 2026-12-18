/**
 * Chrome / Edge Manifest V3 content script entry.
 */

import { STORAGE_KEY } from '../shared/config.js';
import { saveLocalFontRecord, clearLocalFontRecord } from '../shared/localFonts.js';
import { startTypographyRuntime } from '../shared/runtime.js';
import { collectShareContactNames } from '../shared/shareShortcuts.js';

let externalNotify = null;

function loadFromExtensionStorage() {
  return new Promise((resolve) => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        chrome.storage.local.get([STORAGE_KEY], (res) => {
          resolve(res?.[STORAGE_KEY] || null);
        });
        return;
      }
    } catch {
      // fallback
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      resolve(raw ? JSON.parse(raw) : null);
    } catch {
      resolve(null);
    }
  });
}

function saveToExtensionStorage(cfg) {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ [STORAGE_KEY]: cfg });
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

if (typeof chrome !== 'undefined') {
  chrome.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes[STORAGE_KEY]) return;
    if (externalNotify) {
      externalNotify(changes[STORAGE_KEY].newValue, null);
    }
  });

  chrome.runtime?.onMessage?.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'XHS_TYPO_OPEN_PANEL') {
      externalNotify?.(null, { type: 'OPEN_PANEL', tab: msg.tab });
      sendResponse?.({ ok: true });
      return;
    }
    if (msg.type === 'XHS_TYPO_RESTART_TOUR') {
      externalNotify?.(null, { type: 'RESTART_TOUR' });
      sendResponse?.({ ok: true });
      return;
    }
    if (msg.type === 'XHS_TYPO_START_SHARE_PROBE') {
      const names = collectShareContactNames(document);
      externalNotify?.(null, { type: 'START_SHARE_PROBE' });
      sendResponse?.({ ok: true, names, probing: names.length === 0 });
      return;
    }
    if (msg.type === 'XHS_TYPO_SCAN_SHARE_CONTACTS') {
      const names = collectShareContactNames(document);
      sendResponse?.({ ok: true, names });
      return;
    }
    if (msg.type === 'XHS_TYPO_SAVE_LOCAL_FONT' && msg.record) {
      saveLocalFontRecord(msg.record)
        .then(() => {
          externalNotify?.(msg.configPatch || null, { type: 'RELOAD_LOCAL_FONT' });
          sendResponse?.({ ok: true });
        })
        .catch((err) => sendResponse?.({ ok: false, error: err?.message }));
      return true; // keep channel open for async response
    }
    if (msg.type === 'XHS_TYPO_CLEAR_LOCAL_FONT') {
      clearLocalFontRecord().then(() => {
        externalNotify?.(msg.configPatch || null, { type: 'RELOAD_LOCAL_FONT' });
        sendResponse?.({ ok: true });
      });
      return true;
    }
  });
}

startTypographyRuntime({
  loadConfig: loadFromExtensionStorage,
  saveConfig: saveToExtensionStorage,
  onExternalChange: (cb) => {
    externalNotify = cb;
  },
});
