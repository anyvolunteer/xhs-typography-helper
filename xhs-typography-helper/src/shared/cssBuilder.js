/**
 * Builds scoped CSS for Xiaohongshu Note Detail Modal & Page (#noteContainer).
 * Verified against live Xiaohongshu DOM selectors:
 * - .note-detail-mask, #noteContainer.note-container
 * - .media-container, .interaction-container, .note-scroller, .note-content
 * - #detail-title.title, #detail-desc.desc, span.note-text, a#hash-tag.tag, img.note-content-emoji
 * - .comments-container, .parent-comment, .comment-item, .comment-item-sub, .content, .engage-bar-container
 */

import { LOCAL_FONT_FAMILY_NAME, resolveFontFamilyCss } from './config.js';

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

export function buildNoteCss(config, options = {}) {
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
