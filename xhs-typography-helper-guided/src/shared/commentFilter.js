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

export function isAuthorCommentElement(commentEl, noteAuthorInfo = {}) {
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

export function clearCommentAuthorFilter(doc = document) {
  doc.querySelectorAll(`[data-xhs-typo-hidden-comment]`).forEach((el) => {
    el.removeAttribute('data-xhs-typo-hidden-comment');
  });
  doc.querySelectorAll(`[data-xhs-typo-is-author]`).forEach((el) => {
    el.removeAttribute('data-xhs-typo-is-author');
  });
  doc.querySelectorAll(`.${BANNER_CLASS}`).forEach((el) => el.remove());
}

export function syncCommentAuthorFilter(config, doc = document) {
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
