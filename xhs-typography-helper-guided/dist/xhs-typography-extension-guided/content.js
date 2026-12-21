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


// --- shared/cssBuilder.js ---
/**
 * Builds scoped CSS for Xiaohongshu Note Detail Modal & Page (#noteContainer).
 * Verified against live Xiaohongshu DOM selectors:
 * - .note-detail-mask, #noteContainer.note-container
 * - .media-container, .interaction-container, .note-scroller, .note-content
 * - #detail-title.title, #detail-desc.desc, span.note-text, a#hash-tag.tag, img.note-content-emoji
 * - .comments-container, .parent-comment, .comment-item, .comment-item-sub, .content, .engage-bar-container
 */

function buildReadingThemeCss(noteScope, themeId) {
  if (!themeId || themeId === 'default') return '';

  const palettes = {
    'warm-paper': {
      bg: '#FAF6EC',
      surface: '#F2EBDC',
      text: '#2E2924',
      muted: '#746B62',
      border: '#EAE0CE',
      tag: '#2C517A',
    },
    'sage-green': {
      bg: '#EFF5EC',
      surface: '#E4EDE0',
      text: '#233025',
      muted: '#5D6E60',
      border: '#DCE7D6',
      tag: '#2B5B4E',
    },
    'night-soft': {
      bg: '#1E2023',
      surface: '#282B30',
      text: '#D9DDE3',
      muted: '#939BA6',
      border: '#2E3238',
      tag: '#7EB6FF',
    },
  };

  const p = palettes[themeId];
  if (!p) return '';

  return `
/* Eye-care Reading Theme (${themeId}) */
${noteScope} .interaction-container,
${noteScope} .author-container,
${noteScope} .note-scroller,
${noteScope} .interactions.engage-bar {
  background-color: ${p.bg} !important;
  color: ${p.text} !important;
}

${noteScope} .author-container,
${noteScope} .bottom-container,
${noteScope} .interactions.engage-bar {
  border-color: ${p.border} !important;
}

${noteScope} #detail-title.title,
${noteScope} .xhs-typo-title-formatted.title,
${noteScope} #detail-desc.desc,
${noteScope} #detail-desc .note-text,
${noteScope} #detail-desc .xhs-typo-para,
${noteScope} .author-container .username,
${noteScope} .comments-container .comment-item .content,
${noteScope} .comments-container .comment-item .content .note-text {
  color: ${p.text} !important;
}

${noteScope} .bottom-container .date,
${noteScope} .comments-container .total,
${noteScope} .comments-container .comment-item .name,
${noteScope} .comments-container .comment-item .info,
${noteScope} .engage-bar .not-active,
${noteScope} .engage-bar .inner-when-not-active {
  color: ${p.muted} !important;
}

${noteScope} .engage-bar .buttons,
${noteScope} .engage-bar .interact-container {
  color: ${p.text} !important;
}

${noteScope} #detail-desc a.tag,
${noteScope} #detail-desc .xhs-typo-tags a.tag,
${noteScope} #detail-desc a.note-content-user,
${noteScope} .comments-container a.note-content-user {
  color: ${p.tag} !important;
}

${noteScope} .engage-bar .content-edit,
${noteScope} .engage-bar .input-box .content-edit,
${noteScope} .xhs-typo-author-banner {
  background-color: ${p.surface} !important;
  color: ${p.text} !important;
  border-color: ${p.border} !important;
}
`;
}
function buildNoteCss(config, options = {}) {
  const { localFontDataUrl = '', localFontFormat = '' } = options;

  if (!config.enabled) {
    return '/* Xiaohongshu Typography Helper paused */';
  }

  const hasLocalFont = Boolean(localFontDataUrl);
  const fontStack = resolveFontFamilyCss(config, hasLocalFont);
  const fontDecl = fontStack ? `font-family: ${fontStack} !important;` : '';
  const commentFontDecl = config.fontApplyScope === 'all' && fontStack ? `font-family: ${fontStack} !important;` : '';

  const localFontFace =
    hasLocalFont && config.fontFamilyPreset === 'local-file'
      ? `
@font-face {
  font-family: "${LOCAL_FONT_FAMILY_NAME}";
  src: url("${localFontDataUrl}")${localFontFormat ? ` format("${localFontFormat}")` : ''};
  font-display: swap;
}
`
      : '';

  const noteScope = '#noteContainer.note-container';
  const widthScope = config.autoAdaptByLength
    ? `${noteScope}[data-xhs-typo-length="long"]`
    : noteScope;
  const themeCss = buildReadingThemeCss(noteScope, config.readingTheme);

  const pureTextCss = config.pureTextMode && !config.lockPanelWidth
    ? `
/* Pure Text Focus Mode (safe guard: never hide video player on data-type="video" so audio won't play invisibly) */
${noteScope}:not([data-type="video"])[data-xhs-typo-has-text="1"] {
  width: min(max(${config.panelWidth}px, 740px), 92vw) !important;
  max-width: 92vw !important;
  height: min(${config.modalHeightVh}vh, calc(100vh - 32px)) !important;
  justify-content: center !important;
}

${noteScope}:not([data-type="video"])[data-xhs-typo-has-text="1"] .media-container {
  display: none !important;
}

${noteScope}:not([data-type="video"])[data-xhs-typo-has-text="1"] .interaction-container {
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
  flex: 1 1 auto !important;
}
`
    : '';

  const commentCss = config.commentEnabled
    ? `
/* Comments typography */
${noteScope} .comments-container .comment-item .content,
${noteScope} .comments-container .comment-item .content .note-text,
${noteScope} .comments-container .comment-item .content .note-text span {
  font-size: ${config.commentFontSize}px !important;
  line-height: ${config.commentLineHeight} !important;
  letter-spacing: ${config.commentLetterSpacing}em !important;
  ${commentFontDecl}
}

${noteScope} .comments-container .comment-item .content {
  margin-top: 4px !important;
}

${noteScope} .comments-container .comment-item .content img.note-content-emoji {
  height: 1.2em !important;
  width: auto !important;
  vertical-align: -0.2em !important;
}

${noteScope} .comments-container .parent-comment {
  margin-bottom: ${config.commentGap}px !important;
}

${noteScope} .comments-container .reply-container .comment-item-sub {
  margin-top: ${Math.max(6, Math.round(config.commentGap * 0.75))}px !important;
}
`
    : '';

  return `${localFontFace}
${config.lockPanelWidth ? '/* lockPanelWidth enabled: preserving native Xiaohongshu dynamic container & panel widths */' : `/* Modal & Right Reading Panel Sizing (respects autoAdaptByLength) */
${widthScope} {
  width: min(${config.modalMaxWidth}px, 94vw) !important;
  max-width: 96vw !important;
  height: min(${config.modalHeightVh}vh, calc(100vh - 32px)) !important;
}

${widthScope} .media-container {
  flex: 1 1 0% !important;
  width: auto !important;
  min-width: 300px !important;
  max-width: calc(100% - min(${config.panelWidth}px, 64vw)) !important;
}

${widthScope} .interaction-container {
  width: min(${config.panelWidth}px, 64vw) !important;
  min-width: min(${config.panelWidth}px, 64vw) !important;
  flex: 0 0 min(${config.panelWidth}px, 64vw) !important;
}

${noteScope} .interaction-container .author-container,
${noteScope} .interaction-container .note-scroller,
${noteScope} .interaction-container .note-content,
${noteScope} .interaction-container .comments-container,
${noteScope} .interaction-container .list-container,
${noteScope} .interaction-container .comment-item,
${noteScope} .interaction-container .engage-bar-container {
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

${noteScope} .interaction-container .comment-item .right,
${noteScope} .interaction-container .comment-item .right .content {
  max-width: 100% !important;
  width: auto !important;
}`}

/* Note Title */
${noteScope} #detail-title.title,
${noteScope} .xhs-typo-title-formatted.title {
  font-size: ${config.noteTitleSize}px !important;
  font-weight: ${Math.max(600, config.noteFontWeight)} !important;
  line-height: 1.45 !important;
  letter-spacing: ${Math.min(config.noteLetterSpacing, 0.08)}em !important;
  margin-bottom: ${Math.max(8, Math.round(config.noteParaGap * 0.85))}px !important;
  ${fontDecl}
}

${noteScope} #detail-title[data-xhs-typo-hidden="1"] {
  display: none !important;
}

/* Note Body (#detail-desc) */
${noteScope} #detail-desc.desc,
${noteScope} #detail-desc.desc > span.note-text,
${noteScope} #detail-desc.desc > span.note-text span,
${noteScope} #detail-desc.desc .xhs-typo-formatted,
${noteScope} #detail-desc.desc .xhs-typo-para {
  font-size: ${config.noteFontSize}px !important;
  font-weight: ${config.noteFontWeight} !important;
  line-height: ${config.noteLineHeight} !important;
  letter-spacing: ${config.noteLetterSpacing}em !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  ${fontDecl}
}

${noteScope} #detail-desc.desc span.note-text[data-xhs-typo-hidden="1"] {
  display: none !important;
}

${noteScope} #detail-desc.desc .xhs-typo-formatted {
  display: block;
}

${noteScope} #detail-desc.desc .xhs-typo-para {
  margin: 0 !important;
}

${noteScope} #detail-desc.desc .xhs-typo-para + .xhs-typo-para {
  margin-top: ${config.noteParaGap}px !important;
}

${noteScope} #detail-desc.desc .xhs-typo-para.xhs-typo-blank {
  min-height: 0.9em !important;
  line-height: 1.0 !important;
  user-select: none !important;
}

${noteScope} #detail-desc.desc .xhs-typo-para + .xhs-typo-blank {
  margin-top: ${Math.max(2, Math.round(config.noteParaGap * 0.35))}px !important;
}

${noteScope} #detail-desc.desc .xhs-typo-blank + .xhs-typo-para {
  margin-top: ${Math.max(2, Math.round(config.noteParaGap * 0.35))}px !important;
}

${noteScope} #detail-desc.desc .xhs-typo-tags {
  margin-top: ${Math.max(10, config.noteParaGap + 2)}px !important;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  line-height: 1.6 !important;
}

${noteScope} #detail-desc.desc .xhs-typo-tags a.tag {
  margin: 0 !important;
}

${noteScope} #detail-desc.desc img.note-content-emoji {
  height: 1.25em !important;
  width: auto !important;
  vertical-align: -0.22em !important;
}

/* Author-only comment filter & highlight */
${noteScope} [data-xhs-typo-hidden-comment="1"] {
  display: none !important;
}

${noteScope} .comment-item[data-xhs-typo-is-author="1"] {
  border-left: 3px solid rgba(255, 36, 66, 0.55) !important;
  padding-left: 10px !important;
  border-radius: 4px !important;
}

${noteScope} .xhs-typo-author-banner {
  margin: 8px 0 12px !important;
  padding: 7px 10px !important;
  border-radius: 8px !important;
  background: #fff5f6 !important;
  border: 1px solid rgba(255, 36, 66, 0.2) !important;
  color: #b42336 !important;
  font-size: 12px !important;
  line-height: 1.4 !important;
}

/* Smooth scroller readability */
${noteScope} .note-scroller {
  scroll-behavior: smooth;
}

${config.lockPanelWidth ? '' : `@media (max-width: 900px) {
  ${noteScope} {
    width: 96vw !important;
  }
  ${noteScope} .media-container {
    min-width: 0 !important;
    max-width: 100% !important;
  }
  ${noteScope} .interaction-container {
    width: 100% !important;
    min-width: 0 !important;
    flex: 1 1 auto !important;
  }
}`}

${pureTextCss}
${commentCss}
${themeCss}
`;
}


// --- shared/smartBreak.js ---
/**
 * Vue-safe, non-destructive paragraph & hashtag formatter for #detail-desc.
 * Keeps Xiaohongshu's original span.note-text intact (only hidden via attribute)
 * and renders a synchronized .xhs-typo-formatted view alongside it.
 */

const SENTENCE_END_RE = /([。！？；…!?]+["”’」』）\)]*)/g;
const CLAUSE_END_RE = /([，,、；;]+["”’」』）\)]*)/g;
const URL_SPLIT_RE = /(https?:\/\/[^\s]+)/gi;
const CJK_BEFORE_ASCII_RE = /([\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff])([A-Za-z0-9])/g;
const ASCII_BEFORE_CJK_RE = /([A-Za-z0-9])([\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff])/g;

/**
 * Inserts clean spacing between CJK characters and English letters/digits (Pangu-style),
 * while preserving URLs untouched.
 */
function applyCjkAsciiSpacing(text) {
  if (!text || typeof text !== 'string') return text;
  const parts = text.split(URL_SPLIT_RE);
  return parts
    .map((part, idx) => {
      // Odd indices are matched URLs
      if (idx % 2 === 1) return part;
      return part
        .replace(CJK_BEFORE_ASCII_RE, '$1 $2')
        .replace(ASCII_BEFORE_CJK_RE, '$1 $2');
    })
    .join('');
}

function splitClauses(segment) {
  const out = [];
  let lastIdx = 0;
  CLAUSE_END_RE.lastIndex = 0;
  let m;
  while ((m = CLAUSE_END_RE.exec(segment)) !== null) {
    const before = segment.slice(lastIdx, m.index);
    if (before) out.push({ type: 'text', value: before });
    out.push({ type: 'clause_end', value: m[1] });
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < segment.length) {
    out.push({ type: 'text', value: segment.slice(lastIdx) });
  }
  return out;
}

/**
 * Pure helper: splits a text string into logical chunks at newlines, sentence boundaries,
 * and clause commas (used only as a soft fallback for extra-long run-on paragraphs).
 */
function tokenizeText(text) {
  if (!text) return [];
  const tokens = [];
  const lines = text.split(/\r?\n/);

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) {
      tokens.push({ type: 'newline' });
    }
    if (!line) return;

    let lastIdx = 0;
    SENTENCE_END_RE.lastIndex = 0;
    let match;
    while ((match = SENTENCE_END_RE.exec(line)) !== null) {
      const before = line.slice(lastIdx, match.index);
      if (before) {
        tokens.push(...splitClauses(before));
      }
      tokens.push({ type: 'sentence_end', value: match[1] });
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < line.length) {
      tokens.push(...splitClauses(line.slice(lastIdx)));
    }
  });

  return tokens;
}

/**
 * Pure helper: groups an array of inline items into paragraph arrays and trailing hashtags.
 * Each input item is one of:
 * - { type: 'text', value }
 * - { type: 'sentence_end', value }
 * - { type: 'newline' }
 * - { type: 'emoji', node }
 * - { type: 'tag', node, isHashtag }
 * - { type: 'other', node }
 */
function buildParagraphPlan(items, options = {}) {
  const {
    smartBreakEnabled = true,
    smartBreakSentences = 2,
    smartBreakMinChars = 42,
    separateHashtags = true,
    cjkAsciiSpacing = false,
  } = options;

  let workingItems = items.slice();
  const trailingTags = [];

  if (separateHashtags) {
    // Peel trailing hashtags (and whitespace/newlines between them) from the end
    let i = workingItems.length - 1;
    const candidateTags = [];
    while (i >= 0) {
      const item = workingItems[i];
      if (item.type === 'tag' && item.isHashtag) {
        candidateTags.unshift(item);
        i--;
      } else if (
        (item.type === 'newline') ||
        (item.type === 'text' && !item.value.trim())
      ) {
        i--;
      } else {
        break;
      }
    }
    if (candidateTags.length > 0) {
      trailingTags.push(...candidateTags);
      workingItems = workingItems.slice(0, i + 1);
    }
  }

  const paragraphs = [];
  let current = [];
  let charCount = 0;
  let sentenceCount = 0;

  const flush = (fromNewline = false) => {
    // Trim leading/trailing whitespace-only text entries (including \t on blank lines) at boundaries
    while (current.length && current[0].type === 'text' && !current[0].value.trim()) {
      current.shift();
    }
    while (current.length && current[current.length - 1].type === 'text' && !current[current.length - 1].value.trim()) {
      current.pop();
    }
    if (current.length > 0) {
      paragraphs.push(current);
    } else if (fromNewline && paragraphs.length > 0) {
      // Preserve intentional blank lines (such as Xiaohongshu's \n\t\n or \n\n)
      paragraphs.push([]);
    }
    current = [];
    charCount = 0;
    sentenceCount = 0;
  };

  const calcRemaining = (fromIdx) => {
    let rem = 0;
    for (let k = fromIdx + 1; k < workingItems.length; k++) {
      const nextItem = workingItems[k];
      if (nextItem.type === 'newline') return 999;
      if (nextItem.type === 'text' || nextItem.type === 'sentence_end' || nextItem.type === 'clause_end') {
        rem += nextItem.value.trim().length;
      } else if (nextItem.type === 'emoji' || nextItem.type === 'tag') {
        rem += 4;
      }
      if (rem >= 48) return rem;
    }
    return rem;
  };

  const softClauseThreshold = Math.max(85, Math.round(smartBreakMinChars * 2.1));

  for (let idx = 0; idx < workingItems.length; idx++) {
    const item = workingItems[idx];

    if (item.type === 'newline') {
      flush(true);
      continue;
    }

    if (item.type === 'sentence_end') {
      current.push(item);
      charCount += item.value.length;
      sentenceCount += 1;

      if (smartBreakEnabled && sentenceCount >= smartBreakSentences && charCount >= smartBreakMinChars) {
        if (calcRemaining(idx) >= 12) {
          flush();
        }
      }
      continue;
    }

    if (item.type === 'clause_end') {
      current.push(item);
      charCount += item.value.length;
      if (smartBreakEnabled && charCount >= softClauseThreshold && calcRemaining(idx) >= 24) {
        flush();
      }
      continue;
    }

    if (item.type === 'text') {
      current.push(
        cjkAsciiSpacing ? { ...item, value: applyCjkAsciiSpacing(item.value) } : item
      );
      charCount += item.value.length;
    } else {
      current.push(item);
      charCount += item.type === 'tag' ? 6 : 2;
    }
  }

  flush(false);

  // Strip trailing blank lines that might precede trailing tags or EOF
  while (paragraphs.length > 0 && paragraphs[paragraphs.length - 1].length === 0) {
    paragraphs.pop();
  }

  return { paragraphs, trailingTags };
}

function collectDomItems(rootSpan) {
  const items = [];

  function walk(node) {
    if (node.nodeType === 3 /* TEXT_NODE */) {
      const tokens = tokenizeText(node.nodeValue || '');
      items.push(...tokens);
      return;
    }
    if (node.nodeType !== 1 /* ELEMENT_NODE */) return;

    const tagName = node.tagName.toUpperCase();
    if (tagName === 'BR') {
      items.push({ type: 'newline' });
      return;
    }
    if (tagName === 'IMG') {
      items.push({ type: 'emoji', node });
      return;
    }
    if (tagName === 'A') {
      const isHashtag =
        node.id === 'hash-tag' ||
        node.classList.contains('tag') ||
        (node.textContent || '').trim().startsWith('#');
      items.push({ type: 'tag', node, isHashtag });
      return;
    }
    if (tagName === 'SPAN' && node.childNodes.length > 0) {
      for (const child of node.childNodes) {
        walk(child);
      }
      return;
    }

    items.push({ type: 'other', node });
  }

  for (const child of rootSpan.childNodes) {
    walk(child);
  }
  return items;
}

function getNoteBodyCharLength(originalSpan) {
  if (!originalSpan) return 0;
  let total = 0;
  for (const child of originalSpan.childNodes) {
    if (child.nodeType === 3) {
      total += (child.nodeValue || '').replace(/\s+/g, '').length;
    } else if (child.nodeType === 1) {
      const isTag = child.id === 'hash-tag' || child.classList.contains('tag');
      if (!isTag) {
        total += (child.textContent || '').replace(/\s+/g, '').length;
      }
    }
  }
  return total;
}

function computeSignature(originalSpan, config, effectiveSmartBreak) {
  const raw = originalSpan.textContent || '';
  const imgCount = originalSpan.querySelectorAll('img').length;
  const tagCount = originalSpan.querySelectorAll('a').length;
  return [
    raw.length,
    imgCount,
    tagCount,
    raw.slice(0, 48),
    raw.slice(-48),
    effectiveSmartBreak ? 1 : 0,
    config.smartBreakSentences,
    config.smartBreakMinChars,
    config.separateHashtags ? 1 : 0,
    config.cjkAsciiSpacing ? 1 : 0,
    config.noteParaGap,
  ].join('|');
}

function syncFormattedTitles(config, doc) {
  if (!config.enabled || !config.cjkAsciiSpacing) {
    doc.querySelectorAll('#noteContainer .xhs-typo-title-formatted').forEach((el) => el.remove());
    doc.querySelectorAll('#noteContainer #detail-title[data-xhs-typo-hidden]').forEach((el) => {
      el.removeAttribute('data-xhs-typo-hidden');
    });
    return;
  }

  doc.querySelectorAll('#noteContainer #detail-title.title').forEach((titleEl) => {
    const origText = titleEl.textContent || '';
    const spaced = applyCjkAsciiSpacing(origText);
    const nextSibling = titleEl.nextElementSibling;
    const existing =
      nextSibling && nextSibling.classList.contains('xhs-typo-title-formatted') ? nextSibling : null;

    if (spaced === origText) {
      titleEl.removeAttribute('data-xhs-typo-hidden');
      if (existing) existing.remove();
      return;
    }

    titleEl.setAttribute('data-xhs-typo-hidden', '1');
    if (existing && existing.textContent === spaced) return;

    const cloneTitle = doc.createElement('h1');
    cloneTitle.className = 'title xhs-typo-title-formatted';
    cloneTitle.textContent = spaced;
    if (existing) existing.remove();
    titleEl.insertAdjacentElement('afterend', cloneTitle);
  });
}
function clearFormattedDescriptions(doc = document) {
  doc.querySelectorAll('#detail-desc .xhs-typo-formatted').forEach((el) => el.remove());
  doc.querySelectorAll('#detail-desc > span.note-text[data-xhs-typo-hidden]').forEach((el) => {
    el.removeAttribute('data-xhs-typo-hidden');
    el.removeAttribute('data-xhs-typo-sig');
  });
  doc.querySelectorAll('#noteContainer .xhs-typo-title-formatted').forEach((el) => el.remove());
  doc.querySelectorAll('#noteContainer #detail-title[data-xhs-typo-hidden]').forEach((el) => {
    el.removeAttribute('data-xhs-typo-hidden');
  });
}
function syncFormattedDescriptions(config, doc = document) {
  // Tag #noteContainer with length & text presence metadata for CSS auto-adapt & pureTextMode
  doc.querySelectorAll('#noteContainer.note-container').forEach((container) => {
    const descSpan = container.querySelector('#detail-desc > span.note-text');
    const titleEl = container.querySelector('#detail-title');
    const bodyLen = getNoteBodyCharLength(descSpan);
    const hasTitle = Boolean(titleEl && (titleEl.textContent || '').trim().length > 0);
    const isLong = bodyLen >= config.autoAdaptThreshold;

    container.setAttribute('data-xhs-typo-length', isLong ? 'long' : 'short');
    container.setAttribute('data-xhs-typo-has-text', bodyLen > 0 || hasTitle ? '1' : '0');
  });

  syncFormattedTitles(config, doc);

  const shouldFormat =
    config.enabled &&
    (config.smartBreakEnabled ||
      config.separateHashtags ||
      config.noteParaGap > 0 ||
      config.cjkAsciiSpacing);

  if (!shouldFormat) {
    clearFormattedDescriptions(doc);
    return;
  }

  const descContainers = doc.querySelectorAll('#noteContainer #detail-desc');
  descContainers.forEach((desc) => {
    const originalSpan = desc.querySelector(':scope > span.note-text');
    if (!originalSpan) return;

    const noteContainer = desc.closest('#noteContainer');
    const isShort =
      config.autoAdaptByLength &&
      noteContainer &&
      noteContainer.getAttribute('data-xhs-typo-length') === 'short';
    const effectiveSmartBreak = config.smartBreakEnabled && !isShort;

    const sig = computeSignature(originalSpan, config, effectiveSmartBreak);
    const existingView = desc.querySelector(':scope > .xhs-typo-formatted');
    if (existingView && originalSpan.getAttribute('data-xhs-typo-sig') === sig) {
      originalSpan.setAttribute('data-xhs-typo-hidden', '1');
      return;
    }

    if (existingView) existingView.remove();

    const items = collectDomItems(originalSpan);
    const { paragraphs, trailingTags } = buildParagraphPlan(items, {
      ...config,
      smartBreakEnabled: effectiveSmartBreak,
    });

    // If nothing changed structurally (single paragraph, no trailing tags, and no CJK spacing delta), keep native span
    const formattedChangedText =
      config.cjkAsciiSpacing &&
      applyCjkAsciiSpacing(originalSpan.textContent || '') !== (originalSpan.textContent || '');
    if (paragraphs.length <= 1 && trailingTags.length === 0 && !formattedChangedText) {
      originalSpan.removeAttribute('data-xhs-typo-hidden');
      originalSpan.setAttribute('data-xhs-typo-sig', sig);
      return;
    }

    const wrapper = doc.createElement('div');
    wrapper.className = 'xhs-typo-formatted';

    paragraphs.forEach((paraItems) => {
      const p = doc.createElement('p');
      if (paraItems.length === 0) {
        p.className = 'xhs-typo-para xhs-typo-blank';
        p.setAttribute('aria-hidden', 'true');
        p.appendChild(doc.createElement('br'));
        wrapper.appendChild(p);
        return;
      }
      p.className = 'xhs-typo-para';
      paraItems.forEach((item) => {
        if (item.type === 'text' || item.type === 'sentence_end' || item.type === 'clause_end') {
          p.appendChild(doc.createTextNode(item.value));
        } else if (item.type === 'emoji') {
          const img = item.node.cloneNode(true);
          p.appendChild(img);
        } else if (item.type === 'tag' || item.type === 'other') {
          const clone = item.node.cloneNode(true);
          if (item.type === 'tag') {
            clone.addEventListener('click', (e) => {
              // Trigger original Vue-bound hashtag click when possible
              if (item.node && item.node.isConnected) {
                e.preventDefault();
                item.node.click();
              }
            });
          }
          p.appendChild(clone);
        }
      });
      wrapper.appendChild(p);
    });

    if (trailingTags.length > 0) {
      const tagBox = doc.createElement('div');
      tagBox.className = 'xhs-typo-tags';
      trailingTags.forEach((item) => {
        const clone = item.node.cloneNode(true);
        clone.removeAttribute('id');
        clone.addEventListener('click', (e) => {
          if (item.node && item.node.isConnected) {
            e.preventDefault();
            item.node.click();
          }
        });
        tagBox.appendChild(clone);
      });
      wrapper.appendChild(tagBox);
    }

    originalSpan.setAttribute('data-xhs-typo-hidden', '1');
    originalSpan.setAttribute('data-xhs-typo-sig', sig);
    desc.appendChild(wrapper);
  });
}


// --- shared/commentFilter.js ---
/**
 * Author-only comment filter & subtle author highlight for Xiaohongshu comments.
 * Targets live DOM structure:
 * - .comments-container > .list-container > .parent-comment
 * - .comment-item, .reply-container > .list-container > .comment-item-sub
 * - .author-wrapper .xhs-tag-author (native "作者" badge)
 */

const BANNER_CLASS = 'xhs-typo-author-banner';

function getNoteAuthorInfo(noteContainer) {
  const authorLink = noteContainer?.querySelector('.author-container a.name, .author-container .info a');
  const href = authorLink?.getAttribute('href') || '';
  const name = (noteContainer?.querySelector('.author-container .username, .author-container a.name')?.textContent || '').trim();
  return { href, name };
}
function isAuthorCommentElement(commentEl, noteAuthorInfo = {}) {
  if (!commentEl) return false;
  // Primary: native Xiaohongshu "作者" badge
  if (commentEl.querySelector('.author-wrapper .xhs-tag-author')) {
    return true;
  }
  // Secondary fallback: matching author profile link
  if (noteAuthorInfo.href) {
    const commentAuthorLink = commentEl.querySelector('.author-wrapper a.name');
    if (commentAuthorLink && commentAuthorLink.getAttribute('href') === noteAuthorInfo.href) {
      return true;
    }
  }
  return false;
}
function clearCommentAuthorFilter(doc = document) {
  doc.querySelectorAll(`[data-xhs-typo-hidden-comment]`).forEach((el) => {
    el.removeAttribute('data-xhs-typo-hidden-comment');
  });
  doc.querySelectorAll(`[data-xhs-typo-is-author]`).forEach((el) => {
    el.removeAttribute('data-xhs-typo-is-author');
  });
  doc.querySelectorAll(`.${BANNER_CLASS}`).forEach((el) => el.remove());
}
function syncCommentAuthorFilter(config, doc = document) {
  if (!config.enabled) {
    clearCommentAuthorFilter(doc);
    return;
  }

  const containers = doc.querySelectorAll('#noteContainer.note-container');
  containers.forEach((noteContainer) => {
    const commentsContainer = noteContainer.querySelector('.comments-container');
    if (!commentsContainer) return;

    const authorInfo = getNoteAuthorInfo(noteContainer);
    const parentComments = commentsContainer.querySelectorAll('.list-container > .parent-comment');
    let authorThreadCount = 0;

    parentComments.forEach((parent) => {
      const topItem = parent.querySelector(':scope > .comment-item');
      const subItems = Array.from(
        parent.querySelectorAll(':scope > .reply-container .comment-item-sub')
      );

      const isTopAuthor = isAuthorCommentElement(topItem, authorInfo);
      if (topItem) {
        if (isTopAuthor) topItem.setAttribute('data-xhs-typo-is-author', '1');
        else topItem.removeAttribute('data-xhs-typo-is-author');
      }

      let hasSubAuthor = false;
      subItems.forEach((sub) => {
        const isSubAuthor = isAuthorCommentElement(sub, authorInfo);
        if (isSubAuthor) {
          hasSubAuthor = true;
          sub.setAttribute('data-xhs-typo-is-author', '1');
        } else {
          sub.removeAttribute('data-xhs-typo-is-author');
        }
      });

      if (config.onlyAuthorComments) {
        if (!isTopAuthor && !hasSubAuthor) {
          parent.setAttribute('data-xhs-typo-hidden-comment', '1');
        } else {
          authorThreadCount += 1;
          parent.removeAttribute('data-xhs-typo-hidden-comment');
          // Keep topItem visible as question context, hide non-author sub-replies if top wasn't author
          subItems.forEach((sub) => {
            if (!isTopAuthor && !sub.hasAttribute('data-xhs-typo-is-author')) {
              sub.setAttribute('data-xhs-typo-hidden-comment', '1');
            } else {
              sub.removeAttribute('data-xhs-typo-hidden-comment');
            }
          });
        }
      } else {
        parent.removeAttribute('data-xhs-typo-hidden-comment');
        subItems.forEach((sub) => sub.removeAttribute('data-xhs-typo-hidden-comment'));
      }
    });

    const existingBanner = commentsContainer.querySelector(`.${BANNER_CLASS}`);
    if (config.onlyAuthorComments) {
      const text =
        authorThreadCount > 0
          ? `已开启「只看作者」：当前已加载评论中共有 ${authorThreadCount} 组作者相关发言`
          : '已开启「只看作者」：当前已加载评论中暂无作者发言（向下滚动可继续加载更多）';
      if (existingBanner) {
        if (existingBanner.textContent !== text) {
          existingBanner.textContent = text;
        }
      } else {
        const banner = doc.createElement('div');
        banner.className = BANNER_CLASS;
        banner.textContent = text;
        const totalEl = commentsContainer.querySelector('.total');
        if (totalEl) {
          totalEl.insertAdjacentElement('afterend', banner);
        } else {
          commentsContainer.prepend(banner);
        }
      }
    } else if (existingBanner) {
      existingBanner.remove();
    }
  });
}


// --- shared/shareShortcuts.js ---
/**
 * Xiaohongshu Share & Send Shortcuts:
 * 1. In .share-popup-container: Ctrl+Enter triggers "发送" (toggleable, default ON).
 * 2. In comment editor (#content-textarea / .engage-bar / .comments-container): Enter triggers "发送"
 *    (toggleable, default ON; Shift+Enter stays newline; ignores IME composition).
 * 3. Quick-Share to Contact: Alt+1..Alt+4 opens "分享至", selects the configured friend (by name or index),
 *    and optionally auto-clicks "发送".
 * 4. Shortcut self-check helpers (internal conflict check + event matching).
 */

const SEND_BUTTON_SELECTORS = [
  'body > div.share-popup-container > div > div.xhs-note-share-popup-footer > div.xhs-note-share-popup-footer-action > button',
  '.xhs-note-share-popup-footer-action button.xhs-note-share-popup-footer-btn',
  '.share-popup-container button[class*="footer-btn"]',
  '[data-v-0d218a15].xhs-note-share-popup-footer-btn',
];

const RESERVED_ACTION_LABELS = new Set(['分享至', '私信好友', '复制链接', '扫码分享']);

let toastTimer = null;
function showShareToast(text, doc = document) {
  if (!doc || !doc.body) return;
  const existing = doc.getElementById('xhs-typo-share-toast');
  if (existing) existing.remove();

  const toast = doc.createElement('div');
  toast.id = 'xhs-typo-share-toast';
  toast.textContent = text;
  toast.style.cssText = [
    'position: fixed',
    'top: 24px',
    'left: 50%',
    'transform: translateX(-50%)',
    'background: rgba(24, 24, 28, 0.88)',
    'color: #fff',
    'padding: 9px 18px',
    'border-radius: 999px',
    'font-size: 13px',
    'font-weight: 500',
    'z-index: 2147483647',
    'box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22)',
    'pointer-events: none',
    'transition: opacity 0.25s ease',
  ].join(';');

  doc.body.appendChild(toast);
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 260);
  }, 1600);
}

function isElementVisible(el) {
  if (!el) return false;
  const style = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
  if (el.style?.display === 'none' || style?.display === 'none') return false;
  if (el.style?.visibility === 'hidden' || style?.visibility === 'hidden') return false;
  if (style?.opacity === '0') return false;
  if (el.offsetParent === null && style?.position !== 'fixed') return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}
function findSendButton(doc = document) {
  for (const selector of SEND_BUTTON_SELECTORS) {
    try {
      const el = doc.querySelector(selector);
      if (el) return el;
    } catch {
      // ignore invalid selector
    }
  }

  const popup = doc.querySelector('.share-popup-container');
  if (popup) {
    const buttons = popup.querySelectorAll('button');
    for (const btn of buttons) {
      if ((btn.textContent || '').trim() === '发送') return btn;
    }
  }
  return null;
}
function triggerShareSend(config, doc = document) {
  if (!config.shareSendEnabled) return false;
  const btn = findSendButton(doc);
  if (!btn || btn.disabled || !isElementVisible(btn)) {
    return false;
  }
  btn.click();
  if (config.shareShowToast) {
    showShareToast('已触发好友分享发送 (Ctrl+Enter)', doc);
  }
  return true;
}

const COMMENT_EDITOR_SELECTORS = [
  '#content-textarea',
  '.engage-bar .content-edit',
  '.engage-bar [contenteditable="true"]',
  '.engage-bar textarea',
  '.input-box [contenteditable="true"]',
  '.input-box textarea',
  '.comments-container [contenteditable="true"]',
  '.comments-container textarea',
  '.reply-input [contenteditable="true"]',
  '.reply-input textarea',
  '.comment-input [contenteditable="true"]',
  '.comment-input textarea',
];

const COMMENT_SEND_BUTTON_SELECTORS = [
  'button.btn.submit',
  'button.submit',
  'button[class*="submit"]',
  'button[class*="send"]',
];
function getEventPrimaryTarget(e, doc = document) {
  const pathTarget =
    typeof e?.composedPath === 'function' ? e.composedPath()[0] : null;
  return pathTarget || e?.target || doc?.activeElement || null;
}

function isInOwnUiOrSharePopup(el) {
  if (!el || typeof el.closest !== 'function') return false;
  return Boolean(
    el.closest('#xhs-typo-helper-host') ||
      el.closest('.share-popup-container') ||
      el.closest('.xhs-note-share-popup')
  );
}
function getCommentEditorTarget(e, doc = document) {
  const candidates = [
    typeof e?.composedPath === 'function' ? e.composedPath()[0] : null,
    e?.target,
    doc?.activeElement,
  ];
  for (const el of candidates) {
    if (!el || !el.tagName) continue;
    if (isInOwnUiOrSharePopup(el)) continue;

    const tag = el.tagName.toUpperCase();
    const editable =
      tag === 'TEXTAREA' ||
      el.isContentEditable ||
      el.getAttribute?.('contenteditable') === 'true';
    if (!editable) continue;

    if (typeof el.matches === 'function') {
      for (const sel of COMMENT_EDITOR_SELECTORS) {
        try {
          if (el.matches(sel)) return el;
        } catch {
          // ignore
        }
      }
    }
    if (el.id === 'content-textarea') return el;

    if (typeof el.closest === 'function') {
      const matchedParent = el.closest(
        '.engage-bar-container, .engage-bar, .input-box, .comments-container, .reply-input, .comment-input'
      );
      if (matchedParent && !isInOwnUiOrSharePopup(matchedParent)) {
        return el;
      }
      const editableHost = el.closest('#content-textarea, [contenteditable="true"]');
      if (
        editableHost &&
        !isInOwnUiOrSharePopup(editableHost) &&
        editableHost.closest(
          '.engage-bar-container, .engage-bar, .input-box, .comments-container, .reply-input, .comment-input'
        )
      ) {
        return editableHost;
      }
    }
  }
  return null;
}

function isButtonEffectivelyDisabled(btn) {
  if (!btn) return true;
  if (btn.disabled) return true;
  if (btn.getAttribute?.('aria-disabled') === 'true') return true;
  if (btn.classList?.contains('disabled') || btn.classList?.contains('gray')) return true;
  return false;
}

function editorHasCommentContent(el) {
  if (!el) return false;
  const tag = (el.tagName || '').toUpperCase();
  if (tag === 'TEXTAREA' || tag === 'INPUT') {
    return Boolean((el.value || '').trim());
  }
  if ((el.textContent || '').trim()) return true;
  if (typeof el.querySelector === 'function' && el.querySelector('img')) return true;
  return false;
}
function findCommentSendButton(targetEl, doc = document) {
  const scopes = [];
  if (targetEl && typeof targetEl.closest === 'function') {
    const nearScope = targetEl.closest(
      '.engage-bar-container, .engage-bar, .input-box, .reply-input, .comment-input, .comments-container'
    );
    if (nearScope) scopes.push(nearScope);
  }
  if (doc?.querySelector) {
    const noteEngage = doc.querySelector('#noteContainer .engage-bar, #noteContainer .input-box');
    if (noteEngage && !scopes.includes(noteEngage)) scopes.push(noteEngage);
  }

  for (const scope of scopes) {
    for (const sel of COMMENT_SEND_BUTTON_SELECTORS) {
      try {
        const candidates = scope.querySelectorAll(sel);
        for (const btn of candidates) {
          if (isInOwnUiOrSharePopup(btn)) continue;
          if (!isElementVisible(btn)) continue;
          return btn;
        }
      } catch {
        // ignore
      }
    }
    const buttons = scope.querySelectorAll('button');
    for (const btn of buttons) {
      if (isInOwnUiOrSharePopup(btn)) continue;
      if (!isElementVisible(btn)) continue;
      const text = (btn.textContent || '').trim();
      if (text === '发送' || text === '发布') return btn;
    }
  }
  return null;
}
function triggerCommentSend(config, targetEl, doc = document) {
  if (!config.commentSendEnabled) return false;
  if (!editorHasCommentContent(targetEl)) return false;
  const btn = findCommentSendButton(targetEl, doc);
  if (!btn || isButtonEffectivelyDisabled(btn)) return false;
  btn.click();
  if (config.shareShowToast) {
    showShareToast('已触发评论发送 (Enter)', doc);
  }
  return true;
}
function findShareToPopover(doc = document) {
  if (!doc || !doc.body) return null;

  // Primary: verified live Xiaohongshu share popup class
  const nativePopups = doc.querySelectorAll('.share-popup-container .xhs-note-share-popup, .xhs-note-share-popup');
  for (const pop of nativePopups) {
    if (isElementVisible(pop)) return pop;
  }

  // Fallback: text-anchored search for mock/future DOM versions
  const candidates = doc.body.querySelectorAll('div, section');
  let best = null;
  let bestScore = Infinity;

  for (const el of candidates) {
    if (el.id === 'xhs-typo-helper-host' || el.id === 'noteContainer') continue;
    if (el.closest && el.closest('#xhs-typo-helper-host')) continue;

    const text = el.textContent || '';
    if (text.length > 4000 || !text.includes('分享至')) continue;
    if (!text.includes('复制链接') && !text.includes('私信好友') && !text.includes('发送给')) continue;
    if (!isElementVisible(el)) continue;

    const rect = el.getBoundingClientRect();
    if (rect.height < 80 || rect.width < 120) continue;

    // Prefer the deepest/tightest container holding the popover
    const score = text.length;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}
function extractShareContacts(popover) {
  if (!popover) return [];

  // Primary: verified live Xiaohongshu contact item structure
  const nativeItems = popover.querySelectorAll('.xhs-note-share-popup-contact-item');
  if (nativeItems.length > 0) {
    const contacts = [];
    nativeItems.forEach((item) => {
      if (!isElementVisible(item)) return;
      if (item.querySelector('.xhs-note-share-popup-avatar-more')) return;
      const nameEl = item.querySelector('.xhs-note-share-popup-contact-name');
      const name = (nameEl?.textContent || item.textContent || '').trim().replace(/\s+/g, ' ');
      if (!name || name === '查看更多') return;
      contacts.push({ el: item, name, index: contacts.length + 1 });
    });
    if (contacts.length > 0) return contacts;
  }

  // Fallback: structural img + nickname tile search
  const rawMatches = [];
  const allEls = popover.querySelectorAll('div, li, a, button');

  for (const el of allEls) {
    if (!isElementVisible(el)) continue;
    const img = el.querySelector('img');
    if (!img) continue;

    const name = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (!name || name.length > 40) continue;
    if (
      RESERVED_ACTION_LABELS.has(name) ||
      name.includes('分享至') ||
      name.includes('复制链接') ||
      name.includes('私信好友') ||
      name.includes('扫码分享')
    ) {
      continue;
    }

    const rect = el.getBoundingClientRect();
    if (rect.height > 150 || rect.width > 180) continue;

    rawMatches.push({ el, name });
  }

  // Keep only innermost contact tiles (exclude wrappers that contain another matched tile)
  const contacts = rawMatches.filter(
    (candidate) => !rawMatches.some((other) => other.el !== candidate.el && candidate.el.contains(other.el))
  );

  return contacts.map((item, idx) => ({
    el: item.el,
    name: item.name,
    index: idx + 1,
  }));
}
function matchShareContact(contacts, slot) {
  if (!contacts || contacts.length === 0 || !slot) return null;

  if (slot.matchMode === 'index') {
    const pos = Math.max(1, parseInt(slot.targetValue, 10) || 1);
    return contacts[pos - 1] || null;
  }

  const target = (slot.targetValue || '').trim();
  if (!target) return null;

  const exact = contacts.find((c) => c.name === target);
  if (exact) return exact;

  const lower = target.toLowerCase();
  return contacts.find((c) => c.name.toLowerCase().includes(lower)) || null;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor(fn, timeoutMs = 1500, intervalMs = 60) {
  const start = Date.now();
  while (Date.now() - start <= timeoutMs) {
    const result = fn();
    if (result) return result;
    await sleep(intervalMs);
  }
  return null;
}

function clickShareTrigger(doc) {
  const wrapper =
    doc.querySelector('#noteContainer .engage-bar .share-wrapper') ||
    doc.querySelector('#noteContainer .share-wrapper') ||
    doc.querySelector('.engage-bar .share-wrapper');

  if (!wrapper) return false;
  // Verified live target: .share-icon-container inside .share-wrapper opens .share-popup-container
  const target =
    wrapper.querySelector('.share-icon-container, button, [role="button"], .share-icon') || wrapper;

  wrapper.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
  if (target !== wrapper) {
    target.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
  }
  target.click();
  return true;
}

let shareFlowRunning = false;
async function runQuickShareSlot(slot, config, doc = document) {
  if (shareFlowRunning) return false;
  shareFlowRunning = true;

  try {
    const noteContainer = doc.querySelector('#noteContainer.note-container');
    if (!noteContainer) {
      if (config.shareShowToast) showShareToast('请先打开一篇笔记再使用快捷分享', doc);
      return false;
    }

    let popover = findShareToPopover(doc);
    if (!popover) {
      const clicked = clickShareTrigger(doc);
      if (!clicked) {
        if (config.shareShowToast) showShareToast('未找到当前笔记的分享按钮', doc);
        return false;
      }
      popover = await waitFor(() => findShareToPopover(doc), 1500, 60);
    }

    if (!popover) {
      if (config.shareShowToast) showShareToast('未能打开「分享至」面板，请先手动点一次分享', doc);
      return false;
    }

    const contacts = await waitFor(() => {
      const list = extractShareContacts(popover);
      return list.length > 0 ? list : null;
    }, 1200, 60);

    if (!contacts) {
      if (config.shareShowToast) showShareToast('「分享至」面板内未检测到好友头像', doc);
      return false;
    }

    const matched = matchShareContact(contacts, slot);
    if (!matched) {
      const desc = slot.matchMode === 'index' ? `第 ${slot.targetValue} 位` : slot.targetValue || '未设置';
      if (config.shareShowToast) showShareToast(`未找到分享目标：${desc}`, doc);
      return false;
    }

    // Avoid deselecting if the contact is already highlighted as selected
    if (!matched.el.classList.contains('xhs-note-share-popup-contact-item--selected')) {
      matched.el.click();
    }

    if (config.shareAutoConfirmSend) {
      const sendBtn = await waitFor(() => {
        const btn = findSendButton(doc);
        return btn && !btn.disabled && isElementVisible(btn) ? btn : null;
      }, 2200, 60);

      if (sendBtn) {
        sendBtn.click();
        if (config.shareShowToast) showShareToast(`已快捷分享给「${matched.name}」`, doc);
        return true;
      }
      if (config.shareShowToast) showShareToast(`已选中「${matched.name}」，请手动确认发送`, doc);
      return true;
    }

    if (config.shareShowToast) {
      showShareToast(
        `已选中「${matched.name}」${config.shareSendEnabled && config.shareSendBindCtrlEnter ? '，按 Ctrl+Enter 即可发送' : ''}`,
        doc
      );
    }
    return true;
  } finally {
    shareFlowRunning = false;
  }
}
function collectShareContactNames(doc = document) {
  const popover = findShareToPopover(doc);
  if (!popover) return [];
  const seen = new Set();
  const names = [];
  extractShareContacts(popover).forEach((c) => {
    const name = (c?.name || '').trim();
    if (!name || seen.has(name)) return;
    seen.add(name);
    names.push(name);
  });
  return names;
}

/**
 * Start watching the page for Xiaohongshu's "分享至" popover so users can click
 * "探测" first and then open the share panel without click-away closing it.
 */
function startShareContactProbe({
  doc = document,
  timeoutMs = 30000,
  settleMs = 200,
  pollIntervalMs = 250,
  onTick,
  onSuccess,
  onTimeout,
  onCancel,
} = {}) {
  let active = true;
  let settled = false;
  let observer = null;
  let pollTimer = null;
  let settleTimer = null;
  let timeoutTimer = null;
  const startedAt = Date.now();

  function cleanup() {
    active = false;
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      timeoutTimer = null;
    }
  }

  function finishWithNames(names) {
    if (!active || settled) return;
    settled = true;
    cleanup();
    onSuccess?.(names);
  }

  function checkOnce() {
    if (!active || settled) return false;
    const names = collectShareContactNames(doc);
    if (names.length === 0) return false;

    if (!settleTimer) {
      if (settleMs <= 0) {
        finishWithNames(names);
      } else {
        settleTimer = setTimeout(() => {
          settleTimer = null;
          if (!active || settled) return;
          const latest = collectShareContactNames(doc);
          finishWithNames(latest.length > 0 ? latest : names);
        }, settleMs);
      }
    }
    return true;
  }

  // Immediate check in case the popover is already visible
  if (checkOnce()) {
    return {
      isActive: () => active,
      cancel: () => {
        if (!active) return;
        cleanup();
        onCancel?.();
      },
    };
  }

  if (typeof MutationObserver === 'function' && doc?.body) {
    observer = new MutationObserver(() => {
      checkOnce();
    });
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden'],
    });
  }

  pollTimer = setInterval(() => {
    if (!active || settled) return;
    const remainingSec = Math.max(0, Math.ceil((timeoutMs - (Date.now() - startedAt)) / 1000));
    onTick?.(remainingSec);
    checkOnce();
  }, pollIntervalMs);

  timeoutTimer = setTimeout(() => {
    if (!active || settled) return;
    cleanup();
    onTimeout?.();
  }, timeoutMs);

  onTick?.(Math.ceil(timeoutMs / 1000));

  return {
    isActive: () => active,
    cancel: () => {
      if (!active) return;
      cleanup();
      onCancel?.();
    },
  };
}

const NON_TEXT_INPUT_TYPES = new Set([
  'range',
  'checkbox',
  'radio',
  'button',
  'submit',
  'reset',
  'color',
  'file',
]);
function isEditableEventTarget(e, doc = document) {
  const pathTarget =
    typeof e.composedPath === 'function' ? e.composedPath()[0] : null;
  const candidates = [pathTarget, e.target, doc?.activeElement];
  for (const el of candidates) {
    if (!el || !el.tagName) continue;
    const tag = el.tagName.toUpperCase();
    if (tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
      return true;
    }
    if (tag === 'INPUT') {
      const inputType = String(el.type || el.getAttribute?.('type') || '').toLowerCase();
      if (!NON_TEXT_INPUT_TYPES.has(inputType)) {
        return true;
      }
    }
  }
  return false;
}
function isEnterKeyEvent(e) {
  return e?.key === 'Enter' || e?.code === 'Enter' || e?.code === 'NumpadEnter';
}
function resolveAltLetterKey(e) {
  if (!e?.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return '';
  const key = typeof e.key === 'string' ? e.key.toLowerCase() : '';
  if (key === 'r' || key === 'p' || key === 'w' || key === 'm') return key;
  const code = typeof e.code === 'string' ? e.code : '';
  if (code === 'KeyR') return 'r';
  if (code === 'KeyP') return 'p';
  if (code === 'KeyW') return 'w';
  if (code === 'KeyM') return 'm';
  return '';
}
function resolveAltDigitKey(e) {
  if (!e?.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return '';
  if (e.key >= '1' && e.key <= '4') return e.key;
  const match = /^Digit([1-4])$/.exec(e.code || '');
  return match ? match[1] : '';
}
const SHORTCUT_CHECK_ITEMS = [
  { id: 'Alt+R', label: 'Alt + R', desc: '排版总开关' },
  { id: 'Alt+P', label: 'Alt + P', desc: '纯享文字模式' },
  { id: 'Alt+W', label: 'Alt + W', desc: '只看作者评论' },
  { id: 'Alt+M', label: 'Alt + M', desc: '视频声音开关' },
  { id: 'Alt+1', label: 'Alt + 1', desc: '快捷分享槽位 1' },
  { id: 'Alt+2', label: 'Alt + 2', desc: '快捷分享槽位 2' },
  { id: 'Alt+3', label: 'Alt + 3', desc: '快捷分享槽位 3' },
  { id: 'Alt+4', label: 'Alt + 4', desc: '快捷分享槽位 4' },
  { id: 'Ctrl+Enter', label: 'Ctrl + Enter', desc: '分享好友发送' },
  { id: 'Enter', label: 'Enter', desc: '评论区确认发送' },
];
function matchPluginShortcut(e) {
  const altLetter = resolveAltLetterKey(e);
  if (altLetter) {
    return `Alt+${altLetter.toUpperCase()}`;
  }
  const altDigit = resolveAltDigitKey(e);
  if (altDigit) {
    return `Alt+${altDigit}`;
  }
  if (isEnterKeyEvent(e)) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
      return 'Ctrl+Enter';
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      return 'Enter';
    }
  }
  return '';
}
function detectInternalShortcutConflicts(config) {
  const conflicts = [];
  const seenHotkeys = new Set();
  const reserved = new Set(['Alt+R', 'Alt+P', 'Alt+W', 'Alt+M']);
  (config?.shareQuickSlots || []).forEach((slot) => {
    if (!slot?.enabled || !slot?.hotkey) return;
    if (reserved.has(slot.hotkey)) {
      conflicts.push(`分享槽位快捷键 ${slot.hotkey} 与排版核心快捷键冲突。`);
    }
    if (seenHotkeys.has(slot.hotkey)) {
      conflicts.push(`存在重复启用的分享快捷键：${slot.hotkey}。`);
    }
    seenHotkeys.add(slot.hotkey);
  });
  return conflicts;
}
function handleShareKeydown(e, getConfig, doc = document) {
  if (e.isComposing || e.repeat) return;
  const config = getConfig();
  const isInput = isEditableEventTarget(e, doc);

  // 1. Ctrl+Enter to trigger "发送" in .share-popup-container (only Ctrl+Enter supported)
  const popup = doc.querySelector('.share-popup-container');
  const sharePopupVisible = Boolean(popup && isElementVisible(popup));
  if (sharePopupVisible) {
    const isEnter = isEnterKeyEvent(e);
    const isCtrlEnter = isEnter && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey;
    if (config.shareSendEnabled && config.shareSendBindCtrlEnter && isCtrlEnter) {
      e.preventDefault();
      e.stopPropagation();
      triggerShareSend(config, doc);
      return;
    }
    // Never hijack plain Enter for comments while the share popup is open
    if (isEnter && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
      return;
    }
  }

  // 2. Plain Enter in Xiaohongshu comment box triggers comment "发送" (Shift+Enter stays newline)
  if (
    config.commentSendEnabled &&
    isEnterKeyEvent(e) &&
    !e.shiftKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.metaKey
  ) {
    const commentEditor = getCommentEditorTarget(e, doc);
    if (commentEditor) {
      const sent = triggerCommentSend(config, commentEditor, doc);
      if (sent) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
  }

  // 3. Alt + 1..4 Quick-Share to Contact
  if (!config.shareQuickEnabled) return;
  if (isInput) return;

  const digit = resolveAltDigitKey(e);
  if (digit) {
    const hotkey = `Alt+${digit}`;
    const slot = (config.shareQuickSlots || []).find((s) => s.enabled && s.hotkey === hotkey);
    if (slot) {
      e.preventDefault();
      e.stopPropagation();
      runQuickShareSlot(slot, config, doc);
    }
  }
}


// --- shared/videoAudio.js ---
/**
 * One-click video sound control for Xiaohongshu video notes:
 * Supports both ByteDance xgplayer (.xgplayer.xgplayer-volume-muted + xg-volume > xg-icon)
 * and native HTMLVideoElement (#noteContainer video#video-track).
 */
function findActiveVideos(doc = document) {
  if (!doc) return [];
  const inModal = Array.from(doc.querySelectorAll('#noteContainer video'));
  if (inModal.length > 0) return inModal;
  return Array.from(doc.querySelectorAll('video#video-track'));
}
function findXgPlayerControl(doc = document) {
  if (!doc) return null;
  const player =
    doc.querySelector('#noteContainer .xgplayer') ||
    doc.querySelector('.xgplayer');
  if (!player) return null;
  const icon =
    player.querySelector('.xgplayer-volume .xgplayer-icon') ||
    player.querySelector('xg-volume xg-icon') ||
    player.querySelector('.xgplayer-volume');
  return {
    player,
    icon,
    isMuted: player.classList.contains('xgplayer-volume-muted'),
  };
}
function getActiveMediaAnchor(doc = document) {
  const xg = findXgPlayerControl(doc);
  if (xg?.player) return xg.player;
  const videos = findActiveVideos(doc);
  return videos[0] || null;
}
function applyVideoSoundMode(mode, doc = document) {
  if (!mode || mode === 'native') return 0;
  const shouldMute = mode === 'muted';

  const xg = findXgPlayerControl(doc);
  if (xg && xg.icon) {
    if (xg.isMuted !== shouldMute) {
      xg.icon.click();
    }
    return 1;
  }

  const videos = findActiveVideos(doc);
  videos.forEach((video) => {
    if (!shouldMute && video.volume === 0) {
      video.volume = 0.8;
    }
    if (video.muted !== shouldMute) {
      video.muted = shouldMute;
      video.dispatchEvent(new Event('volumechange', { bubbles: true }));
    }
  });
  return videos.length;
}
function getEffectiveVideoMuted(config, doc = document) {
  if (config.videoSoundMode === 'muted') return true;
  if (config.videoSoundMode === 'unmuted') return false;
  const xg = findXgPlayerControl(doc);
  if (xg) return xg.isMuted;
  const videos = findActiveVideos(doc);
  return videos.length > 0 ? Boolean(videos[0].muted) : false;
}
function toggleVideoSound(config, doc = document) {
  const xg = findXgPlayerControl(doc);
  const videos = findActiveVideos(doc);
  const currentlyMuted = xg
    ? xg.isMuted
    : videos.length > 0
      ? Boolean(videos[0].muted)
      : config.videoSoundMode === 'muted';

  const nextMuted = !currentlyMuted;
  const nextMode = nextMuted ? 'muted' : 'unmuted';

  applyVideoSoundMode(nextMode, doc);
  return {
    nextMode,
    muted: nextMuted,
    hasVideo: Boolean(xg || videos.length > 0),
  };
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


// --- shared/panelUI.js ---
/**
 * Shadow-DOM floating trigger button (FAB) & draggable typography control panel.
 * Shared identically between Tampermonkey userscript and Chrome/Edge MV3 extension.
 */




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
function createFloatingUI({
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


// --- shared/onboarding.js ---
/**
 * Interactive step-by-step Onboarding Guide for Xiaohongshu Typography Helper (Guided Edition).
 * Guides users to perform real actions while allowing them to skip any step or skip the whole tour.
 */
const ONBOARDING_STEPS = [
  {
    id: 'open-panel',
    title: '打开排版设置面板',
    description: '请点击右下角的「Aa 排版」按钮，展开所有排版与快捷键控制面板。',
    waitText: '等待操作：点击右下角「Aa 排版」按钮',
    doneText: '太棒了！控制面板已打开，准备下一步…',
    targetSelector: '.fab',
    requirePanelOpen: false,
    checkAction: (action) => action === 'panel-opened',
  },
  {
    id: 'adjust-typography',
    title: '调节字体大小与舒适度',
    description: '点击顶部「大字护眼」预设，或拖动一次「正文字体大小 / 行距」滑块，实时感受排版变化。',
    waitText: '等待操作：点击任意预设或拖动字号/行距滑块',
    doneText: '已生效！文字已经变得更清晰舒展了。',
    targetSelector: '.presets',
    requirePanelOpen: true,
    ensureTab: 'note',
    checkAction: (action) =>
      action === 'preset-applied' ||
      action === 'note-typography-changed',
  },
  {
    id: 'focus-or-author',
    title: '试试「纯享文字」或「只看作者」',
    description: '开启「纯享文字模式」(快捷键 Alt+P) 隐藏左图专心读长文，或切到「评论」开启「只看作者」(Alt+W)。',
    waitText: '等待操作：切换纯享模式、只看作者，或使用 Alt+P / Alt+W',
    doneText: '很棒！阅读聚焦与评论筛选已掌握。',
    targetSelector: '[data-bind="pureTextMode"]',
    requirePanelOpen: true,
    checkAction: (action) =>
      action === 'pure-text-toggled' ||
      action === 'author-filter-toggled',
  },
  {
    id: 'fonts-and-save',
    title: '查看本机字体 & 保存我的方案',
    description: '切到「字体栏宽」查看本机字体与字重调节，或点击顶部「+ 保存方案 1」保存当前配置（最多 3 个）。',
    waitText: '等待操作：切到「字体栏宽」标签页，或点击「+ 保存方案」',
    doneText: '收到！你随时可以从顶部一键切换保存的方案。',
    targetSelector: '.saved-slots',
    requirePanelOpen: true,
    checkAction: (action) =>
      action === 'tab-font' ||
      action === 'profile-saved',
  },
  {
    id: 'video-and-share',
    title: '一键开关视频声音 & 快捷分享',
    description: '点击右下角「🔊 视频声音」按钮（或按 Alt+M）随时静音/开声；切到「分享」页还能绑定 Alt+1~4 好友快捷键（Beta）。',
    waitText: '等待操作：点一次视频声音按钮 (Alt+M) 或切到「分享」页，也可直接点完成',
    doneText: '全部引导完成！祝你在小红书阅读愉快。',
    targetSelector: '.sound-fab',
    requirePanelOpen: false,
    checkAction: (action) =>
      action === 'video-sound-toggled' ||
      action === 'tab-share',
  },
];
function createTourState(totalSteps = ONBOARDING_STEPS.length) {
  return {
    active: false,
    stepIndex: 0,
    statuses: Array(totalSteps).fill('pending'), // 'pending' | 'done' | 'skipped'
  };
}
function markTourStepStatus(state, index, status) {
  const nextStatuses = state.statuses.slice();
  if (index >= 0 && index < nextStatuses.length) {
    nextStatuses[index] = status;
  }
  return { ...state, statuses: nextStatuses };
}

const TOUR_CSS = `
.tour-card {
  position: fixed;
  left: 22px;
  bottom: 22px;
  z-index: 2147483646;
  width: 344px;
  max-width: calc(100vw - 44px);
  background: #ffffff;
  border: 1.5px solid rgba(255, 36, 66, 0.32);
  border-radius: 16px;
  box-shadow: 0 16px 44px rgba(0, 0, 0, 0.22);
  padding: 14px 16px;
  color: #222;
  font-size: 13px;
  display: none;
  flex-direction: column;
  gap: 10px;
}

.tour-card.is-open {
  display: flex;
}

.tour-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tour-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  color: #ff2442;
  background: #fff3f5;
  padding: 3px 9px;
  border-radius: 999px;
}

.tour-skip-all {
  border: none;
  background: transparent;
  color: #888;
  font-size: 11.5px;
  cursor: pointer;
  padding: 2px 4px;
}

.tour-skip-all:hover {
  color: #222;
  text-decoration: underline;
}

.tour-dots {
  display: flex;
  gap: 6px;
  align-items: center;
}

.tour-dot {
  flex: 1;
  height: 5px;
  border-radius: 999px;
  background: #e8eaef;
  transition: background 0.2s;
}

.tour-dot.is-current {
  background: #ff2442;
}

.tour-dot.is-done {
  background: #16a34a;
}

.tour-dot.is-skipped {
  background: #cbd5e1;
}

.tour-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #1f2329;
}

.tour-desc {
  font-size: 12.5px;
  line-height: 1.55;
  color: #4e5969;
}

.tour-status {
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 12px;
  background: #f7f8fa;
  color: #555;
  line-height: 1.4;
}

.tour-status.is-done {
  background: #ecfdf3;
  color: #15803d;
  font-weight: 600;
}

.tour-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 2px;
}

.tour-actions-right {
  display: flex;
  gap: 6px;
}

.tour-btn {
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background: #fff;
  color: #333;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.tour-btn:hover:not(:disabled) {
  border-color: #ff2442;
  color: #ff2442;
}

.tour-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tour-btn-skip {
  border-color: transparent;
  background: #f4f5f7;
  color: #555;
}

.tour-btn-primary {
  background: #ff2442;
  border-color: #ff2442;
  color: #fff;
}

.tour-btn-primary:hover:not(:disabled) {
  background: #e61e3a;
  color: #fff;
}

.xhs-tour-highlight {
  outline: 2.5px solid #ff2442 !important;
  outline-offset: 2px !important;
  box-shadow: 0 0 0 5px rgba(255, 36, 66, 0.22) !important;
  transition: box-shadow 0.2s ease !important;
}
`;
function createOnboardingController({
  ui,
  updateConfig,
}) {
  const shadow = ui.shadow;

  const styleEl = document.createElement('style');
  styleEl.textContent = TOUR_CSS;
  shadow.appendChild(styleEl);

  const card = document.createElement('div');
  card.className = 'tour-card';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', '新手使用引导');
  card.innerHTML = `
    <div class="tour-top">
      <span class="tour-badge" data-tour="step-badge">新手引导 · 1/5</span>
      <button type="button" class="tour-skip-all" data-tour="skip-all">跳过全部引导</button>
    </div>
    <div class="tour-dots" data-tour="dots"></div>
    <div class="tour-title" data-tour="title"></div>
    <div class="tour-desc" data-tour="desc"></div>
    <div class="tour-status" data-tour="status"></div>
    <div class="tour-actions">
      <button type="button" class="tour-btn" data-tour="prev">上一步</button>
      <div class="tour-actions-right">
        <button type="button" class="tour-btn tour-btn-skip" data-tour="skip-step">跳过此步</button>
        <button type="button" class="tour-btn tour-btn-primary" data-tour="next">下一步</button>
      </div>
    </div>
  `;
  shadow.appendChild(card);

  const badgeEl = card.querySelector('[data-tour="step-badge"]');
  const dotsEl = card.querySelector('[data-tour="dots"]');
  const titleEl = card.querySelector('[data-tour="title"]');
  const descEl = card.querySelector('[data-tour="desc"]');
  const statusEl = card.querySelector('[data-tour="status"]');
  const prevBtn = card.querySelector('[data-tour="prev"]');
  const skipStepBtn = card.querySelector('[data-tour="skip-step"]');
  const nextBtn = card.querySelector('[data-tour="next"]');

  let state = createTourState();
  let autoAdvanceTimer = null;

  function clearHighlight() {
    shadow.querySelectorAll('.xhs-tour-highlight').forEach((el) => {
      el.classList.remove('xhs-tour-highlight');
    });
  }

  function clearAutoAdvance() {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function render() {
    clearHighlight();
    if (!state.active) {
      card.classList.remove('is-open');
      return;
    }

    const step = ONBOARDING_STEPS[state.stepIndex];
    const stepStatus = state.statuses[state.stepIndex];
    const isLast = state.stepIndex === ONBOARDING_STEPS.length - 1;

    if (step.requirePanelOpen) {
      ui.openPanel(step.ensureTab);
    }

    card.classList.add('is-open');
    badgeEl.textContent = `新手引导 · ${state.stepIndex + 1} / ${ONBOARDING_STEPS.length}`;
    titleEl.textContent = step.title;
    descEl.textContent = step.description;

    dotsEl.innerHTML = '';
    ONBOARDING_STEPS.forEach((_, idx) => {
      const dot = document.createElement('span');
      const st = state.statuses[idx];
      let cls = 'tour-dot';
      if (idx === state.stepIndex) cls += ' is-current';
      else if (st === 'done') cls += ' is-done';
      else if (st === 'skipped') cls += ' is-skipped';
      dot.className = cls;
      dotsEl.appendChild(dot);
    });

    if (stepStatus === 'done') {
      statusEl.className = 'tour-status is-done';
      statusEl.textContent = `✅ ${step.doneText}`;
    } else {
      statusEl.className = 'tour-status';
      statusEl.textContent = `⏳ ${step.waitText}`;
    }

    prevBtn.disabled = state.stepIndex === 0;
    skipStepBtn.style.display = isLast ? 'none' : 'inline-block';
    nextBtn.textContent = isLast ? '完成引导' : '下一步';

    if (step.targetSelector) {
      const target = shadow.querySelector(step.targetSelector);
      if (target) {
        target.classList.add('xhs-tour-highlight');
      }
    }
  }

  function finishTour() {
    clearAutoAdvance();
    state = { ...state, active: false };
    clearHighlight();
    card.classList.remove('is-open');
    updateConfig({ onboardingCompleted: true });
  }

  function goToStep(nextIndex) {
    clearAutoAdvance();
    if (nextIndex >= ONBOARDING_STEPS.length) {
      finishTour();
      return;
    }
    state = {
      ...state,
      stepIndex: Math.max(0, nextIndex),
    };
    render();
  }

  function startTour() {
    clearAutoAdvance();
    state = {
      ...createTourState(),
      active: true,
      stepIndex: 0,
    };
    render();
  }

  function notifyAction(actionName) {
    if (!state.active) return;
    const step = ONBOARDING_STEPS[state.stepIndex];
    if (!step || state.statuses[state.stepIndex] === 'done') return;

    if (step.checkAction(actionName)) {
      state = markTourStepStatus(state, state.stepIndex, 'done');
      render();
      clearAutoAdvance();
      if (state.stepIndex < ONBOARDING_STEPS.length - 1) {
        autoAdvanceTimer = setTimeout(() => {
          goToStep(state.stepIndex + 1);
        }, 950);
      }
    }
  }

  card.querySelector('[data-tour="skip-all"]').addEventListener('click', finishTour);
  prevBtn.addEventListener('click', () => goToStep(state.stepIndex - 1));
  skipStepBtn.addEventListener('click', () => {
    state = markTourStepStatus(state, state.stepIndex, 'skipped');
    goToStep(state.stepIndex + 1);
  });
  nextBtn.addEventListener('click', () => {
    if (state.stepIndex === ONBOARDING_STEPS.length - 1) {
      finishTour();
    } else {
      if (state.statuses[state.stepIndex] === 'pending') {
        state = markTourStepStatus(state, state.stepIndex, 'skipped');
      }
      goToStep(state.stepIndex + 1);
    }
  });

  return {
    startTour,
    finishTour,
    notifyAction,
    isActive: () => state.active,
  };
}


// --- shared/runtime.js ---
/**
 * Shared runtime bootstrap for both Tampermonkey Userscript and Chrome/Edge MV3 Extension.
 */









const STYLE_TAG_ID = 'xhs-typo-helper-style';
async function startTypographyRuntime(adapter) {
  let config = sanitizeConfig(await adapter.loadConfig());
  let localFontRecord = await loadLocalFontRecord();
  let ui = null;
  let tour = null;
  let rafPending = false;
  let saveTimer = null;
  let activeShareProbe = null;
  let shareProbeState = { active: false, remainingSec: 0, status: 'idle', message: '' };
  let lastAppliedVideoMode = config.videoSoundMode;
  let lastAppliedMediaAnchor = null;
  let shortcutProbeTimer = null;
  let shortcutProbeTickTimer = null;
  let shortcutProbeState = {
    active: false,
    remainingSec: 0,
    results: {},
    lastEventText: '',
  };

  function notifyShortcutProbeState(nextState) {
    shortcutProbeState = { ...shortcutProbeState, ...nextState };
    ui?.setShortcutProbeState?.(shortcutProbeState);
  }

  function stopShortcutProbe({ silent = false } = {}) {
    if (shortcutProbeTimer) {
      clearTimeout(shortcutProbeTimer);
      shortcutProbeTimer = null;
    }
    if (shortcutProbeTickTimer) {
      clearInterval(shortcutProbeTickTimer);
      shortcutProbeTickTimer = null;
    }
    if (!shortcutProbeState.active && silent) return;
    notifyShortcutProbeState({ active: false, remainingSec: 0 });
  }

  function startShortcutProbe({ timeoutMs = 60000 } = {}) {
    stopShortcutProbe({ silent: true });
    const startedAt = Date.now();
    notifyShortcutProbeState({
      active: true,
      remainingSec: Math.ceil(timeoutMs / 1000),
      results: {},
      lastEventText: '检测已开启：请逐个按下快捷键（插件会临时拦截，不会误发消息或静音）。',
    });

    shortcutProbeTickTimer = setInterval(() => {
      const rem = Math.max(0, Math.ceil((timeoutMs - (Date.now() - startedAt)) / 1000));
      notifyShortcutProbeState({ remainingSec: rem });
    }, 500);

    shortcutProbeTimer = setTimeout(() => {
      stopShortcutProbe({ silent: true });
      notifyShortcutProbeState({
        active: false,
        remainingSec: 0,
        lastEventText: '检测已自动结束：未点亮的组合键若刚才已按下，多半被系统或外部软件全局占用。',
      });
    }, timeoutMs);
  }

  function notifyShareProbeState(nextState) {
    shareProbeState = { ...shareProbeState, ...nextState };
    ui?.setShareProbeState?.(shareProbeState);
  }

  function cancelShareProbe({ silent = false } = {}) {
    if (activeShareProbe) {
      const probe = activeShareProbe;
      activeShareProbe = null;
      probe.cancel();
    }
    if (!silent) {
      notifyShareProbeState({
        active: false,
        remainingSec: 0,
        status: 'cancelled',
        message: '已停止好友探测。',
      });
    }
  }

  function startShareProbe({ timeoutMs = 30000 } = {}) {
    if (activeShareProbe) {
      cancelShareProbe({ silent: true });
    }

    const immediate = collectShareContactNames(document);
    if (immediate.length > 0) {
      updateConfig({ detectedShareContacts: immediate });
      notifyShareProbeState({
        active: false,
        remainingSec: 0,
        status: 'success',
        message: `已探测到 ${immediate.length} 位好友：点选上方/下方昵称绑定到快捷键后，点击「保存」即可。`,
      });
      showShareToast(`✅ 已探测到 ${immediate.length} 位好友，面板已刷新`, document);
      return immediate;
    }

    showShareToast('🔍 好友探测已开启：请去打开笔记左下角「分享」面板', document);
    notifyShareProbeState({
      active: true,
      remainingSec: Math.ceil(timeoutMs / 1000),
      status: 'probing',
      message: `正在探测中（${Math.ceil(timeoutMs / 1000)}s）：请直接去点击笔记「分享」图标打开好友面板…`,
    });

    activeShareProbe = startShareContactProbe({
      doc: document,
      timeoutMs,
      onTick: (remainingSec) => {
        notifyShareProbeState({
          active: true,
          remainingSec,
          status: 'probing',
          message: `正在探测中（${remainingSec}s）：请去点击笔记「分享」图标打开好友面板…`,
        });
      },
      onSuccess: (names) => {
        activeShareProbe = null;
        updateConfig({ detectedShareContacts: names });
        notifyShareProbeState({
          active: false,
          remainingSec: 0,
          status: 'success',
          message: `✅ 探测完成！已识别 ${names.length} 位好友，请选定快捷键槽位并点击「保存」。`,
        });
        showShareToast(`✅ 已探测到 ${names.length} 位好友，面板已刷新（记得点保存）`, document);
      },
      onTimeout: () => {
        activeShareProbe = null;
        notifyShareProbeState({
          active: false,
          remainingSec: 0,
          status: 'timeout',
          message: '探测超时（30s 内未检测到「分享至」好友面板），可随时重新点击「开始探测」。',
        });
        showShareToast('好友探测已超时，请重试', document);
      },
    });
    return [];
  }

  function ensureStyleTag() {
    let styleEl = document.getElementById(STYLE_TAG_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_TAG_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    return styleEl;
  }

  function syncVideoModeIfNeeded({ force = false } = {}) {
    const anchor = getActiveMediaAnchor(document);
    if (!anchor) return;
    if (config.videoSoundMode === 'native') {
      lastAppliedVideoMode = 'native';
      lastAppliedMediaAnchor = anchor;
      return;
    }
    if (!force && anchor === lastAppliedMediaAnchor && config.videoSoundMode === lastAppliedVideoMode) {
      return;
    }
    lastAppliedVideoMode = config.videoSoundMode;
    lastAppliedMediaAnchor = anchor;
    applyVideoSoundMode(config.videoSoundMode, document);
  }

  function applyStylesAndDom({ skipVideoApply = false } = {}) {
    const styleEl = ensureStyleTag();
    styleEl.textContent = buildNoteCss(config, {
      localFontDataUrl: localFontRecord?.dataUrl || '',
      localFontFormat: localFontRecord?.format || '',
    });
    syncFormattedDescriptions(config, document);
    syncCommentAuthorFilter(config, document);
    if (!skipVideoApply) {
      syncVideoModeIfNeeded({ force: true });
    }
  }

  function scheduleSync() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      syncFormattedDescriptions(config, document);
      syncCommentAuthorFilter(config, document);
      // Only re-apply video sound policy when a new video/player mounts (avoids Alt+M xgplayer toggle stutter)
      syncVideoModeIfNeeded({ force: false });
      if (!document.getElementById(STYLE_TAG_ID)) {
        applyStylesAndDom({ skipVideoApply: true });
      }
      if (ui && !ui.host.isConnected && document.body) {
        document.body.appendChild(ui.host);
      }
      if (ui) ui.syncVideoButton?.();
    });
  }

  function persistConfig() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      adapter.saveConfig(config);
    }, 80);
  }

  function updateConfig(patch, { persist = true, skipVideoApply = false } = {}) {
    const prevVideoMode = config.videoSoundMode;
    config = sanitizeConfig({ ...config, ...patch });
    const shouldSkipVideo = skipVideoApply || config.videoSoundMode === prevVideoMode;
    applyStylesAndDom({ skipVideoApply: shouldSkipVideo });
    if (ui) ui.syncUI();
    if (persist) persistConfig();
  }

  function resetConfig() {
    config = sanitizeConfig({ ...DEFAULT_CONFIG });
    lastAppliedVideoMode = config.videoSoundMode;
    lastAppliedMediaAnchor = getActiveMediaAnchor(document);
    applyStylesAndDom({ skipVideoApply: true });
    if (ui) ui.syncUI();
    adapter.saveConfig(config);
  }

  function handleToggleVideoSound() {
    const res = toggleVideoSound(config, document);
    lastAppliedVideoMode = res.nextMode;
    lastAppliedMediaAnchor = getActiveMediaAnchor(document);
    updateConfig({ videoSoundMode: res.nextMode }, { skipVideoApply: true });
    tour?.notifyAction('video-sound-toggled');
    const msg = res.muted
      ? '已静音视频声音 (Alt+M)'
      : '已开启视频声音 (Alt+M)';
    showShareToast(res.hasVideo ? msg : `${msg} · 打开视频笔记即生效`, document);
  }

  function mountUI() {
    if (ui || !document.body) return;
    ui = createFloatingUI({
      getConfig: () => config,
      updateConfig: (patch) => updateConfig(patch),
      resetConfig,
      onLocalFontChanged: async (record) => {
        localFontRecord = record;
        applyStylesAndDom();
      },
      onStartShareProbe: () => startShareProbe(),
      onCancelShareProbe: () => cancelShareProbe(),
      onScanShareContacts: () => collectShareContactNames(document),
      onToggleVideoSound: handleToggleVideoSound,
      onStartShortcutProbe: () => startShortcutProbe(),
      onStopShortcutProbe: () => stopShortcutProbe(),
      onUserAction: (action) => tour?.notifyAction(action),
      onRestartTour: () => tour?.startTour(),
    });
    document.body.appendChild(ui.host);
    ui.syncUI();

    tour = createOnboardingController({ ui, updateConfig });
    if (!config.onboardingCompleted) {
      setTimeout(() => tour.startTour(), 350);
    }
  }

  // Initial style apply as early as possible
  applyStylesAndDom();

  if (document.body) {
    mountUI();
  } else {
    document.addEventListener('DOMContentLoaded', mountUI, { once: true });
  }

  // Observe SPA route changes & note modal opening/switching
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      const target = m.target;
      if (
        target &&
        target.closest &&
        target.closest(
          '.xhs-typo-formatted, .xhs-typo-title-formatted, .xhs-typo-author-banner, #xhs-typo-share-toast, #xhs-typo-helper-host'
        )
      ) {
        return;
      }
      if (m.addedNodes?.length === 1 && m.addedNodes[0]?.id === 'xhs-typo-share-toast') {
        continue;
      }
      if (m.removedNodes?.length === 1 && m.removedNodes[0]?.id === 'xhs-typo-share-toast') {
        continue;
      }
    }
    scheduleSync();
  });

  const observeRoot = document.body || document.documentElement;
  observer.observe(observeRoot, { childList: true, subtree: true });

  // Keyboard shortcuts: live probe mode + share/comment send + Alt+1..4 / Alt+R / P / W / M
  window.addEventListener(
    'keydown',
    (e) => {
      if (shortcutProbeState.active) {
        if (e.key === 'Control' || e.key === 'Alt' || e.key === 'Shift' || e.key === 'Meta') {
          return;
        }
        const matchedId = matchPluginShortcut(e);
        if (matchedId) {
          const alreadyPrevented = Boolean(e.defaultPrevented);
          const isIme = Boolean(e.isComposing);
          const editable = isEditableEventTarget(e, document);
          const isEnterCombo = matchedId === 'Enter' || matchedId === 'Ctrl+Enter';
          let status = 'ok';
          let label = '已收到';
          if (alreadyPrevented) {
            status = 'blocked';
            label = '页内已拦截';
          } else if (isIme) {
            status = 'warn';
            label = '输入法占用';
          } else if (editable && !isEnterCombo) {
            status = 'warn';
            label = '焦点在输入框';
          }
          const nextResults = {
            ...shortcutProbeState.results,
            [matchedId]: {
              status,
              label,
              code: e.code || '',
              key: e.key || '',
            },
          };
          notifyShortcutProbeState({
            results: nextResults,
            lastEventText: `捕获到 ${matchedId}（key=${e.key}, code=${e.code || '无'}）→ ${label}`,
          });
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation?.();
        } else {
          notifyShortcutProbeState({
            lastEventText: `收到其他按键：key=${e.key}, code=${e.code || '无'}${e.altKey ? ' [Alt]' : ''}${e.ctrlKey ? ' [Ctrl]' : ''}`,
          });
        }
        return;
      }

      if (e.repeat) return;
      handleShareKeydown(e, () => config, document);
      if (e.defaultPrevented) return;
      if (isEditableEventTarget(e, document)) return;

      const altLetter = resolveAltLetterKey(e);
      if (!altLetter) return;

      if (altLetter === 'r') {
        e.preventDefault();
        const nextEnabled = !config.enabled;
        updateConfig({ enabled: nextEnabled });
        showShareToast(nextEnabled ? '已开启阅读排版优化' : '已暂停排版优化（原版样式）', document);
      } else if (altLetter === 'p') {
        e.preventDefault();
        const nextPure = !config.pureTextMode;
        updateConfig({ pureTextMode: nextPure, enabled: true });
        tour?.notifyAction('pure-text-toggled');
        if (nextPure && config.lockPanelWidth) {
          showShareToast('已开启「纯享文字模式」（关闭「不改变栏宽」后可隐藏左图并居中展宽）', document);
        } else {
          showShareToast(nextPure ? '已开启「纯享文字模式」' : '已关闭「纯享文字模式」', document);
        }
      } else if (altLetter === 'w') {
        e.preventDefault();
        const nextAuthor = !config.onlyAuthorComments;
        updateConfig({ onlyAuthorComments: nextAuthor, enabled: true });
        tour?.notifyAction('author-filter-toggled');
        showShareToast(nextAuthor ? '已开启「只看作者评论与回复」(Alt+W)' : '已关闭「只看作者」，显示全部评论', document);
      } else if (altLetter === 'm') {
        e.preventDefault();
        handleToggleVideoSound();
      }
    },
    true
  );

  // External config sync (e.g. from Chrome extension popup)
  if (typeof adapter.onExternalChange === 'function') {
    adapter.onExternalChange((nextRaw, action) => {
      if (action?.type === 'OPEN_PANEL') {
        mountUI();
        if (ui) ui.openPanel(action.tab);
        return;
      }
      if (action?.type === 'TOGGLE_PANEL') {
        mountUI();
        if (ui) ui.togglePanel();
        return;
      }
      if (action?.type === 'RESTART_TOUR') {
        mountUI();
        tour?.startTour();
        return;
      }
      if (action?.type === 'START_SHARE_PROBE') {
        mountUI();
        startShareProbe();
        return;
      }
      if (action?.type === 'RELOAD_LOCAL_FONT') {
        loadLocalFontRecord().then((rec) => {
          localFontRecord = rec;
          if (nextRaw) {
            updateConfig(nextRaw, { persist: false });
          } else {
            applyStylesAndDom();
          }
        });
        return;
      }
      if (nextRaw) {
        updateConfig(nextRaw, { persist: false });
      }
    });
  }

  return {
    getConfig: () => config,
    updateConfig,
    resetConfig,
    openPanel: (tab) => {
      mountUI();
      if (ui) ui.openPanel(tab);
    },
    togglePanel: () => {
      mountUI();
      if (ui) ui.togglePanel();
    },
    restartTour: () => {
      mountUI();
      tour?.startTour();
    },
  };
}


// --- extension/content-entry.js ---
/**
 * Chrome / Edge Manifest V3 content script entry.
 */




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

})();
