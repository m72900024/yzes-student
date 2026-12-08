/* 第三題改用校園眉月情境；作答與加分仍由既有 game.js 統一處理。 */
(() => {
  const campus = 'yizai-elementary-campus.jpeg';
  const moon = '../../月相重新設計預覽/assets/nasa-moon-pia00405.jpg';
  const scene = () => `
    <div class="campus-scene sunset crescent-date-scene" style="background-image:url('${campus}')">
      <span class="clock">18:30</span>
      <span class="scene-caption">億載國小校園</span>
      <span class="directions"><b>東</b><b>南</b><b>西</b></span>
      <span class="campus-moon glow crescent-moon" aria-label="眉月">
        <svg viewBox="0 0 200 200" role="img" aria-label="眉月"><defs><mask id="g5-crescent-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><rect width="200" height="200" fill="black"/><circle cx="100" cy="100" r="80" fill="white"/><circle cx="64" cy="100" r="79" fill="black"/></mask></defs><image href="${moon}" x="20" y="20" width="160" height="160" mask="url(#g5-crescent-mask)"/></svg>
      </span>
      <span class="moon-name">眉月</span>
    </div>`;
  function replaceScene() {
    const title = document.querySelector('#challengeTitle')?.textContent || '';
    const target = document.querySelector('#scene');
    if (!title.includes('眉月出現在校園上空') || !target || target.dataset.crescentScene === 'true') return;
    target.dataset.crescentScene = 'true';
    target.className = 'campus-scene';
    target.innerHTML = scene();
  }
  new MutationObserver(replaceScene).observe(document.body, {childList:true, subtree:true});
  replaceScene();
})();
