/**
 * Shared runtime bootstrap for both Tampermonkey Userscript and Chrome/Edge MV3 Extension.
 */

import { DEFAULT_CONFIG, sanitizeConfig } from './config.js';
import { buildNoteCss } from './cssBuilder.js';
import { syncCommentAuthorFilter } from './commentFilter.js';
import { loadLocalFontRecord } from './localFonts.js';
import { createOnboardingController } from './onboarding.js';
import { createFloatingUI } from './panelUI.js';
import {
  collectShareContactNames,
  handleShareKeydown,
  isEditableEventTarget,
  matchPluginShortcut,
  resolveAltLetterKey,
  showShareToast,
  startShareContactProbe,
} from './shareShortcuts.js';
import { syncFormattedDescriptions } from './smartBreak.js';
import { applyVideoSoundMode, getActiveMediaAnchor, toggleVideoSound } from './videoAudio.js';

const STYLE_TAG_ID = 'xhs-typo-helper-style';

export async function startTypographyRuntime(adapter) {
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
