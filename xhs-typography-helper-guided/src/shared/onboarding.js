/**
 * Interactive step-by-step Onboarding Guide for Xiaohongshu Typography Helper (Guided Edition).
 * Guides users to perform real actions while allowing them to skip any step or skip the whole tour.
 */

export const ONBOARDING_STEPS = [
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

export function createTourState(totalSteps = ONBOARDING_STEPS.length) {
  return {
    active: false,
    stepIndex: 0,
    statuses: Array(totalSteps).fill('pending'), // 'pending' | 'done' | 'skipped'
  };
}

export function markTourStepStatus(state, index, status) {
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

export function createOnboardingController({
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
