/**
 * Shared configuration defaults, presets, font catalog, and sanitization utilities
 * for Xiaohongshu Typography Helper (Userscript + Chrome/Edge MV3 Extension).
 */

export const STORAGE_KEY = 'xhs_typo_helper_guided_config_v1';

export const EXPORT_SCHEMA = 'xhs-typography-helper-config';
export const EXPORT_SCHEMA_VERSION = 1;

export const LOCAL_FONT_FAMILY_NAME = 'XHS_Local_Custom_Font';

export const FONT_PRESETS = [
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

export const READING_THEMES = [
  { id: 'default', label: '原版纯白 (默认)', swatch: '#ffffff' },
  { id: 'warm-paper', label: '暖米黄纸张 (护眼)', swatch: '#faf6ec' },
  { id: 'sage-green', label: '淡豆沙绿 (柔和)', swatch: '#eff5ec' },
  { id: 'night-soft', label: '夜间深灰 (暗色)', swatch: '#1e2023' },
];

export const MAX_SAVED_PROFILES = 3;

export const PROFILE_DATA_KEYS = [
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

export const DEFAULT_SHARE_SLOTS = [
  { id: 'slot1', enabled: true, hotkey: 'Alt+1', matchMode: 'index', targetValue: '1' },
  { id: 'slot2', enabled: false, hotkey: 'Alt+2', matchMode: 'index', targetValue: '2' },
  { id: 'slot3', enabled: false, hotkey: 'Alt+3', matchMode: 'index', targetValue: '3' },
  { id: 'slot4', enabled: false, hotkey: 'Alt+4', matchMode: 'name', targetValue: '' },
];

export const DEFAULT_CONFIG = {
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

export const STYLE_PRESETS = {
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

export function extractProfileSnapshot(cfg) {
  const snap = {};
  PROFILE_DATA_KEYS.forEach((k) => {
    snap[k] = cfg[k];
  });
  return snap;
}

export function buildConfigExportPayload(cfg) {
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

export function parseConfigImportPayload(rawInput, currentConfig = DEFAULT_CONFIG) {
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

export function sanitizeConfig(raw) {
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
export function formatCustomFontStack(rawName) {
  if (!rawName || typeof rawName !== 'string') return '';
  const cleaned = rawName.replace(/[;{}<>]/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.includes(',') || cleaned.includes('"') || cleaned.includes("'")) {
    return `${cleaned}, sans-serif`;
  }
  return `"${cleaned}", "PingFang SC", "Microsoft YaHei", sans-serif`;
}

export function resolveFontFamilyCss(config, hasLocalFontLoaded = false) {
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
