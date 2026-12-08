/* 第二題選項：保留既有按鈕與事件，只補上月相圖與名稱。 */
(() => {
  const moonImage = '../../月相重新設計預覽/assets/nasa-moon-pia00405.jpg';
  const phases = {
    '上弦月': 90,
    '下弦月': 270,
    '新月（朔月）': 0
  };

  function phaseImage(name) {
    const angle = phases[name];
    const id = `q2-moon-${angle}-${Math.random().toString(36).slice(2)}`;
    if (angle === 0) {
      return `<svg class="option-moon" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="#071124" stroke="#9bc9e8" stroke-width="2"/></svg>`;
    }
    const arc = angle === 90
      ? 'M50 7A43 43 0 0 1 50 93L50 7Z'
      : 'M50 7A43 43 0 0 0 50 93L50 7Z';
    return `<svg class="option-moon" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${arc}"/></clipPath></defs><circle cx="50" cy="50" r="43" fill="#071124"/><image href="${moonImage}" x="7" y="7" width="86" height="86" clip-path="url(#${id})"/><circle cx="50" cy="50" r="43" fill="none" stroke="#9bc9e8" stroke-width="2"/></svg>`;
  }

  function decorateSecondQuestion() {
    const title = document.querySelector('#challengeTitle')?.textContent || '';
    if (!title.includes('上學時的校園月亮')) return;
    document.querySelectorAll('#answerArea .phase-option').forEach((button) => {
      const name = button.textContent.replace(/^[ABC]/, '').trim();
      if (!(name in phases) || button.dataset.withMoon === 'true') return;
      const letter = button.textContent.trim().charAt(0);
      button.dataset.withMoon = 'true';
      button.innerHTML = `<span>${letter}</span>${phaseImage(name)}<strong>${name}</strong>`;
    });
  }

  new MutationObserver(decorateSecondQuestion).observe(document.body, {
    childList: true,
    subtree: true
  });
  decorateSecondQuestion();
})();
