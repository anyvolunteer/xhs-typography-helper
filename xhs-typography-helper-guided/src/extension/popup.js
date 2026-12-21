/**
 * Chrome / Edge MV3 Extension Popup controller.
 * Shares config/presets with content script via build bundling.
 */

import {
  DEFAULT_CONFIG,
  FONT_PRESETS,
  MAX_SAVED_PROFILES,
  READING_THEMES,
  STORAGE_KEY,
  STYLE_PRESETS,
  buildConfigExportPayload,
  extractProfileSnapshot,
  parseConfigImportPayload,
  sanitizeConfig,
} from '../shared/config.js';
import { readFontFileAsDataUrl } from '../shared/localFonts.js';

let currentConfig = sanitizeConfig(DEFAULT_CONFIG);
let activeXhsTabId = null;
let scannedShareContacts = [];
let activeShareSlotIdx = 0;
let renamingSlotIdx = -1;
let savedFeedbackTimer = null;

const tabStatusEl = document.getElementById('tabStatus');
const fontSelectEl = document.getElementById('fontPresetSelect');
const customFontInputEl = document.getElementById('customFontInput');
const fontStatusEl = document.getElementById('fontStatus');
const localFileRowEl = document.getElementById('localFileRow');
const localFileLabelEl = document.getElementById('localFileLabel');
const themeGridEl = document.getElementById('themeGrid');
const savedSlotsEl = document.getElementById('savedSlots');
const savedFeedbackEl = document.getElementById('savedFeedback');
const renameRowEl = document.getElementById('renameRow');
const renameInputEl = document.getElementById('renameInput');
const shareSlotsEl = document.getElementById('shareSlots');
const shareScanStatusEl = document.getElementById('shareScanStatus');
const contactChipsEl = document.getElementById('contactChips');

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

function renderSavedProfiles() {
  const list = currentConfig.savedProfiles || [];
  savedSlotsEl.innerHTML = '';

  for (let i = 0; i < MAX_SAVED_PROFILES; i++) {
    const profile = list[i];
    if (!profile) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-empty';
      btn.textContent = `+ 保存方案 ${i + 1}`;
      btn.addEventListener('click', () => {
        const nextList = list.slice();
        while (nextList.length < i) {
          nextList.push({
            id: `slot_${nextList.length + 1}`,
            name: `方案 ${nextList.length + 1}`,
            savedAt: Date.now(),
            data: extractProfileSnapshot(currentConfig),
          });
        }
        nextList[i] = {
          id: `slot_${i + 1}`,
          name: `我的方案 ${i + 1}`,
          savedAt: Date.now(),
          data: extractProfileSnapshot(currentConfig),
        };
        saveConfig({ savedProfiles: nextList.slice(0, MAX_SAVED_PROFILES) });
        flashSavedFeedback(`已保存到槽位 ${i + 1}`);
      });
      savedSlotsEl.appendChild(btn);
      continue;
    }

    const card = document.createElement('div');
    card.className = 'slot-card';

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'slot-apply';
    applyBtn.textContent = profile.name;
    applyBtn.addEventListener('click', () => {
      saveConfig({ ...profile.data, enabled: true });
      flashSavedFeedback(`已应用「${profile.name}」`);
    });

    const actions = document.createElement('div');
    actions.className = 'slot-actions';

    const overwriteBtn = document.createElement('button');
    overwriteBtn.type = 'button';
    overwriteBtn.className = 'slot-mini-btn';
    overwriteBtn.textContent = '覆盖';
    overwriteBtn.addEventListener('click', () => {
      const nextList = list.slice();
      nextList[i] = { ...profile, savedAt: Date.now(), data: extractProfileSnapshot(currentConfig) };
      saveConfig({ savedProfiles: nextList });
      flashSavedFeedback(`已更新「${profile.name}」`);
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
    delBtn.addEventListener('click', () => {
      const nextList = list.filter((_, idx) => idx !== i);
      if (renamingSlotIdx === i) {
        renamingSlotIdx = -1;
        renameRowEl.classList.add('hidden');
      }
      saveConfig({ savedProfiles: nextList });
      flashSavedFeedback('已删除方案');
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

function readShareSlotsFromDom() {
  const baseSlots = currentConfig.shareQuickSlots || [];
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
  const slots = currentConfig.shareQuickSlots || [];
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
    chk.addEventListener('change', () => {
      const next = readShareSlotsFromDom();
      saveConfig({ shareQuickSlots: next });
    });

    const pill = document.createElement('span');
    pill.className = 'hotkey-pill';
    pill.textContent = slot.hotkey;

    const modeSel = document.createElement('select');
    modeSel.style.width = '84px';
    modeSel.style.padding = '5px 4px';
    modeSel.innerHTML = '<option value="name">好友昵称</option><option value="index">第几位</option>';
    modeSel.value = slot.matchMode;
    modeSel.addEventListener('change', () => {
      const next = readShareSlotsFromDom();
      const nextVal =
        modeSel.value === 'index' && !/^\d+$/.test(next[idx].targetValue)
          ? String(idx + 1)
          : next[idx].targetValue;
      next[idx] = { ...next[idx], matchMode: modeSel.value, targetValue: nextVal };
      saveConfig({ shareQuickSlots: next });
    });

    const targetInput = document.createElement('input');
    targetInput.type = 'text';
    targetInput.style.flex = '1';
    targetInput.style.padding = '5px 8px';
    targetInput.placeholder = slot.matchMode === 'index' ? '序号(如 1)' : '好友昵称';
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
      saveConfig({ shareQuickSlots: next });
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
    chip.addEventListener('click', () => {
      const next = readShareSlotsFromDom();
      const slot = next[activeShareSlotIdx] || next[0];
      if (!slot) return;
      next[activeShareSlotIdx] = { ...slot, enabled: true, matchMode: 'name', targetValue: name };
      saveConfig({ shareQuickSlots: next });
      setShareScanStatus(`已填入「${name}」到 Alt+${activeShareSlotIdx + 1}，请点击「保存」存住绑定`);
    });
    contactChipsEl.appendChild(chip);
  });
}

READING_THEMES.forEach((theme) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'theme-card';
  card.setAttribute('data-theme-id', theme.id);
  card.innerHTML = `<span class="theme-swatch" style="background:${theme.swatch};"></span><span>${theme.label}</span>`;
  card.addEventListener('click', () => saveConfig({ readingTheme: theme.id }));
  themeGridEl.appendChild(card);
});

FONT_PRESETS.forEach((p) => {
  const opt = document.createElement('option');
  opt.value = p.id;
  opt.textContent = p.label;
  fontSelectEl.appendChild(opt);
});

function formatVal(key, val) {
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

function render() {
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const key = el.getAttribute('data-bind');
    if (el.type === 'checkbox') {
      el.checked = Boolean(currentConfig[key]);
    } else {
      el.value = String(currentConfig[key]);
    }
  });

  document.querySelectorAll('[data-val]').forEach((el) => {
    const key = el.getAttribute('data-val');
    el.textContent = formatVal(key, currentConfig[key]);
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-tab') === currentConfig.activeTab);
  });
  document.querySelectorAll('.tab-pane').forEach((pane) => {
    pane.classList.toggle('is-active', pane.getAttribute('data-pane') === currentConfig.activeTab);
  });

  const smartDetail = document.getElementById('smartBreakDetail');
  if (smartDetail) {
    smartDetail.style.opacity = currentConfig.smartBreakEnabled ? '1' : '0.45';
  }
  const adaptDetail = document.getElementById('adaptDetail');
  if (adaptDetail) {
    adaptDetail.style.opacity = currentConfig.autoAdaptByLength ? '1' : '0.45';
  }
  const widthControls = document.getElementById('widthControls');
  if (widthControls) {
    widthControls.style.opacity = currentConfig.lockPanelWidth ? '0.45' : '1';
    widthControls.style.pointerEvents = currentConfig.lockPanelWidth ? 'none' : '';
  }

  document.querySelectorAll('.theme-card').forEach((card) => {
    card.classList.toggle('is-selected', card.getAttribute('data-theme-id') === currentConfig.readingTheme);
  });

  customFontInputEl.value = currentConfig.customFontFamily || '';

  if (currentConfig.localFontFileName) {
    localFileRowEl.classList.remove('hidden');
    localFileLabelEl.textContent = `本地字体文件：${currentConfig.localFontFileName}`;
  } else {
    localFileRowEl.classList.add('hidden');
  }

  if (Array.isArray(currentConfig.detectedShareContacts) && currentConfig.detectedShareContacts.length > 0) {
    scannedShareContacts = currentConfig.detectedShareContacts.slice();
  }

  renderSavedProfiles();
  renderShareSlots();
  renderShareContactChips();
}

function saveConfig(patch) {
  currentConfig = sanitizeConfig({ ...currentConfig, ...patch });
  render();
  chrome.storage.local.set({ [STORAGE_KEY]: currentConfig });
}

function sendToActiveXhsTab(msg) {
  return new Promise((resolve) => {
    if (!activeXhsTabId) {
      resolve({ ok: false, noTab: true });
      return;
    }
    chrome.tabs.sendMessage(activeXhsTabId, msg, (resp) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message });
      } else {
        resolve(resp || { ok: true });
      }
    });
  });
}

async function init() {
  const stored = await chrome.storage.local.get([STORAGE_KEY]);
  if (stored?.[STORAGE_KEY]) {
    currentConfig = sanitizeConfig(stored[STORAGE_KEY]);
  }
  render();

  chrome.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes[STORAGE_KEY]?.newValue) return;
    currentConfig = sanitizeConfig(changes[STORAGE_KEY].newValue);
    render();
  });

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (tab && tab.url && tab.url.startsWith('https://www.xiaohongshu.com/')) {
      activeXhsTabId = tab.id;
      tabStatusEl.textContent = '已连接到当前小红书页面（实时生效）';
      tabStatusEl.classList.add('is-xhs');
    } else {
      tabStatusEl.textContent = '当前非小红书页（设置仍可保存，打开小红书即生效）';
      tabStatusEl.classList.remove('is-xhs');
    }
  });
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    saveConfig({ activeTab: btn.getAttribute('data-tab') });
  });
});

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = STYLE_PRESETS[btn.getAttribute('data-preset')];
    if (preset) saveConfig(preset.patch);
  });
});

document.getElementById('resetBtn').addEventListener('click', () => {
  currentConfig = sanitizeConfig(DEFAULT_CONFIG);
  render();
  chrome.storage.local.set({ [STORAGE_KEY]: currentConfig });
});

document.getElementById('exportConfigBtn').addEventListener('click', () => {
  const payload = buildConfigExportPayload(currentConfig);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateTag = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `xhs-typography-config-${dateTag}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  flashSavedFeedback('已导出排版配置 JSON');
});

document.getElementById('importConfigInput').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const res = parseConfigImportPayload(text, currentConfig);
    if (!res.ok) {
      flashSavedFeedback(`导入失败：${res.error}`, 5000);
      return;
    }
    saveConfig({ ...res.patch, enabled: true });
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

document.getElementById('openShortcutCheckBtn')?.addEventListener('click', async () => {
  saveConfig({ activeTab: 'advanced' });
  const res = await sendToActiveXhsTab({ type: 'XHS_TYPO_OPEN_PANEL', tab: 'advanced' });
  if (res.noTab) {
    chrome.tabs.create({ url: 'https://www.xiaohongshu.com/explore' });
  } else {
    window.close();
  }
});

document.getElementById('confirmRenameBtn').addEventListener('click', () => {
  if (renamingSlotIdx < 0) return;
  const list = (currentConfig.savedProfiles || []).slice();
  if (list[renamingSlotIdx]) {
    const nextName = renameInputEl.value.trim() || list[renamingSlotIdx].name;
    list[renamingSlotIdx] = { ...list[renamingSlotIdx], name: nextName };
    saveConfig({ savedProfiles: list });
    flashSavedFeedback(`已重命名为「${nextName}」`);
  }
  renamingSlotIdx = -1;
  renameRowEl.classList.add('hidden');
});

document.getElementById('cancelRenameBtn').addEventListener('click', () => {
  renamingSlotIdx = -1;
  renameRowEl.classList.add('hidden');
});

document.getElementById('scanShareBtn').addEventListener('click', async () => {
  const res = await sendToActiveXhsTab({ type: 'XHS_TYPO_START_SHARE_PROBE' });
  if (res.noTab || !res.ok) {
    setShareScanStatus('请先切换到已打开小红书笔记的标签页再点击探测。', 'error');
    return;
  }
  const names = res.names || [];
  if (names.length > 0) {
    saveConfig({ detectedShareContacts: names });
    setShareScanStatus(`✅ 已识别 ${names.length} 位好友：点选槽位绑定后点「保存」即可。`, 'success');
    return;
  }
  setShareScanStatus(
    '🔍 探测已开启（30s）：现在请直接去点击笔记「分享」打开好友面板；探测完成后列表会自动刷新到此处。',
    'probing'
  );
});

document.getElementById('saveShareSlotsBtn').addEventListener('click', () => {
  const next = readShareSlotsFromDom();
  saveConfig({ shareQuickSlots: next });
  flashSavedFeedback('已保存好友快捷键绑定');
  setShareScanStatus(
    currentConfig.shareQuickEnabled
      ? '✅ 已保存好友快捷键绑定，按 Alt+1~4 即可使用。'
      : '✅ 已保存绑定（如需使用请开启上方「启用快捷分享」总开关）。',
    'success'
  );
});

document.querySelectorAll('[data-bind]').forEach((el) => {
  const key = el.getAttribute('data-bind');
  const evt = el.type === 'range' ? 'input' : 'change';
  el.addEventListener(evt, () => {
    const val = el.type === 'checkbox' ? el.checked : el.value;
    saveConfig({ [key]: val });
  });
});

document.getElementById('applyCustomFontBtn').addEventListener('click', () => {
  const val = customFontInputEl.value.trim();
  saveConfig({
    fontFamilyPreset: val ? 'custom' : 'inherit',
    customFontFamily: val,
  });
  fontStatusEl.classList.remove('is-error');
  fontStatusEl.textContent = val ? `已应用字体：${val}` : '已恢复默认字体';
});

document.getElementById('openPageFontPanelBtn').addEventListener('click', async () => {
  saveConfig({ activeTab: 'font' });
  const res = await sendToActiveXhsTab({ type: 'XHS_TYPO_OPEN_PANEL', tab: 'font' });
  if (res.noTab) {
    fontStatusEl.classList.add('is-error');
    fontStatusEl.textContent = '请先打开小红书页面，再点击“扫描本机字体”（需在小红书页面内授权）。';
  } else {
    window.close();
  }
});

document.getElementById('openPagePanelBtn').addEventListener('click', async () => {
  const res = await sendToActiveXhsTab({ type: 'XHS_TYPO_OPEN_PANEL' });
  if (res.noTab) {
    chrome.tabs.create({ url: 'https://www.xiaohongshu.com/explore' });
  } else {
    window.close();
  }
});

document.getElementById('restartTourBtn').addEventListener('click', async () => {
  saveConfig({ onboardingCompleted: false });
  const res = await sendToActiveXhsTab({ type: 'XHS_TYPO_RESTART_TOUR' });
  if (res.noTab) {
    chrome.tabs.create({ url: 'https://www.xiaohongshu.com/explore' });
  } else {
    window.close();
  }
});

document.getElementById('toggleVideoSoundBtn').addEventListener('click', () => {
  const nextMode = currentConfig.videoSoundMode === 'muted' ? 'unmuted' : 'muted';
  saveConfig({ videoSoundMode: nextMode });
});

document.getElementById('popupFontUpload').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;

  if (!activeXhsTabId) {
    fontStatusEl.classList.add('is-error');
    fontStatusEl.textContent = '请先切换到小红书标签页再导入字体文件（或打开页面悬浮面板导入）。';
    return;
  }

  try {
    fontStatusEl.classList.remove('is-error');
    fontStatusEl.textContent = `正在导入 ${file.name}...`;
    const record = await readFontFileAsDataUrl(file);
    const patch = {
      fontFamilyPreset: 'local-file',
      localFontFileName: record.name,
    };
    const res = await sendToActiveXhsTab({
      type: 'XHS_TYPO_SAVE_LOCAL_FONT',
      record,
      configPatch: patch,
    });
    if (!res.ok) {
      throw new Error(res.error || '请刷新小红书页面后重试');
    }
    saveConfig(patch);
    fontStatusEl.textContent = `已导入并应用：${record.name}`;
  } catch (err) {
    fontStatusEl.classList.add('is-error');
    fontStatusEl.textContent = err?.message || '导入失败';
  }
});

document.getElementById('clearLocalFontBtn').addEventListener('click', async () => {
  const nextPreset = currentConfig.fontFamilyPreset === 'local-file' ? 'system-sans' : currentConfig.fontFamilyPreset;
  const patch = { localFontFileName: '', fontFamilyPreset: nextPreset };
  await sendToActiveXhsTab({ type: 'XHS_TYPO_CLEAR_LOCAL_FONT', configPatch: patch });
  saveConfig(patch);
  fontStatusEl.textContent = '已清除本地字体文件。';
});

init();
