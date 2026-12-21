(function () {
  'use strict';

// --- shared/config.js ---
/**
 * Shared configuration defaults, presets, font catalog, and sanitization utilities
 * for Xiaohongshu Typography Helper (Userscript + Chrome/Edge MV3 Extension).
 */
const STORAGE_KEY = 'xhs_typo_helper_guided_config_v1';
const EXPORT_SCHEMA = 'xhs-typography-helper-config';
const EXPORT_SCHEMA_VERSION = 1;
const LOCAL_FONT_FAMILY_NAME = 'XHS_Local_Custom_Font';
const FONT_PRESETS = [
  { id: 'inherit', label: '网页默认字体', css: '' },
  {
    id: 'system-sans',
    label: '系统清雅无衬线 (自动适配 Win/Mac)',
    css: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, sans-serif',
  },
  {
    id: 'yahei',
    label: '微软雅黑 (Microsoft YaHei)',
    css: '"Microsoft YaHei UI", "Microsoft YaHei", sans-serif',
  },
  {
    id: 'pingfang',
    label: '苹方 (PingFang SC)',
    css: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
  },
  {
    id: 'noto-sans',
    label: '思源黑体 (Noto / Source Han Sans)',
    css: '"Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "Source Han Sans CN", "Microsoft YaHei", sans-serif',
  },
  {
    id: 'noto-serif',
    label: '思源宋体 (Noto / Source Han Serif)',
    css: '"Noto Serif CJK SC", "Noto Serif SC", "Source Han Serif SC", "Source Han Serif CN", "SimSun", serif',
  },
  {
    id: 'lxgw-wenkai',
    label: '霞鹜文楷 (LXGW WenKai)',
    css: '"LXGW WenKai", "LXGW WenKai Screen", "Kaiti SC", "KaiTi", serif',
  },
  {
    id: 'kaiti',
    label: '楷体 (KaiTi / Kaiti SC)',
    css: '"Kaiti SC", "STKaiti", "KaiTi", "楷体", serif',
  },
  {
    id: 'songti',
    label: '宋体 (Songti / SimSun)',
    css: '"Songti SC", "STSong", "SimSun", "宋体", serif',
  },
  {
    id: 'harmony',
    label: '鸿蒙黑体 (HarmonyOS Sans SC)',
    css: '"HarmonyOS Sans SC", "HarmonyOS Sans", "MiSans", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  {
    id: 'custom',
    label: '本机扫描 / 手动指定字体',
    css: '',
  },
  {
    id: 'local-file',
    label: '已导入的本地字体文件',
    css: `"${LOCAL_FONT_FAMILY_NAME}", sans-serif`,
  },
];
const READING_THEMES = [
  { id: 'default', label: '原版纯白 (默认)', swatch: '#ffffff' },
  { id: 'warm-paper', label: '暖米黄纸张 (护眼)', swatch: '#faf6ec' },
  { id: 'sage-green', label: '淡豆沙绿 (柔和)', swatch: '#eff5ec' },
  { id: 'night-soft', label: '夜间深灰 (暗色)', swatch: '#1e2023' },
];
const MAX_SAVED_PROFILES = 3;
const PROFILE_DATA_KEYS = [
  'noteTitleSize',
  'noteFontSize',
  'noteFontWeight',
  'noteLineHeight',
  'noteLetterSpacing',
  'noteParaGap',
  'smartBreakEnabled',
  'smartBreakSentences',
  'smartBreakMinChars',
  'separateHashtags',
  'pureTextMode',
  'autoAdaptByLength',
  'autoAdaptThreshold',
  'commentEnabled',
  'onlyAuthorComments',
  'commentFontSize',
  'commentLineHeight',
  'commentLetterSpacing',
  'commentGap',
  'fontFamilyPreset',
  'customFontFamily',
  'localFontFileName',
  'fontApplyScope',
  'panelWidth',
  'modalMaxWidth',
  'modalHeightVh',
  'lockPanelWidth',
  'readingTheme',
  'cjkAsciiSpacing',
  'videoSoundMode',
];
const DEFAULT_SHARE_SLOTS = [
  { id: 'slot1', enabled: true, hotkey: 'Alt+1', matchMode: 'index', targetValue: '1' },
  { id: 'slot2', enabled: false, hotkey: 'Alt+2', matchMode: 'index', targetValue: '2' },
  { id: 'slot3', enabled: false, hotkey: 'Alt+3', matchMode: 'index', targetValue: '3' },
  { id: 'slot4', enabled: false, hotkey: 'Alt+4', matchMode: 'name', targetValue: '' },
];
const DEFAULT_CONFIG = {
  enabled: true,

  // Note title & body
  noteTitleSize: 21,
  noteFontSize: 17,
  noteFontWeight: 450,
  noteLineHeight: 1.85,
  noteLetterSpacing: 0.04,
  noteParaGap: 12,
  smartBreakEnabled: true,
  smartBreakSentences: 2,
  smartBreakMinChars: 42,
  separateHashtags: true,
  pureTextMode: false,
  autoAdaptByLength: true,
  autoAdaptThreshold: 120,

  // Comments
  commentEnabled: true,
  onlyAuthorComments: false,
  commentFontSize: 15,
  commentLineHeight: 1.7,
  commentLetterSpacing: 0.03,
  commentGap: 14,

  // Fonts & Layout
  fontFamilyPreset: 'kaiti',
  customFontFamily: '',
  localFontFileName: '',
  fontApplyScope: 'all', // 'all' | 'note-only'
  lockPanelWidth: true,
  panelWidth: 520,
  modalMaxWidth: 1180,
  modalHeightVh: 92,

  // Advanced settings
  readingTheme: 'default',
  cjkAsciiSpacing: false,

  // Video sound control ('native' | 'muted' | 'unmuted')
  videoSoundMode: 'native',

  // Interactive onboarding state
  onboardingCompleted: false,

  // Saved custom typography profiles (up to 3)
  savedProfiles: [],

  // Share & send shortcuts (Quick-Share is Beta)
  shareQuickEnabled: false,
  shareAutoConfirmSend: false,
  shareQuickSlots: DEFAULT_SHARE_SLOTS,
  detectedShareContacts: [],
  shareSendEnabled: true,
  shareSendBindCtrlEnter: true,
  commentSendEnabled: true,
  shareShowToast: true,

  // UI state
  showFab: true,
  fabBottom: 28,
  fabRight: 24,
  activeTab: 'note',
};
const STYLE_PRESETS = {
  comfortable: {
    label: '舒适阅读',
    patch: {
      enabled: true,
      noteTitleSize: 21,
      noteFontSize: 17,
      noteLineHeight: 1.85,
      noteLetterSpacing: 0.04,
      noteParaGap: 12,
      smartBreakEnabled: true,
      smartBreakSentences: 2,
      smartBreakMinChars: 42,
      separateHashtags: true,
      commentEnabled: true,
      commentFontSize: 15,
      commentLineHeight: 1.7,
      commentLetterSpacing: 0.03,
      commentGap: 14,
      panelWidth: 520,
      modalMaxWidth: 1180,
      modalHeightVh: 92,
    },
  },
  large: {
    label: '大字护眼',
    patch: {
      enabled: true,
      noteTitleSize: 24,
      noteFontSize: 20,
      noteLineHeight: 1.95,
      noteLetterSpacing: 0.06,
      noteParaGap: 16,
      smartBreakEnabled: true,
      smartBreakSentences: 2,
      smartBreakMinChars: 36,
      separateHashtags: true,
      commentEnabled: true,
      commentFontSize: 17,
      commentLineHeight: 1.8,
      commentLetterSpacing: 0.04,
      commentGap: 16,
      panelWidth: 600,
      modalMaxWidth: 1280,
      modalHeightVh: 93,
    },
  },
  compact: {
    label: '紧凑微调',
    patch: {
      enabled: true,
      noteTitleSize: 19,
      noteFontSize: 16,
      noteLineHeight: 1.7,
      noteLetterSpacing: 0.02,
      noteParaGap: 8,
      smartBreakEnabled: false,
      smartBreakSentences: 3,
      smartBreakMinChars: 55,
      separateHashtags: true,
      commentEnabled: true,
      commentFontSize: 14,
      commentLineHeight: 1.6,
      commentLetterSpacing: 0.02,
      commentGap: 10,
      panelWidth: 460,
      modalMaxWidth: 1060,
      modalHeightVh: 90,
    },
  },
};

function clampNum(val, min, max, fallback, decimals = 2) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  const clamped = Math.min(max, Math.max(min, num));
  const factor = Math.pow(10, decimals);
  return Math.round(clamped * factor) / factor;
}

function sanitizeShareSlots(rawSlots) {
  const arr = Array.isArray(rawSlots) ? rawSlots : [];
  return DEFAULT_SHARE_SLOTS.map((def, idx) => {
    const item = arr[idx] && typeof arr[idx] === 'object' ? arr[idx] : {};
    const matchMode = item.matchMode === 'name' || item.matchMode === 'index' ? item.matchMode : def.matchMode;
    const targetValue =
      typeof item.targetValue === 'string'
        ? item.targetValue.slice(0, 60)
        : typeof item.targetValue === 'number'
          ? String(item.targetValue)
          : def.targetValue;
    return {
      id: def.id,
      enabled: typeof item.enabled === 'boolean' ? item.enabled : def.enabled,
      hotkey: def.hotkey,
      matchMode,
      targetValue,
    };
  });
}
function extractProfileSnapshot(cfg) {
  const snap = {};
  PROFILE_DATA_KEYS.forEach((k) => {
    snap[k] = cfg[k];
  });
  return snap;
}
function buildConfigExportPayload(cfg) {
  const safe = sanitizeConfig(cfg);
  return {
    schema: EXPORT_SCHEMA,
    schemaVersion: EXPORT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    current: extractProfileSnapshot(safe),
    savedProfiles: safe.savedProfiles.map((p) => ({
      id: p.id,
      name: p.name,
      savedAt: p.savedAt,
      data: { ...p.data },
    })),
  };
}
function parseConfigImportPayload(rawInput, currentConfig = DEFAULT_CONFIG) {
  let parsed = rawInput;
  if (typeof rawInput === 'string') {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { ok: false, error: '导入文件内容为空。' };
    }
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return { ok: false, error: '无法解析 JSON 文件，请确认文件格式未损坏。' };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: '导入文件格式不正确：根节点必须是 JSON 对象。' };
  }

  if (parsed.schema !== EXPORT_SCHEMA) {
    return {
      ok: false,
      error: `不支持的配置文件类型（schema 不匹配），请使用本插件导出的 JSON 文件。`,
    };
  }

  const version = Number(parsed.schemaVersion);
  if (!Number.isInteger(version) || version < 1 || version > EXPORT_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `不支持的配置版本号（schemaVersion: ${parsed.schemaVersion}），请升级插件后重试。`,
    };
  }

  if (!parsed.current || typeof parsed.current !== 'object' || Array.isArray(parsed.current)) {
    return { ok: false, error: '导入文件缺少 current 排版配置对象。' };
  }

  const base = sanitizeConfig(currentConfig);
  const pickedCurrent = {};
  PROFILE_DATA_KEYS.forEach((k) => {
    if (k in parsed.current) {
      pickedCurrent[k] = parsed.current[k];
    }
  });

  const sanitizedCurrent = sanitizeConfig({ ...base, ...pickedCurrent });
  const currentPatch = extractProfileSnapshot(sanitizedCurrent);

  const hasSavedProfiles = Array.isArray(parsed.savedProfiles);
  const importedProfiles = hasSavedProfiles
    ? sanitizeSavedProfiles(parsed.savedProfiles).map((p) => {
        const mergedProfileData = sanitizeConfig({ ...base, ...p.data });
        const cleanedData = {};
        PROFILE_DATA_KEYS.forEach((k) => {
          if (k in p.data) cleanedData[k] = mergedProfileData[k];
        });
        return { ...p, data: cleanedData };
      })
    : base.savedProfiles;

  const localLoadedName = (base.localFontFileName || '').trim();
  const missingLocalFontsSet = new Set();
  if (
    currentPatch.fontFamilyPreset === 'local-file' &&
    currentPatch.localFontFileName &&
    currentPatch.localFontFileName !== localLoadedName
  ) {
    missingLocalFontsSet.add(currentPatch.localFontFileName);
  }
  importedProfiles.forEach((p) => {
    if (
      p.data?.fontFamilyPreset === 'local-file' &&
      p.data?.localFontFileName &&
      p.data.localFontFileName !== localLoadedName
    ) {
      missingLocalFontsSet.add(p.data.localFontFileName);
    }
  });

  const patch = {
    ...currentPatch,
    ...(hasSavedProfiles ? { savedProfiles: importedProfiles } : {}),
  };

  return {
    ok: true,
    patch,
    profileCount: hasSavedProfiles ? importedProfiles.length : 0,
    hasSavedProfiles,
    missingLocalFonts: Array.from(missingLocalFontsSet),
  };
}

function sanitizeSavedProfiles(rawProfiles) {
  if (!Array.isArray(rawProfiles)) return [];
  return rawProfiles
    .slice(0, MAX_SAVED_PROFILES)
    .filter((p) => p && typeof p === 'object')
    .map((p, idx) => {
      const dataObj = p.data && typeof p.data === 'object' ? p.data : {};
      const cleanedData = {};
      PROFILE_DATA_KEYS.forEach((k) => {
        if (k in dataObj) cleanedData[k] = dataObj[k];
      });
      return {
        id: typeof p.id === 'string' && p.id ? p.id.slice(0, 32) : `slot_${idx + 1}`,
        name:
          typeof p.name === 'string' && p.name.trim()
            ? p.name.trim().slice(0, 20)
            : `方案 ${idx + 1}`,
        savedAt: Number.isFinite(Number(p.savedAt)) ? Number(p.savedAt) : Date.now(),
        data: cleanedData,
      };
    });
}

function sanitizeDetectedContacts(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    const name = item.trim().replace(/\s+/g, ' ').slice(0, 60);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push(name);
    if (out.length >= 30) break;
  }
  return out;
}
function sanitizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const merged = { ...DEFAULT_CONFIG, ...src };

  const validPresetIds = new Set(FONT_PRESETS.map((p) => p.id));
  const validThemeIds = new Set(READING_THEMES.map((t) => t.id));
  const validTabs = new Set(['note', 'comment', 'font', 'share', 'advanced']);
  const validScopes = new Set(['all', 'note-only']);
  const validVideoModes = new Set(['native', 'muted', 'unmuted']);

  return {
    enabled: Boolean(merged.enabled),

    noteTitleSize: clampNum(merged.noteTitleSize, 16, 36, DEFAULT_CONFIG.noteTitleSize, 0),
    noteFontSize: clampNum(merged.noteFontSize, 13, 30, DEFAULT_CONFIG.noteFontSize, 0),
    noteFontWeight: clampNum(merged.noteFontWeight, 400, 600, DEFAULT_CONFIG.noteFontWeight, 0),
    noteLineHeight: clampNum(merged.noteLineHeight, 1.2, 2.8, DEFAULT_CONFIG.noteLineHeight, 2),
    noteLetterSpacing: clampNum(merged.noteLetterSpacing, -0.02, 0.25, DEFAULT_CONFIG.noteLetterSpacing, 2),
    noteParaGap: clampNum(merged.noteParaGap, 0, 32, DEFAULT_CONFIG.noteParaGap, 0),
    smartBreakEnabled: Boolean(merged.smartBreakEnabled),
    smartBreakSentences: clampNum(merged.smartBreakSentences, 1, 5, DEFAULT_CONFIG.smartBreakSentences, 0),
    smartBreakMinChars: clampNum(merged.smartBreakMinChars, 15, 160, DEFAULT_CONFIG.smartBreakMinChars, 0),
    separateHashtags: Boolean(merged.separateHashtags),
    pureTextMode: Boolean(merged.pureTextMode),
    autoAdaptByLength: Boolean(merged.autoAdaptByLength),
    autoAdaptThreshold: clampNum(merged.autoAdaptThreshold, 40, 400, DEFAULT_CONFIG.autoAdaptThreshold, 0),

    commentEnabled: Boolean(merged.commentEnabled),
    onlyAuthorComments: Boolean(merged.onlyAuthorComments),
    commentFontSize: clampNum(merged.commentFontSize, 12, 26, DEFAULT_CONFIG.commentFontSize, 0),
    commentLineHeight: clampNum(merged.commentLineHeight, 1.2, 2.6, DEFAULT_CONFIG.commentLineHeight, 2),
    commentLetterSpacing: clampNum(merged.commentLetterSpacing, -0.02, 0.2, DEFAULT_CONFIG.commentLetterSpacing, 2),
    commentGap: clampNum(merged.commentGap, 4, 32, DEFAULT_CONFIG.commentGap, 0),

    fontFamilyPreset: validPresetIds.has(merged.fontFamilyPreset)
      ? merged.fontFamilyPreset
      : DEFAULT_CONFIG.fontFamilyPreset,
    customFontFamily: typeof merged.customFontFamily === 'string' ? merged.customFontFamily.slice(0, 200) : '',
    localFontFileName: typeof merged.localFontFileName === 'string' ? merged.localFontFileName.slice(0, 120) : '',
    fontApplyScope: validScopes.has(merged.fontApplyScope) ? merged.fontApplyScope : DEFAULT_CONFIG.fontApplyScope,
    lockPanelWidth: Boolean(merged.lockPanelWidth),

    panelWidth: clampNum(merged.panelWidth, 400, 820, DEFAULT_CONFIG.panelWidth, 0),
    modalMaxWidth: clampNum(merged.modalMaxWidth, 940, 1600, DEFAULT_CONFIG.modalMaxWidth, 0),
    modalHeightVh: clampNum(merged.modalHeightVh, 80, 96, DEFAULT_CONFIG.modalHeightVh, 0),

    readingTheme: validThemeIds.has(merged.readingTheme) ? merged.readingTheme : DEFAULT_CONFIG.readingTheme,
    cjkAsciiSpacing: Boolean(merged.cjkAsciiSpacing),
    videoSoundMode: validVideoModes.has(merged.videoSoundMode) ? merged.videoSoundMode : DEFAULT_CONFIG.videoSoundMode,
    onboardingCompleted: Boolean(merged.onboardingCompleted),

    savedProfiles: sanitizeSavedProfiles(merged.savedProfiles),

    shareQuickEnabled: Boolean(merged.shareQuickEnabled),
    shareAutoConfirmSend: Boolean(merged.shareAutoConfirmSend),
    shareQuickSlots: sanitizeShareSlots(merged.shareQuickSlots),
    detectedShareContacts: sanitizeDetectedContacts(merged.detectedShareContacts),
    shareSendEnabled: merged.shareSendEnabled !== false,
    shareSendBindCtrlEnter: merged.shareSendBindCtrlEnter !== false,
    commentSendEnabled: merged.commentSendEnabled !== false,
    shareShowToast: merged.shareShowToast !== false,

    showFab: merged.showFab !== false,
    fabBottom: clampNum(merged.fabBottom, 12, 800, DEFAULT_CONFIG.fabBottom, 0),
    fabRight: clampNum(merged.fabRight, 12, 800, DEFAULT_CONFIG.fabRight, 0),
    activeTab: validTabs.has(merged.activeTab) ? merged.activeTab : DEFAULT_CONFIG.activeTab,
  };
}

/**
 * Quote a single font family name safely for CSS font-family declarations.
 */
function formatCustomFontStack(rawName) {
  if (!rawName || typeof rawName !== 'string') return '';
  const cleaned = rawName.replace(/[;{}<>]/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.includes(',') || cleaned.includes('"') || cleaned.includes("'")) {
    return `${cleaned}, sans-serif`;
  }
  return `"${cleaned}", "PingFang SC", "Microsoft YaHei", sans-serif`;
}
function resolveFontFamilyCss(config, hasLocalFontLoaded = false) {
  if (config.fontFamilyPreset === 'inherit') return '';
  if (config.fontFamilyPreset === 'local-file') {
    return hasLocalFontLoaded ? `"${LOCAL_FONT_FAMILY_NAME}", sans-serif` : '';
  }
  if (config.fontFamilyPreset === 'custom') {
    return formatCustomFontStack(config.customFontFamily);
  }
  const preset = FONT_PRESETS.find((p) => p.id === config.fontFamilyPreset);
  return preset ? preset.css : '';
}


// --- shared/localFonts.js ---
/**
 * Local Font Access API (window.queryLocalFonts) + IndexedDB local font file storage.
 * Works across both Tampermonkey userscripts (including unsafeWindow) and Chrome/Edge extensions.
 */

const DB_NAME = 'xhs_typo_font_db';
const DB_VERSION = 1;
const STORE_NAME = 'fonts';
const RECORD_KEY = 'active_local_font';

const CJK_FONT_HINT_RE =
  /[\u4e00-\u9fff]|YaHei|PingFang|Hiragino|Noto\s*(Sans|Serif)\s*(CJK|SC|TC)|Source\s*Han|WenKai|HarmonyOS|MiSans|SimSun|SimHei|KaiTi|FangSong|STSong|STKaiti|STHeiti|DengXian|YouYuan|Lantinghei|Heiti|Songti|Kaiti/i;
function isLocalFontApiSupported() {
  const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  return Boolean(
    (win && typeof win.queryLocalFonts === 'function') ||
      (typeof window !== 'undefined' && typeof window.queryLocalFonts === 'function')
  );
}

/**
 * Query OS installed fonts using Chromium's Local Font Access API.
 * Must be invoked from a user gesture in a secure context (HTTPS).
 */
async function scanInstalledLocalFonts() {
  const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const queryFn =
    (win && typeof win.queryLocalFonts === 'function' && win.queryLocalFonts.bind(win)) ||
    (typeof window !== 'undefined' &&
      typeof window.queryLocalFonts === 'function' &&
      window.queryLocalFonts.bind(window));

  if (!queryFn) {
    return {
      ok: false,
      reason: 'unsupported',
      message: '当前浏览器不支持 Local Font Access API（建议使用桌面版 Chrome / Edge 103+），你可以手动输入字体名或直接导入本地字体文件。',
      fonts: [],
    };
  }

  try {
    const fontDataList = await queryFn();
    const map = new Map();
    for (const item of fontDataList) {
      const family = (item.family || '').trim();
      if (!family || family.startsWith('.')) continue;
      if (!map.has(family)) {
        map.set(family, {
          family,
          isCjk: CJK_FONT_HINT_RE.test(family) || CJK_FONT_HINT_RE.test(item.fullName || ''),
        });
      }
    }

    const fonts = Array.from(map.values()).sort((a, b) => {
      if (a.isCjk !== b.isCjk) return a.isCjk ? -1 : 1;
      return a.family.localeCompare(b.family, 'zh-CN');
    });

    if (fonts.length === 0) {
      return {
        ok: false,
        reason: 'empty',
        message: '未读取到字体列表（可能权限被拒绝），请检查浏览器地址栏左侧的“字体”权限，或使用手动输入 / 导入字体文件。',
        fonts: [],
      };
    }

    return { ok: true, fonts };
  } catch (err) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
    return {
      ok: false,
      reason: denied ? 'denied' : 'error',
      message: denied
        ? '未授予“本地字体”读取权限。你可以在地址栏权限设置中允许，或直接导入本地 .ttf/.otf/.woff2 字体文件。'
        : `读取本机字体失败：${err?.message || err}`,
      fonts: [],
    };
  }
}
function inferFontFormat(fileName = '') {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.woff2')) return 'woff2';
  if (lower.endsWith('.woff')) return 'woff';
  if (lower.endsWith('.otf')) return 'opentype';
  if (lower.endsWith('.ttf')) return 'truetype';
  return '';
}
function readFontFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('未选择文件'));
      return;
    }
    if (file.size > 35 * 1024 * 1024) {
      reject(new Error('字体文件超过 35MB，建议改用裁剪版或 woff2 格式'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        name: file.name,
        dataUrl: String(reader.result || ''),
        format: inferFontFormat(file.name),
      });
    };
    reader.onerror = () => reject(new Error('读取字体文件失败'));
    reader.readAsDataURL(file);
  });
}

function openFontDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}
async function saveLocalFontRecord(record) {
  const db = await openFontDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({
      id: RECORD_KEY,
      name: record.name,
      dataUrl: record.dataUrl,
      format: record.format || inferFontFormat(record.name),
      updatedAt: Date.now(),
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}
async function loadLocalFontRecord() {
  try {
    const db = await openFontDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}
async function clearLocalFontRecord() {
  try {
    const db = await openFontDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // ignore
  }
}


// --- extension/popup.js ---
/**
 * Chrome / Edge MV3 Extension Popup controller.
 * Shares config/presets with content script via build bundling.
 */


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

})();
