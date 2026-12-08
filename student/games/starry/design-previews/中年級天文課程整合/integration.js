(() => {
  const gates = {
    1: { name: '第一關・到底是誰在動？', path: '../第一關到底是誰在動/rebuild-preview/index.html' },
    2: { name: '第二關・宇宙中心大辯論', path: '../第二關宇宙中心大辯論/rebuild-preview/index.html' },
    3: { name: '第三關・月相觀察實驗室', path: '../第三關月相觀察實驗室/index.html' },
    4: { name: '第四關・古人的月亮命名簿', path: '../第四關古人的月亮命名簿/rebuild-preview/index.html' },
    5: { name: '第五關・月亮觀察家終極加分挑戰', path: '../第五關月亮觀察家終極加分挑戰/rebuild-preview/index.html' }
  };
  const key = 'middle-school-course-progress-v1';
  const read = () => JSON.parse(localStorage.getItem(key) || '{"completed":[]}');
  const write = value => localStorage.setItem(key, JSON.stringify(value));
  const query = new URLSearchParams(location.search);
  const gateId = Number(query.get('gate'));

  function updateHome() {
    const state = read();
    const count = state.completed.length;
    const progress = document.querySelector('#courseProgress');
    if (progress) progress.textContent = `${count} / 5`;
    const fifthReady = [1, 2, 3, 4].every(id => state.completed.includes(id));
    const fifth = document.querySelector('#gateFive');
    if (fifth) {
      fifth.disabled = !fifthReady;
      fifth.textContent = fifthReady ? '前往第五關' : '完成前四關後開啟';
    }
    document.querySelectorAll('[data-gate]').forEach(button => {
      const id = Number(button.dataset.gate);
      if (state.completed.includes(id)) button.classList.add('completed');
      button.addEventListener('click', () => { location.href = `player.html?gate=${id}`; });
    });
    document.querySelector('#resetCourse')?.addEventListener('click', () => {
      if (confirm('確定重新開始全部任務嗎？這只會清除共同入口的完成標記；各關已保存的作答與分數不會被刪除。')) { write({ completed: [] }); updateHome(); }
    });
  }

  function setupPlayer() {
    const gate = gates[gateId] || gates[1];
    document.querySelector('#gateName').textContent = gate.name;
    document.querySelector('#gameFrame').src = `${gate.path}?integrated=20261206a`;
    document.querySelector('#markComplete').addEventListener('click', () => {
      const state = read();
      if (!state.completed.includes(gateId)) { state.completed.push(gateId); state.completed.sort((a, b) => a - b); write(state); }
      location.href = gateId === 5 ? 'summary.html' : 'index.html';
    });
  }

  if (document.querySelector('#gameFrame')) setupPlayer(); else updateHome();
})();
