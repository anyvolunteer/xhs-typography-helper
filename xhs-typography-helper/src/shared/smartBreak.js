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
export function applyCjkAsciiSpacing(text) {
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
export function tokenizeText(text) {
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
export function buildParagraphPlan(items, options = {}) {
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

export function clearFormattedDescriptions(doc = document) {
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

export function syncFormattedDescriptions(config, doc = document) {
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
