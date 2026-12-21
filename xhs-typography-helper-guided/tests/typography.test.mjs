import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_CONFIG,
  EXPORT_SCHEMA,
  EXPORT_SCHEMA_VERSION,
  MAX_SAVED_PROFILES,
  buildConfigExportPayload,
  extractProfileSnapshot,
  formatCustomFontStack,
  parseConfigImportPayload,
  resolveFontFamilyCss,
  sanitizeConfig,
} from '../src/shared/config.js';
import { buildNoteCss } from '../src/shared/cssBuilder.js';
import {
  detectInternalShortcutConflicts,
  handleShareKeydown,
  isEditableEventTarget,
  matchPluginShortcut,
  matchShareContact,
  resolveAltLetterKey,
  startShareContactProbe,
} from '../src/shared/shareShortcuts.js';
import { applyCjkAsciiSpacing, buildParagraphPlan, tokenizeText } from '../src/shared/smartBreak.js';
import { inferFontFormat } from '../src/shared/localFonts.js';
import { applyVideoSoundMode, getActiveMediaAnchor, toggleVideoSound } from '../src/shared/videoAudio.js';
import {
  ONBOARDING_STEPS,
  createTourState,
  markTourStepStatus,
} from '../src/shared/onboarding.js';

test('sanitizeConfig clamps out-of-range values and preserves valid overrides', () => {
  const cfg = sanitizeConfig({
    noteFontSize: 99,
    commentFontSize: 2,
    noteLineHeight: 0.4,
    panelWidth: 1200,
    fontFamilyPreset: 'nonexistent',
    activeTab: 'bad-tab',
    smartBreakSentences: 10,
  });

  assert.equal(cfg.noteFontSize, 30);
  assert.equal(cfg.commentFontSize, 12);
  assert.equal(cfg.noteLineHeight, 1.2);
  assert.equal(cfg.panelWidth, 820);
  assert.equal(cfg.fontFamilyPreset, DEFAULT_CONFIG.fontFamilyPreset);
  assert.equal(cfg.activeTab, DEFAULT_CONFIG.activeTab);
  assert.equal(cfg.smartBreakSentences, 5);
});

test('formatCustomFontStack strips unsafe CSS characters', () => {
  const stack = formatCustomFontStack('LXGW WenKai; color: red }');
  assert.ok(!stack.includes(';'));
  assert.ok(!stack.includes('}'));
  assert.match(stack, /^"LXGW WenKai color: red"/);
});

test('buildNoteCss generates scoped rules for note, comments, width, and local @font-face', () => {
  const disabledCss = buildNoteCss({ ...DEFAULT_CONFIG, enabled: false });
  assert.match(disabledCss, /paused/);

  const css = buildNoteCss(
    {
      ...DEFAULT_CONFIG,
      lockPanelWidth: false,
      noteFontSize: 19,
      commentFontSize: 16,
      panelWidth: 580,
      fontFamilyPreset: 'local-file',
      fontApplyScope: 'note-only',
    },
    {
      localFontDataUrl: 'data:font/woff2;base64,AAAA',
      localFontFormat: 'woff2',
    }
  );

  assert.match(css, /@font-face/);
  assert.match(css, /format\("woff2"\)/);
  assert.match(css, /font-size:\s*19px !important;/);
  assert.match(css, /font-size:\s*16px !important;/);
  assert.match(css, /min\(580px,\s*64vw\)/);
  // note-only scope: font-family appears on #detail-desc / #detail-title but not in comments block
  const commentsSection = css.slice(css.indexOf('/* Comments typography */'));
  assert.ok(!commentsSection.includes('XHS_Local_Custom_Font'));
});

test('resolveFontFamilyCss handles inherit and custom presets properly', () => {
  assert.equal(resolveFontFamilyCss({ ...DEFAULT_CONFIG, fontFamilyPreset: 'inherit' }), '');
  assert.match(
    resolveFontFamilyCss({
      ...DEFAULT_CONFIG,
      fontFamilyPreset: 'custom',
      customFontFamily: 'HarmonyOS Sans SC',
    }),
    /HarmonyOS Sans SC/
  );
});

test('buildParagraphPlan splits dense Xiaohongshu text into readable paragraphs and separates trailing hashtags', () => {
  const denseText =
    '男生有好感其实挺主动的，而且会主动观察你的状态，一般都会找理由添加你的微信。' +
    '如果是游戏的话就会马上下下载那款游戏，想跟你一起打，如果是番剧也会很快给你发照片说他也去看了。' +
    '如果你和他说遇到麻烦，他们也会主动提供方法或者直接帮忙之类的，还会给你塞一些零食或者小礼物。' +
    '相反不感兴趣的话就不会这么主动发信息，话题也很难接下去，等待评论补充';

  const items = [
    ...tokenizeText(denseText),
    { type: 'tag', isHashtag: true, node: { id: 'hash-tag', textContent: '#喜欢一个人的表现' } },
    { type: 'text', value: ' ' },
    { type: 'tag', isHashtag: true, node: { id: 'hash-tag', textContent: '#追求' } },
  ];

  const plan = buildParagraphPlan(items, {
    smartBreakEnabled: true,
    smartBreakSentences: 1,
    smartBreakMinChars: 35,
    separateHashtags: true,
  });

  assert.ok(plan.paragraphs.length >= 3, `expected >= 3 paragraphs, got ${plan.paragraphs.length}`);
  assert.equal(plan.trailingTags.length, 2);
});

test('buildParagraphPlan preserves explicit author newlines even when smartBreakEnabled is false', () => {
  const items = tokenizeText('第一段内容。\n第二段内容。\n第三段内容。');
  const plan = buildParagraphPlan(items, {
    smartBreakEnabled: false,
    separateHashtags: true,
  });
  assert.equal(plan.paragraphs.length, 3);
});

test('buildParagraphPlan softly breaks extra-long comma-only run-on walls of text', () => {
  const commaWall =
    '男生有好感其实挺主动的，而且会主动观察你的状态，一般都会较快找理由添加你的微信，' +
    '然后研究你的头像微信名打听你的喜好平时喜欢干什么，如果是游戏的话就会马上下载那款游戏想跟你一起打，' +
    '如果是番剧的话也会很快给你发个照片说他也去看了，如果你和他说遇到什么麻烦，他们也会主动提供方法或者直接帮忙，甚至还会约你出来吃饭之类的。';
  const items = tokenizeText(commaWall);
  const plan = buildParagraphPlan(items, {
    smartBreakEnabled: true,
    smartBreakSentences: 2,
    smartBreakMinChars: 42,
    separateHashtags: true,
  });
  assert.ok(plan.paragraphs.length >= 2, `expected comma wall to split, got ${plan.paragraphs.length}`);
});

test('inferFontFormat detects font file formats correctly', () => {
  assert.equal(inferFontFormat('LXGW.ttf'), 'truetype');
  assert.equal(inferFontFormat('SourceHan.OTF'), 'opentype');
  assert.equal(inferFontFormat('font.woff2'), 'woff2');
  assert.equal(inferFontFormat('font.woff'), 'woff');
});

test('applyCjkAsciiSpacing spaces CJK and ASCII/digits while keeping URLs intact', () => {
  assert.equal(applyCjkAsciiSpacing('第14个tips真的很实用'), '第 14 个 tips 真的很实用');
  assert.equal(
    applyCjkAsciiSpacing('参考链接https://example.com/v2/test123说明'),
    '参考链接https://example.com/v2/test123说明'
  );
  assert.equal(applyCjkAsciiSpacing('已有 14 个空格不重复'), '已有 14 个空格不重复');
});

test('sanitizeConfig validates v1.1 advanced fields', () => {
  const cfg = sanitizeConfig({
    noteFontWeight: 900,
    autoAdaptThreshold: 10,
    readingTheme: 'unknown-theme',
    activeTab: 'advanced',
    pureTextMode: true,
    onlyAuthorComments: true,
    cjkAsciiSpacing: true,
  });

  assert.equal(cfg.noteFontWeight, 600);
  assert.equal(cfg.autoAdaptThreshold, 40);
  assert.equal(cfg.readingTheme, 'default');
  assert.equal(cfg.activeTab, 'advanced');
  assert.equal(cfg.pureTextMode, true);
  assert.equal(cfg.onlyAuthorComments, true);
  assert.equal(cfg.cjkAsciiSpacing, true);
});

test('buildNoteCss outputs font-weight, pureTextMode, readingTheme, and autoAdaptByLength rules', () => {
  const css = buildNoteCss({
    ...DEFAULT_CONFIG,
    lockPanelWidth: false,
    noteFontWeight: 500,
    pureTextMode: true,
    autoAdaptByLength: true,
    readingTheme: 'warm-paper',
  });

  assert.match(css, /font-weight:\s*500 !important;/);
  assert.match(css, /\[data-xhs-typo-length="long"\]/);
  assert.match(css, /:not\(\[data-type="video"\]\)\[data-xhs-typo-has-text="1"\] \.media-container/);
  assert.match(css, /#FAF6EC/);
});

test('sanitizeConfig enforces max 3 saved profiles and snapshots typography fields cleanly', () => {
  const snap = extractProfileSnapshot({ ...DEFAULT_CONFIG, noteFontSize: 22, readingTheme: 'sage-green' });
  assert.equal(snap.noteFontSize, 22);
  assert.equal(snap.readingTheme, 'sage-green');
  assert.equal('savedProfiles' in snap, false);

  const cfg = sanitizeConfig({
    savedProfiles: [
      { id: '1', name: '方案一', data: snap },
      { id: '2', name: '方案二', data: snap },
      { id: '3', name: '方案三', data: snap },
      { id: '4', name: '超出上限', data: snap },
    ],
  });
  assert.equal(cfg.savedProfiles.length, MAX_SAVED_PROFILES);
  assert.equal(cfg.savedProfiles[2].name, '方案三');
});

test('matchShareContact matches contacts by index, exact name, and substring', () => {
  const contacts = [
    { el: { id: 1 }, name: 'cza', index: 1 },
    { el: { id: 2 }, name: 'PLUVI💧', index: 2 },
    { el: { id: 3 }, name: '保保存', index: 3 },
  ];

  assert.equal(matchShareContact(contacts, { matchMode: 'index', targetValue: '2' }).name, 'PLUVI💧');
  assert.equal(matchShareContact(contacts, { matchMode: 'name', targetValue: '保保存' }).index, 3);
  assert.equal(matchShareContact(contacts, { matchMode: 'name', targetValue: 'pluvi' }).index, 2);
  assert.equal(matchShareContact(contacts, { matchMode: 'name', targetValue: '不存在' }), null);
});

test('isEditableEventTarget detects Shadow DOM retargeted inputs via composedPath', () => {
  const shadowInputEvent = {
    target: { tagName: 'DIV', isContentEditable: false },
    composedPath: () => [{ tagName: 'INPUT', isContentEditable: false }],
  };
  const normalDivEvent = {
    target: { tagName: 'DIV', isContentEditable: false },
    composedPath: () => [{ tagName: 'DIV', isContentEditable: false }],
  };
  assert.equal(isEditableEventTarget(shadowInputEvent, null), true);
  assert.equal(isEditableEventTarget(normalDivEvent, null), false);
});

test('toggleVideoSound and applyVideoSoundMode toggle video muted state and dispatch volumechange', () => {
  let volumeEvents = 0;
  const mockVideo = {
    muted: false,
    volume: 0.7,
    dispatchEvent(evt) {
      if (evt.type === 'volumechange') volumeEvents += 1;
    },
  };
  const mockDoc = {
    querySelector() {
      return null;
    },
    querySelectorAll(sel) {
      return sel === '#noteContainer video' ? [mockVideo] : [];
    },
  };

  const r1 = toggleVideoSound({ ...DEFAULT_CONFIG, videoSoundMode: 'native' }, mockDoc);
  assert.equal(r1.muted, true);
  assert.equal(r1.nextMode, 'muted');
  assert.equal(mockVideo.muted, true);
  assert.equal(volumeEvents, 1);

  const r2 = toggleVideoSound({ ...DEFAULT_CONFIG, videoSoundMode: 'muted' }, mockDoc);
  assert.equal(r2.muted, false);
  assert.equal(r2.nextMode, 'unmuted');
  assert.equal(mockVideo.muted, false);

  mockVideo.volume = 0;
  applyVideoSoundMode('unmuted', mockDoc);
  assert.equal(mockVideo.volume, 0.8);
});

test('toggleVideoSound syncs with Xiaohongshu xgplayer muted class and xg-icon click', () => {
  let xgMuted = true;
  let iconClicks = 0;
  const mockIcon = {
    click() {
      iconClicks += 1;
      xgMuted = !xgMuted;
    },
  };
  const mockPlayer = {
    classList: {
      contains(cls) {
        return cls === 'xgplayer-volume-muted' && xgMuted;
      },
    },
    querySelector(sel) {
      return sel.includes('.xgplayer-icon') ? mockIcon : null;
    },
  };
  const mockDoc = {
    querySelector(sel) {
      return sel === '#noteContainer .xgplayer' ? mockPlayer : null;
    },
    querySelectorAll() {
      return [];
    },
  };

  const r1 = toggleVideoSound({ ...DEFAULT_CONFIG, videoSoundMode: 'native' }, mockDoc);
  assert.equal(r1.hasVideo, true);
  assert.equal(r1.muted, false);
  assert.equal(r1.nextMode, 'unmuted');
  assert.equal(xgMuted, false);
  assert.equal(iconClicks, 1);
});

test('onboarding steps validate interactive actions and track done/skipped states', () => {
  let state = createTourState();
  assert.equal(state.statuses.length, ONBOARDING_STEPS.length);
  assert.equal(ONBOARDING_STEPS[0].checkAction('panel-opened'), true);
  assert.equal(ONBOARDING_STEPS[0].checkAction('preset-applied'), false);
  assert.equal(ONBOARDING_STEPS[1].checkAction('note-typography-changed'), true);

  state = markTourStepStatus(state, 0, 'done');
  state = markTourStepStatus(state, 1, 'skipped');
  assert.deepEqual(state.statuses.slice(0, 2), ['done', 'skipped']);
});

test('buildParagraphPlan preserves Xiaohongshu \\n\\t\\n blank lines and strips trailing blanks before hashtags', () => {
  const items = [
    ...tokenizeText('温柔系是抓不住的\n这样强大的人\n\t\n直到我在她身上感受到这种气质\n\n最后一段\n\t\n'),
    { type: 'tag', isHashtag: true, node: { id: 'hash-tag', textContent: '#生活美学' } },
  ];
  const plan = buildParagraphPlan(items, {
    smartBreakEnabled: false,
    separateHashtags: true,
  });
  assert.equal(plan.paragraphs.length, 6);
  assert.equal(plan.paragraphs[2].length, 0);
  assert.equal(plan.paragraphs[4].length, 0);
  assert.equal(plan.trailingTags.length, 1);
});

test('buildNoteCss omits container and panel width overrides when lockPanelWidth is true', () => {
  const css = buildNoteCss({
    ...DEFAULT_CONFIG,
    lockPanelWidth: true,
    pureTextMode: true,
    noteFontSize: 19,
  });
  assert.match(css, /font-size:\s*19px !important;/);
  assert.ok(!css.includes('.interaction-container {\n  width:'));
  assert.ok(!css.includes('.media-container {\n  display: none'));
});

test('sanitizeConfig deduplicates and caps detectedShareContacts', () => {
  const many = Array.from({ length: 40 }, (_, i) => `好友${i + 1}`);
  const cfg = sanitizeConfig({
    detectedShareContacts: [' 保保存 ', '', '保保存', 'PLUVI💧', ...many],
  });
  assert.equal(cfg.detectedShareContacts.length, 30);
  assert.equal(cfg.detectedShareContacts[0], '保保存');
  assert.equal(cfg.detectedShareContacts[1], 'PLUVI💧');
});

test('startShareContactProbe detects contacts opened after probing starts and supports cancel', async () => {
  let popoverOpen = false;
  const makeItem = (name) => ({
    style: {},
    offsetParent: {},
    getBoundingClientRect: () => ({ width: 50, height: 50 }),
    querySelector(sel) {
      if (sel === '.xhs-note-share-popup-contact-name') return { textContent: name };
      return null;
    },
  });
  const mockPopover = {
    style: {},
    offsetParent: {},
    getBoundingClientRect: () => ({ width: 320, height: 240 }),
    querySelectorAll(sel) {
      return sel === '.xhs-note-share-popup-contact-item'
        ? [makeItem('cza'), makeItem('保保存'), makeItem('cza')]
        : [];
    },
  };
  const mockDoc = {
    body: {
      querySelectorAll() {
        return [];
      },
    },
    querySelectorAll(sel) {
      if (sel.includes('xhs-note-share-popup') && popoverOpen) return [mockPopover];
      return [];
    },
  };

  let captured = null;
  const probe = startShareContactProbe({
    doc: mockDoc,
    timeoutMs: 2000,
    settleMs: 0,
    pollIntervalMs: 25,
    onSuccess: (names) => {
      captured = names;
    },
  });
  assert.equal(probe.isActive(), true);

  setTimeout(() => {
    popoverOpen = true;
  }, 40);

  await new Promise((r) => setTimeout(r, 150));
  assert.deepEqual(captured, ['cza', '保保存']);
  assert.equal(probe.isActive(), false);

  let cancelled = false;
  const probe2 = startShareContactProbe({
    doc: mockDoc,
    timeoutMs: 2000,
    settleMs: 0,
    pollIntervalMs: 25,
    onCancel: () => {
      cancelled = true;
    },
  });
  popoverOpen = false;
  const probe3 = startShareContactProbe({
    doc: mockDoc,
    timeoutMs: 2000,
    settleMs: 0,
    pollIntervalMs: 25,
    onCancel: () => {
      cancelled = true;
    },
  });
  probe3.cancel();
  assert.equal(cancelled, true);
  assert.equal(probe3.isActive(), false);
  probe2.cancel();
});

test('v1.2.0 defaults: lockPanelWidth on, kaiti font, 450 weight, Ctrl+Enter share, Enter comment', () => {
  assert.equal(DEFAULT_CONFIG.lockPanelWidth, true);
  assert.equal(DEFAULT_CONFIG.fontFamilyPreset, 'kaiti');
  assert.equal(DEFAULT_CONFIG.noteFontWeight, 450);
  assert.equal(DEFAULT_CONFIG.shareSendEnabled, true);
  assert.equal(DEFAULT_CONFIG.shareSendBindCtrlEnter, true);
  assert.equal(DEFAULT_CONFIG.commentSendEnabled, true);
  assert.equal('shareSendBindEnter' in DEFAULT_CONFIG, false);
  assert.equal('shareSendBindShiftEnter' in DEFAULT_CONFIG, false);

  const sanitized = sanitizeConfig({});
  assert.equal(sanitized.lockPanelWidth, true);
  assert.equal(sanitized.fontFamilyPreset, 'kaiti');
  assert.equal(sanitized.noteFontWeight, 450);
  assert.equal(sanitized.shareSendBindCtrlEnter, true);
  assert.equal(sanitized.commentSendEnabled, true);
});

test('buildConfigExportPayload and parseConfigImportPayload round-trip safely and flag missing local fonts', () => {
  const sourceCfg = sanitizeConfig({
    ...DEFAULT_CONFIG,
    noteFontSize: 22,
    fontFamilyPreset: 'local-file',
    localFontFileName: 'MyFont.woff2',
    readingTheme: 'sage-green',
    detectedShareContacts: ['私密好友A'],
    onboardingCompleted: true,
    fabRight: 188,
    savedProfiles: [
      {
        id: 'p1',
        name: '阅读方案',
        savedAt: 1000,
        data: { ...extractProfileSnapshot(DEFAULT_CONFIG), noteFontSize: 20, readingTheme: 'warm-paper' },
      },
    ],
  });

  const payload = buildConfigExportPayload(sourceCfg);
  assert.equal(payload.schema, EXPORT_SCHEMA);
  assert.equal(payload.schemaVersion, EXPORT_SCHEMA_VERSION);
  assert.equal('detectedShareContacts' in payload.current, false);
  assert.equal('onboardingCompleted' in payload.current, false);
  assert.equal('fabRight' in payload.current, false);
  assert.equal(payload.savedProfiles.length, 1);

  const json = JSON.stringify(payload);
  const parsed = parseConfigImportPayload(json, {
    ...DEFAULT_CONFIG,
    localFontFileName: '',
    detectedShareContacts: ['保留本地好友'],
  });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.patch.noteFontSize, 22);
  assert.equal(parsed.patch.readingTheme, 'sage-green');
  assert.equal(parsed.profileCount, 1);
  assert.deepEqual(parsed.missingLocalFonts, ['MyFont.woff2']);
  assert.equal('detectedShareContacts' in parsed.patch, false);

  assert.equal(parseConfigImportPayload('{bad json').ok, false);
  assert.equal(parseConfigImportPayload(JSON.stringify({ schema: 'other', schemaVersion: 1, current: {} })).ok, false);
  assert.equal(
    parseConfigImportPayload(JSON.stringify({ schema: EXPORT_SCHEMA, schemaVersion: 99, current: {} })).ok,
    false
  );
});

test('isEditableEventTarget ignores range/checkbox controls and resolveAltLetterKey supports e.code fallback', () => {
  const rangeEvt = {
    target: { tagName: 'INPUT', type: 'range', isContentEditable: false },
    composedPath: () => [{ tagName: 'INPUT', type: 'range', isContentEditable: false }],
  };
  const checkboxEvt = {
    target: { tagName: 'INPUT', type: 'checkbox', isContentEditable: false },
    composedPath: () => [{ tagName: 'INPUT', type: 'checkbox', isContentEditable: false }],
  };
  const textEvt = {
    target: { tagName: 'INPUT', type: 'text', isContentEditable: false },
    composedPath: () => [{ tagName: 'INPUT', type: 'text', isContentEditable: false }],
  };
  assert.equal(isEditableEventTarget(rangeEvt, null), false);
  assert.equal(isEditableEventTarget(checkboxEvt, null), false);
  assert.equal(isEditableEventTarget(textEvt, null), true);

  assert.equal(resolveAltLetterKey({ altKey: true, key: 'Process', code: 'KeyM' }), 'm');
  assert.equal(resolveAltLetterKey({ altKey: true, key: 'R', code: 'KeyR' }), 'r');
  assert.equal(matchPluginShortcut({ ctrlKey: true, key: 'Enter', code: 'Enter' }), 'Ctrl+Enter');
  assert.equal(matchPluginShortcut({ key: 'Enter', code: 'Enter' }), 'Enter');
  assert.equal(matchPluginShortcut({ altKey: true, key: '1', code: 'Digit1' }), 'Alt+1');

  const conflicts = detectInternalShortcutConflicts({
    shareQuickSlots: [
      { enabled: true, hotkey: 'Alt+1' },
      { enabled: true, hotkey: 'Alt+1' },
    ],
  });
  assert.equal(conflicts.length, 1);
});

test('handleShareKeydown maps Ctrl+Enter to share send and Enter to comment send (with toggles & IME guard)', () => {
  let shareClicks = 0;
  let commentClicks = 0;
  let shareOpen = true;

  const mockShareBtn = {
    disabled: false,
    style: {},
    offsetParent: {},
    getBoundingClientRect: () => ({ width: 64, height: 32 }),
    click() {
      shareClicks += 1;
    },
  };
  const mockSharePopup = {
    style: {},
    offsetParent: {},
    getBoundingClientRect: () => ({ width: 280, height: 220 }),
    querySelectorAll() {
      return [mockShareBtn];
    },
  };
  const mockCommentSendBtn = {
    disabled: false,
    textContent: '发送',
    style: {},
    offsetParent: {},
    classList: { contains: () => false },
    getAttribute: () => null,
    closest: () => null,
    getBoundingClientRect: () => ({ width: 56, height: 32 }),
    click() {
      commentClicks += 1;
    },
  };
  const mockCommentScope = {
    querySelectorAll(sel) {
      if (sel.includes('submit') || sel === 'button') return [mockCommentSendBtn];
      return [];
    },
  };
  const mockCommentInput = {
    tagName: 'DIV',
    id: 'content-textarea',
    isContentEditable: true,
    textContent: '写的真好！',
    getAttribute: (name) => (name === 'contenteditable' ? 'true' : null),
    matches: (sel) => sel === '#content-textarea',
    closest: (sel) => (sel.includes('engage-bar') ? mockCommentScope : null),
    querySelector: () => null,
  };
  const mockDoc = {
    body: null,
    activeElement: mockCommentInput,
    querySelector(sel) {
      if (sel === '.share-popup-container') return shareOpen ? mockSharePopup : null;
      if (sel.includes('footer-btn') || sel.includes('footer-action')) return shareOpen ? mockShareBtn : null;
      if (sel.includes('#noteContainer .engage-bar')) return mockCommentScope;
      return null;
    },
  };

  const makeKeyEvent = (overrides) => {
    let prevented = false;
    let stopped = false;
    return {
      key: 'Enter',
      code: 'Enter',
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      isComposing: false,
      repeat: false,
      target: mockCommentInput,
      composedPath: () => [mockCommentInput],
      preventDefault() {
        prevented = true;
      },
      stopPropagation() {
        stopped = true;
      },
      get prevented() {
        return prevented;
      },
      get stopped() {
        return stopped;
      },
      ...overrides,
    };
  };

  // Share popup open: Ctrl+Enter sends share; plain Enter does NOT send share or comment
  const shareCtrlEnter = makeKeyEvent({ ctrlKey: true });
  handleShareKeydown(shareCtrlEnter, () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  assert.equal(shareClicks, 1);
  assert.equal(commentClicks, 0);
  assert.equal(shareCtrlEnter.prevented, true);

  const sharePlainEnter = makeKeyEvent({});
  handleShareKeydown(sharePlainEnter, () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  assert.equal(shareClicks, 1);
  assert.equal(commentClicks, 0);

  // Share popup closed: Enter sends comment; Shift+Enter & IME & disabled toggle do NOT send
  shareOpen = false;
  const commentEnter = makeKeyEvent({});
  handleShareKeydown(commentEnter, () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  assert.equal(commentClicks, 1);
  assert.equal(commentEnter.prevented, true);

  handleShareKeydown(makeKeyEvent({ shiftKey: true }), () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  handleShareKeydown(makeKeyEvent({ isComposing: true }), () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  handleShareKeydown(
    makeKeyEvent({}),
    () => ({ ...DEFAULT_CONFIG, commentSendEnabled: false, shareShowToast: false }),
    mockDoc
  );
  handleShareKeydown(makeKeyEvent({ repeat: true }), () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  assert.equal(commentClicks, 1);

  // Empty comment box does NOT click submit
  mockCommentInput.textContent = '   ';
  handleShareKeydown(makeKeyEvent({}), () => ({ ...DEFAULT_CONFIG, shareShowToast: false }), mockDoc);
  assert.equal(commentClicks, 1);
});

test('getActiveMediaAnchor prefers xgplayer root over video element', () => {
  const player = { id: 'xg' };
  const video = { id: 'vid' };
  const docWithXg = {
    querySelector: (sel) => (sel === '#noteContainer .xgplayer' ? { classList: { contains: () => false }, querySelector: () => null, ...player } : null),
    querySelectorAll: () => [video],
  };
  const docVideoOnly = {
    querySelector: () => null,
    querySelectorAll: (sel) => (sel === '#noteContainer video' ? [video] : []),
  };
  assert.equal(getActiveMediaAnchor(docWithXg).id, 'xg');
  assert.equal(getActiveMediaAnchor(docVideoOnly), video);
});






