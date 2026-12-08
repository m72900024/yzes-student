(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const C = window.MoonPhaseCore;
  const stories = window.MoonStories;
  const ids = ['new', 'waxC', 'first', 'waxG', 'full', 'wanG', 'last', 'wanC'];
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  const moonURL = '../../月相重新設計預覽/assets/nasa-moon-pia00405.jpg';
  const storageKey = 'g4-state-v2';
  // 與左側 660×600 SVG 共用座標：圓心 (330,400)、半徑 140、每 45° 一點。
  const positions = [
    {x:50, y:43.33, side:'top'}, {x:35.00, y:50.17, side:'left-up'},
    {x:28.79, y:66.67, side:'left'}, {x:35.00, y:83.17, side:'left-down'},
    {x:50, y:90.00, side:'bottom'}, {x:65.00, y:83.17, side:'right-down'},
    {x:71.21, y:66.67, side:'right'}, {x:65.00, y:50.17, side:'right-up'}
  ];
  const skyScenes = [
    {time:'20:00', period:'夜晚', sky:'midnight', moon:null, note:'新月接近太陽方向，通常不容易直接看見。'},
    {time:'18:30', period:'黃昏', sky:'twilight', moon:{left:'84%', bottom:'48%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'},
    {time:'18:00', period:'傍晚', sky:'dusk', moon:{left:'50%', bottom:'48%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'},
    {time:'18:00', period:'傍晚', sky:'twilight', moon:{left:'33%', top:'14%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'},
    {time:'18:00', period:'日落前後', sky:'fullmoon', moon:{left:'15%', bottom:'54%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'},
    {time:'00:00', period:'深夜', sky:'midnight', moon:{left:'33%', top:'14%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'},
    {time:'06:00', period:'清晨', sky:'dawn', moon:{left:'50%', top:'2%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'},
    {time:'05:30', period:'黎明', sky:'dawn', moon:{left:'15%', bottom:'48%'}, note:'代表性教學情境；實際位置會隨日期與季節改變。'}
  ];
  let state;
  let selected = false;
  let ghost = null;
  let pointerId = null;
  let moved = false;
  let startX = 0;
  let startY = 0;
  const simNames = ['新月（朔月）','眉月','上弦月','盈凸月','滿月（望月）','虧凸月','下弦月','殘月'];
  const simDays = [0,3.7,7.4,11.1,14.8,18.4,22.1,25.8];
  const simState = {day:0, playing:false, frame:0, stamp:0};

  function shuffle(list) { return [...list].sort(() => Math.random() - .5); }
  function fresh() {
    const base = Number(sessionStorage.moonLabPower || 0);
    return {
      baseScore: base, score: base, current: 0, order: shuffle(ids),
      items: Object.fromEntries(ids.map((id, index) => [id, {id, index, answered:false, placed:false, wrongAnswer:0, wrongPlace:0, answerScore:0, placeScore:0, revealed:false}]))
    };
  }
  function load() { try { const saved = JSON.parse(sessionStorage.getItem(storageKey)); return saved?.items ? saved : fresh(); } catch { return fresh(); } }
  function save() { sessionStorage.setItem(storageKey, JSON.stringify(state)); sessionStorage.moonLabPower = String(state.score); }
  function item() { return state.items[state.order[state.current]]; }
  function storyIndex() { return item().index; }
  function completed() { return Object.values(state.items).filter(entry => entry.placed).length; }
  function updateHeader() { $('#power').textContent = state.score; $('#progress').textContent = `${completed()} / 8`; }
  function addScore(amount) { state.score = Math.max(0, state.score + amount); save(); updateHeader(); scorePop(amount); }
  function scorePop(amount) { const pop = document.createElement('div'); pop.className = `score-pop ${amount < 0 ? 'minus' : 'plus'}`; pop.textContent = `${amount > 0 ? '+' : ''}${amount}`; document.body.append(pop); window.setTimeout(() => pop.remove(), 900); }
  function speak(text) { speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'zh-TW'; utterance.rate = .82; speechSynthesis.speak(utterance); }
  function stopSpeech() { speechSynthesis.cancel(); $('#voice').textContent = '🔊 語音說明'; }
  function show(page) { document.querySelectorAll('.page').forEach(element => element.classList.toggle('active', element.id === page)); $('#forward').hidden = page !== 'intro'; $('#back').disabled = page === 'intro'; if (page !== 'intro') stopSpeech(); if (page !== 'finish') stopSimulation(); }

  function renderOrbit() {
    const layer = $('#slotLayer');
    layer.replaceChildren();
    positions.forEach((position, index) => {
      const entry = state.items[ids[index]];
      const slot = document.createElement('button');
      slot.type = 'button'; slot.className = `slot ${position.side}${entry.placed ? ' done' : ''}`;
      slot.dataset.phaseId = ids[index]; slot.style.setProperty('--x', `${position.x}%`); slot.style.setProperty('--y', `${position.y}%`);
      slot.innerHTML = `<span class="moon-slot">${C.observedMoonSVG(angles[index], moonURL, `g4-${ids[index]}`, stories[index][0])}</span><span class="name-slot">${entry.placed ? stories[index][0] : '待命名'}</span>`;
      slot.addEventListener('click', () => { if (selected) place(ids[index]); });
      layer.append(slot);
    });
  }
  function currentOptions(index) { const similar = (index + 4) % 8; return shuffle([index, similar]); }
  function renderTag() {
    const bank = $('#bank'); const current = item(); bank.replaceChildren();
    if (current.placed) { bank.textContent = '名稱已固定在月相旁。'; return; }
    if (!current.answered) { bank.textContent = '選對後金色名稱會出現在這裡。'; return; }
    const tag = document.createElement('button'); tag.type = 'button'; tag.className = 'tag'; tag.textContent = stories[storyIndex()][0];
    tag.addEventListener('click', () => { if (!moved) selectTag(); });
    tag.addEventListener('pointerdown', beginDrag); bank.append(tag);
  }
  function renderSky(index, revealed) {
    const scene = skyScenes[index]; const host = $('#skyScene'); const moon = $('#skyMoon');
    host.className = `sky-scene sky-${scene.sky} phase-${ids[index]}`; $('#clock').textContent = scene.time; $('#time').textContent = scene.period;
    moon.replaceChildren(); moon.removeAttribute('style'); $('#skyNote').textContent = '代表性教學情境；實際位置會隨日期與季節改變。';
    if (!revealed) return;
    if (!scene.moon) { $('#skyNote').textContent = scene.note; return; }
    moon.style.left = scene.moon.left; moon.style.top = scene.moon.top || 'auto'; moon.style.bottom = scene.moon.bottom || 'auto';
    // 眉月、盈凸月、虧凸月、下弦月與殘月只保留受光月面與既有紋理，不放置黑色圓盤底。
    if (index === 1 || index === 3 || index === 5 || index === 6 || index === 7) {
      const clipId = `sky-lit-${ids[index]}`;
      moon.innerHTML = `<svg viewBox="0 0 200 200" role="img" aria-label="${stories[index][0]}"><defs><clipPath id="${clipId}"><path d="${C.observedPath(angles[index], 100, 80)}"/></clipPath></defs><image href="${moonURL}" x="20" y="20" width="160" height="160" clip-path="url(#${clipId})"/></svg>`;
    } else moon.innerHTML = C.observedMoonSVG(angles[index], moonURL, `sky-${ids[index]}`, stories[index][0]);
    moon.classList.add('revealed');
  }
  function renderGame() {
    const current = item(); const index = storyIndex(); const story = stories[index];
    $('#story').textContent = story[1]; renderSky(index, current.revealed);
    $('#prevStory').disabled = state.current === 0; $('#nextStory').hidden = !current.placed;
    $('#nextStory').textContent = completed() === 8 ? '前往結算頁 →' : '下一個月亮故事 →';
    const answers = $('#answers'); answers.replaceChildren();
    if (!current.answered && !current.placed) {
      currentOptions(index).forEach(option => { const button = document.createElement('button'); button.type = 'button'; button.textContent = stories[option][0]; button.addEventListener('click', () => answer(option)); answers.append(button); });
      $('#hint').textContent = '觀察時間、方位和亮面後，選一個名稱。';
    } else if (current.placed) $('#hint').textContent = '本題已完成，可閱讀故事、聆聽語音或前往下一題。';
    else $('#hint').textContent = '答對了！請拖曳金色名稱，或先點選名稱再點選位置。';
    renderTag(); renderOrbit(); updateHeader();
  }
  function answer(choice) {
    const current = item(); const index = storyIndex();
    if (current.answered || current.placed) return;
    if (choice !== index) { current.wrongAnswer += 1; addScore(-10); $('#hint').textContent = '再讀一次故事，找找形狀、時間與方位的線索。'; return; }
    current.answered = true; current.answerScore = 200; addScore(200); renderGame();
  }
  function clearSelection() { selected = false; $('#bank .tag')?.classList.remove('selected'); document.querySelectorAll('.slot').forEach(slot => slot.classList.remove('drop-target')); }
  function selectTag() { const current = item(); if (!current.answered || current.placed) return; selected = true; $('#bank .tag')?.classList.add('selected'); document.querySelectorAll('.slot:not(.done)').forEach(slot => slot.classList.add('drop-target')); $('#hint').textContent = '已選取名稱，請點選你判斷的位置。'; }
  function place(targetId) {
    const current = item(); if (!current.answered || current.placed) return;
    clearSelection();
    if (targetId !== current.id) { current.wrongPlace += 1; addScore(-10); $('#hint').textContent = '放錯位置，−10 戰鬥力。金色名稱已回到原處，請再試。'; renderTag(); return; }
    current.placed = true; current.revealed = true; current.placeScore = 100; addScore(100); $('#hint').textContent = '名稱已固定，+100 戰鬥力！'; renderGame();
  }
  function beginDrag(event) {
    const current = item(); if (!current.answered || current.placed || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault(); clearSelection(); moved = false; pointerId = event.pointerId; startX = event.clientX; startY = event.clientY;
    ghost = event.currentTarget.cloneNode(true); ghost.className = 'tag drag'; document.body.append(ghost); event.currentTarget.setPointerCapture(pointerId); followDrag(event); $('#hint').textContent = '拖曳到你判斷正確的命名框後放開。';
  }
  function followDrag(event) {
    if (!ghost || event.pointerId !== pointerId) return;
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6) moved = true;
    ghost.style.left = `${event.clientX}px`; ghost.style.top = `${event.clientY}px`;
    document.querySelectorAll('.slot:not(.done)').forEach(slot => { const r = slot.getBoundingClientRect(); slot.classList.toggle('drop-target', event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom); });
  }
  function finishDrag(event) {
    if (!ghost || event.pointerId !== pointerId) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.slot');
    ghost.remove(); ghost = null; pointerId = null; document.querySelectorAll('.slot').forEach(slot => slot.classList.remove('drop-target'));
    if (target) place(target.dataset.phaseId); else { clearSelection(); $('#hint').textContent = '沒有放到命名框，金色名稱已回到原處。'; }
    window.setTimeout(() => { moved = false; }, 0);
  }
  window.addEventListener('pointermove', followDrag); window.addEventListener('pointerup', finishDrag); window.addEventListener('pointercancel', finishDrag);

  function simulationPhase(day) { return Math.round((day / 29.5) * 8) % 8; }
  function renderSimulation() {
    const day = Math.max(0, Math.min(29.5, simState.day)); const radians = day / 29.5 * Math.PI * 2;
    const angle = day / 29.5 * 360; const lit = (1 - Math.cos(radians)) / 2;
    const x = 330 - 140 * Math.sin(radians); const y = 400 - 140 * Math.cos(radians);
    $('#simMoonDark').setAttribute('cx', x.toFixed(1)); $('#simMoonDark').setAttribute('cy', y.toFixed(1));
    $('#simMoon').setAttribute('x', (x - 28).toFixed(1)); $('#simMoon').setAttribute('y', (y - 28).toFixed(1));
    $('#simSunlitPath').setAttribute('d', `M${(x - 28).toFixed(1)} ${(y - 28).toFixed(1)}H${(x + 28).toFixed(1)}V${y.toFixed(1)}H${(x - 28).toFixed(1)}Z`);
    $('#earthSight').setAttribute('x2', x.toFixed(1)); $('#earthSight').setAttribute('y2', y.toFixed(1));
    const phase = simulationPhase(day); const observedAngle = angle % 360;
    $('#observeMoon').innerHTML = C.observedMoonSVG(observedAngle, moonURL, `sim-observed-${Math.round(day * 10)}`, simNames[phase]);
    $('#phaseName').textContent = simNames[phase]; $('#simDay').textContent = day.toFixed(1); $('#simAngle').textContent = Math.round(angle).toString(); $('#simLit').textContent = (lit * 100).toFixed(1); $('#simSlider').value = day.toFixed(1); $('#simOutput').textContent = `第 ${day.toFixed(1)} 天`;
    $('#simExplain').textContent = phase === 0 ? '新月接近太陽方向，通常肉眼不容易看見。' : `目前為 ${simNames[phase]}；亮面以連續的理想化模型呈現。`;
  }
  function animationStep(stamp) { if (!simState.playing) return; if (!simState.stamp) simState.stamp = stamp; const elapsed = stamp - simState.stamp; simState.stamp = stamp; simState.day += elapsed / 1000 * (29.5 / 30); if (simState.day >= 29.5) { simState.day = 29.5; simState.playing = false; } renderSimulation(); if (simState.playing) simState.frame = requestAnimationFrame(animationStep); }
  function playSimulation() { if (simState.day >= 29.5) simState.day = 0; simState.playing = true; simState.stamp = 0; cancelAnimationFrame(simState.frame); simState.frame = requestAnimationFrame(animationStep); }
  function stopSimulation() { simState.playing = false; cancelAnimationFrame(simState.frame); }
  function jumpPhase(step) { stopSimulation(); const current = simulationPhase(simState.day); const next = (current + step + 8) % 8; simState.day = simDays[next]; renderSimulation(); }
  function animateFinalScore() { const target = state.score; const start = performance.now(); const duration = 900; const tick = now => { const progress = Math.min(1, (now - start) / duration); $('#final').textContent = Math.round(target * (1 - Math.pow(1 - progress, 3))); if (progress < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  function enterFinish() { $('#final').textContent = '0'; show('finish'); animateFinalScore(); simState.day = 0; renderSimulation(); playSimulation(); }

  function enterGame() { stopSpeech(); show('game'); $('#status').textContent = '閱讀故事、選擇名稱並完成放置。'; renderGame(); }
  function resetChallenge() { if (!confirm('確定清除本關紀錄並重新洗牌嗎？')) return; state = fresh(); save(); renderGame(); }
  $('#forward').addEventListener('click', enterGame);
  $('#back').addEventListener('click', () => { stopSpeech(); show('intro'); $('#status').textContent = '閱讀任務說明後開始。'; });
  $('#voice').addEventListener('click', () => { if (!$('#intro').classList.contains('active')) return; const text = '歡迎來到第四關，古人的月亮命名簿。古人用長久觀察，為月亮不同的模樣留下名字。第一步，閱讀故事，找出月亮的形狀、時間與方位線索。第二步，從兩個月相名稱中，選出正確答案。第三步，將答對後出現的金色名稱，拖曳到正確的月相旁。你也可以先點選名稱，再點選正確的位置。第四步，每完成一個月相的命名，就能收集戰鬥力。完成八個月相後，就能解鎖最後的宇宙任務。準備好了嗎？請按下開始任務。'; speak(text); });
  $('#readStory').addEventListener('click', () => speak($('#story').textContent));
  $('#readQ').addEventListener('click', () => speak(`題目：這個月相的名稱是？選項是：${[...$('#answers button')].map(button => button.textContent).join('，')}`));
  $('#readHint').addEventListener('click', () => speak($('#hint').textContent));
  $('#stop').addEventListener('click', stopSpeech);
  $('#prevStory').addEventListener('click', () => { if (state.current > 0) { state.current -= 1; save(); renderGame(); } });
  $('#nextStory').addEventListener('click', () => { if (!item().placed) return; if (completed() === 8) { enterFinish(); return; } state.current = Math.min(7, state.current + 1); save(); renderGame(); });
  $('#simPlay').addEventListener('click', playSimulation); $('#simPause').addEventListener('click', stopSimulation); $('#simReplay').addEventListener('click', () => { simState.day = 0; renderSimulation(); playSimulation(); });
  $('#simPrev').addEventListener('click', () => jumpPhase(-1)); $('#simNext').addEventListener('click', () => jumpPhase(1)); $('#simSlider').addEventListener('input', event => { stopSimulation(); simState.day = Number(event.target.value); renderSimulation(); });
  $('#simVoice').addEventListener('click', () => speak(`現在是${$('#phaseName').textContent}，經過${$('#simDay').textContent}天，公轉角度${$('#simAngle').textContent}度，從地球看見的亮面約為${$('#simLit').textContent}%。${$('#simExplain').textContent}`)); $('#simStop').addEventListener('click', stopSpeech);
  $('#returnResults').addEventListener('click', () => { show('game'); renderGame(); $('#status').textContent = '可閱讀已完成的故事與命名成果。'; });
  const retry = document.createElement('button'); retry.type = 'button'; retry.id = 'retry'; retry.textContent = '重新挑戰'; retry.className = 'tool-button'; retry.addEventListener('click', resetChallenge); $('#back').before(retry);
  state = load(); updateHeader();
})();
