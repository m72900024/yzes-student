/* 第四關→第五關：只在第四關結算畫面提供下一關入口。 */
(() => {
  const finish = document.querySelector('#finish');
  const target = '../../第五關月亮觀察家終極加分挑戰/rebuild-preview/index.html';
  function attachLink() {
    if (!finish || document.querySelector('#to-g5')) return;
    const controls = finish.querySelector('.sim-controls');
    if (!controls) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'to-g5';
    button.className = 'tool-button';
    button.textContent = '前往第五關・月亮觀察家 →';
    button.addEventListener('click', () => {
      sessionStorage.setItem('moonGateChain', 'g4-complete');
      window.location.href = target;
    });
    controls.append(button);
  }
  attachLink();
})();
