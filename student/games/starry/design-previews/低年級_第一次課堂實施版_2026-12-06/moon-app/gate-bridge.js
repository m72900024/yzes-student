/* 第三關→第四關：第三關原有 save() 已保存觀察紀錄與戰鬥力。 */
(() => {
  if (new URLSearchParams(location.search).has('lowGrade')) return;
  const nextGate = document.querySelector('#to-g4');
  if (!nextGate) return;
  nextGate.addEventListener('click', () => {
    sessionStorage.setItem('moonGateChain', 'g3-complete');
    window.top.location.href = '../中年級天文課程整合/player.html?gate=4';
  });
})();
