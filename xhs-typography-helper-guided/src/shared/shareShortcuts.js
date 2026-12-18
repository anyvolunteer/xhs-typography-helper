/**
 * Xiaohongshu Share & Send Shortcuts:
 * 1. Adopted from 小红书发送快捷键-1.1.txt: Enter / Shift+Enter in .share-popup-container triggers "发送".
 * 2. Quick-Share to Contact: Alt+1..Alt+4 opens "分享至", selects the configured friend (by name or index),
 *    and optionally auto-clicks "发送".
 */

const SEND_BUTTON_SELECTORS = [
  'body > div.share-popup-container > div > div.xhs-note-share-popup-footer > div.xhs-note-share-popup-footer-action > button',
  '.xhs-note-share-popup-footer-action button.xhs-note-share-popup-footer-btn',
  '.share-popup-container button[class*="footer-btn"]',
  '[data-v-0d218a15].xhs-note-share-popup-footer-btn',
];

const RESERVED_ACTION_LABELS = new Set(['分享至', '私信好友', '复制链接', '扫码分享']);

let toastTimer = null;

export function showShareToast(text, doc = document) {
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

export function findSendButton(doc = document) {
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

export function triggerShareSend(config, doc = document) {
  if (!config.shareSendEnabled) return false;
  const btn = findSendButton(doc);
  if (!btn || btn.disabled || !isElementVisible(btn)) {
    return false;
  }
  btn.click();
  if (config.shareShowToast) {
    showShareToast('已触发发送', doc);
  }
  return true;
}

export function findShareToPopover(doc = document) {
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

export function extractShareContacts(popover) {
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

export function matchShareContact(contacts, slot) {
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

export async function runQuickShareSlot(slot, config, doc = document) {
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
      showShareToast(`已选中「${matched.name}」${config.shareSendEnabled ? '，按 Enter 即可发送' : ''}`, doc);
    }
    return true;
  } finally {
    shareFlowRunning = false;
  }
}

export function collectShareContactNames(doc = document) {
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
export function startShareContactProbe({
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

export function isEditableEventTarget(e, doc = document) {
  const pathTarget =
    typeof e.composedPath === 'function' ? e.composedPath()[0] : null;
  const candidates = [pathTarget, e.target, doc?.activeElement];
  for (const el of candidates) {
    if (!el || !el.tagName) continue;
    const tag = el.tagName.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
      return true;
    }
  }
  return false;
}

export function handleShareKeydown(e, getConfig, doc = document) {
  if (e.isComposing) return;
  const config = getConfig();
  const isInput = isEditableEventTarget(e, doc);

  // 1. Enter / Shift+Enter to trigger "发送" in .share-popup-container
  if (config.shareSendEnabled) {
    const popup = doc.querySelector('.share-popup-container');
    if (popup && isElementVisible(popup)) {
      const isEnter = e.key === 'Enter';
      const isShiftEnter = isEnter && e.shiftKey;
      const isPlainEnter = isEnter && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;

      if (!(isInput && isPlainEnter)) {
        const shouldSend =
          (isPlainEnter && config.shareSendBindEnter) ||
          (isShiftEnter && config.shareSendBindShiftEnter);
        if (shouldSend) {
          e.preventDefault();
          e.stopPropagation();
          triggerShareSend(config, doc);
          return;
        }
      }
    }
  }

  // 2. Alt + 1..4 Quick-Share to Contact
  if (!config.shareQuickEnabled) return;
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (isInput) return;

  if (e.key >= '1' && e.key <= '4') {
    const hotkey = `Alt+${e.key}`;
    const slot = (config.shareQuickSlots || []).find((s) => s.enabled && s.hotkey === hotkey);
    if (slot) {
      e.preventDefault();
      e.stopPropagation();
      runQuickShareSlot(slot, config, doc);
    }
  }
}
