/* 第三題完成後，沿用既有 next() 結算流程，只更換學生看見的按鈕文字。 */
(() => {
  const syncFinishLabel = () => {
    const title = document.querySelector('#challengeTitle')?.textContent || '';
    const next = document.querySelector('#next');
    if (next && title.includes('眉月出現在校園上空') && !next.hidden && next.textContent !== '查看結算分數') {
      next.textContent = '查看結算分數';
    }
  };
  new MutationObserver(syncFinishLabel).observe(document.body, { childList: true, subtree: true, attributes: true });
  syncFinishLabel();
})();
