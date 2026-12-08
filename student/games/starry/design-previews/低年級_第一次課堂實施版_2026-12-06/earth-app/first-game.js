(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const data = window.GateOneData;
  const key = 'g1-relative-motion-v1';
  if(new URLSearchParams(location.search).has('reset-demo')) {
    sessionStorage.removeItem(key);
    history.replaceState(null, '', `${location.pathname}?amidakuji-ready`);
  }
  const colors = Object.fromEntries(data.routes.map(r => [r.id, r.color]));
  const initial = () => ({page:1,power:0, routes:Object.fromEntries(data.routes.map((r,i) => [r.id,{step:0,done:false,unlocked:i===0}])),answers:[false,false],question:0,spin:12,structureVersion:2});
  let state;
  try { state = {...initial(), ...JSON.parse(sessionStorage.getItem(key) || 'null')}; } catch { state = initial(); }
  state.routes ||= initial().routes; state.answers ||= [false,false];
  data.routes.forEach((r,i)=>{
    state.routes[r.id] ||= {step:0,done:false,unlocked:i===0};
    if(typeof state.routes[r.id].unlocked !== 'boolean') state.routes[r.id].unlocked = state.routes[r.id].done || (i===0 || data.routes.slice(0,i).every(prev=>state.routes[prev.id]?.done));
  });
  if (state.structureVersion !== 2) {
    if (state.page === 4 && !state.answers.every(Boolean)) state.page = 3;
    else if (state.page >= 4) state.page = 4;
    state.structureVersion = 2;
  }
  let activeRoute = null, pointer = null, livePoint = null, spinPlaying = false, spinFrame = 0, spinStamp = 0;

  const save = () => { sessionStorage.setItem(key, JSON.stringify(state)); window.RelativeMotionRecord = {power:state.power,routes:data.routes.filter(r=>state.routes[r.id].done).map(r=>r.id),inferences:[...state.answers]}; };
  const completed = () => data.routes.filter(r => state.routes[r.id].done).length;
  const maxPage = () => completed() === 4 ? (state.answers.every(Boolean) ? 4 : 3) : 2;
  const show = id => { document.querySelectorAll('.page').forEach(p => p.classList.toggle('active',p.id===id)); };
  const pageIds = ['page-story','page-maze','page-infer','page-spin'];
  const pop = text => { const e=$('#scorePop'); e.className=text.startsWith('+')?'score-plus':'score-hint'; e.textContent=text; setTimeout(()=>{e.textContent='';e.className='';},900); };
  const addPower = points => { state.power=Math.min(800,state.power+points); save(); header(); pop(`+${points}`); };
  const header = () => { $('#power').textContent=state.power; if($('#finalPower')) $('#finalPower').textContent=state.power; $('#progress').textContent=`${state.page} / 4`; $('#back').disabled=state.page===1; $('#next').textContent=state.page===1?'開始挑戰':state.page===4?'第一關完成 ✓':'下一步 →'; $('#next').disabled=state.page===2&&completed()<4 || state.page===3&&!state.answers.every(Boolean); };
  const go = n => { const allowed = maxPage(); state.page=Math.max(1,Math.min(n,allowed)); show(pageIds[state.page-1]); if(state.page===2)renderMaze(); if(state.page===3)renderQuestions(); if(state.page===4){renderSpin();} else stopSpin(); $('#status').textContent=statusText(); save(); header(); };
  const statusText = () => ({1:'從天神的工作日誌開始。',2:completed()===4?'四筆觀察都收集完成，可以繼續。':'從上方人物正在做的事出發，推論下方看起來在動的結果。',3:'答錯不扣分，可以重新思考。',4:'完成地球自轉觀察，第一關最高可得 800 戰鬥力。'})[state.page];

  function scientistSVG(id,label) {
    const pos={bird:'0%',objects:'33.333%',people:'66.666%',platform:'100%'}[id] || '0%';
    return `<div class="storybook-scene scene-${id}" role="img" aria-label="Q版男孩${label}情境插圖" style="--scene-pos:${pos}"></div>`;
  }
  function storyPerson(id,x) {
    const clothes={bird:'#d97a65',objects:'#5fa2ad',people:'#a47bb6',platform:'#7da16e'}[id];
    return `<g transform="translate(${x},164)"><circle cx="34" cy="28" r="18" fill="#f6c9a2"/><path d="M15 25Q34 3 53 25V14Q34 0 15 14Z" fill="#314969"/><path d="M14 80Q17 45 34 45T54 80Z" fill="${clothes}"/><path d="M24 77v18M43 77v18" stroke="#2b415d" stroke-width="9" stroke-linecap="round"/><circle cx="28" cy="29" r="2.4" fill="#162a47"/><circle cx="41" cy="29" r="2.4" fill="#162a47"/><path d="M29 38q5 5 10 0" fill="none" stroke="#a45050" stroke-width="2.5" stroke-linecap="round"/></g>`;
  }
  function storyArtwork() {
    return `<div class="storybook-cast" aria-label="四位繪本風格的天文科學家準備收集觀察線索"><div class="storybook-scene scene-bird"></div><div class="storybook-scene scene-objects"></div><div class="storybook-scene scene-people"></div><div class="storybook-scene scene-platform"></div><p>一起找出「誰在動」！</p></div>`;
  }

  function cardIcon(id) {
    const shapes={
      bird:'<path d="M5 42Q17 21 35 32q10 8 18-2l-5 13q-13 12-29 0l-14 5Z" fill="#9b6757"/><path d="M32 31l15-9 8 4-14 7" fill="#eba75e"/><circle cx="38" cy="31" r="2" fill="#12284e"/><path d="M9 49h42" stroke="#648c77" stroke-width="4" stroke-linecap="round"/>',
      objects:'<circle cx="17" cy="25" r="13" fill="#7faea0"/><circle cx="41" cy="31" r="14" fill="#85b9a8"/><path d="M17 37v15M41 45v7" stroke="#75654f" stroke-width="7" stroke-linecap="round"/><path d="M7 52h47" stroke="#6c967d" stroke-width="4"/>',
      people:'<path d="M5 48Q17 18 29 44Q42 17 55 48V54H5Z" fill="#6d9f9a"/><g fill="#263d61"><circle cx="20" cy="27" r="6"/><path d="M13 45q7-18 14 0"/><circle cx="43" cy="27" r="6"/><path d="M36 45q7-18 14 0"/></g>',
      platform:'<rect x="5" y="41" width="50" height="12" rx="2" fill="#8f7d68"/><path d="M5 49h50" stroke="#e7c59f" stroke-width="3"/><g fill="#34465e"><circle cx="20" cy="25" r="6"/><path d="M14 40q6-17 12 0"/><circle cx="42" cy="25" r="6"/><path d="M36 40q6-17 12 0"/></g>'
    };
    return `<svg viewBox="0 0 60 56" aria-hidden="true">${shapes[id]}</svg>`;
  }
  function renderStarts() { $('#starts').innerHTML=[...data.routes].sort((a,b)=>a.startLane-b.startLane).map(r=>`<button type="button" class="start-card ${activeRoute===r.id?'active':''} ${state.routes[r.id].done?'complete':''} ${state.routes[r.id].unlocked?'':'locked'}" data-route="${r.id}" style="--route:${r.color}" ${state.routes[r.id].unlocked?'':'disabled'}>${scientistSVG(r.id,r.scientist)}<span>${r.finish}</span>${state.routes[r.id].unlocked?'':'<small>完成前一題後解鎖</small>'}</button>`).join(''); $('#starts').querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>beginRoute(e,b.dataset.route))); }
  function renderFinishes() { $('#finishes').innerHTML=[...data.routes].sort((a,b)=>a.finishLane-b.finishLane).map(r=>`<button type="button" class="finish-card ${state.routes[r.id].done?'complete':''}" style="--route:${r.color}" tabindex="-1">${cardIcon(r.id)}<span>${r.start}</span></button>`).join(''); }
  function poly(points){return points.map(p=>p.join(',')).join(' ')}
  function drawMaze() {
    const svg=$('#mazeSvg');
    const base=`<g class="maze-grid">${data.grid.lanes.map(x=>`<line x1="${x}" y1="${data.grid.top}" x2="${x}" y2="${data.grid.bottom}"/>`).join('')}${data.grid.bridges.map(b=>`<line x1="${b.left}" y1="${b.y}" x2="${b.right}" y2="${b.y}"/>`).join('')}</g>`;
    const traces=data.routes.map(r=>{
      const s=state.routes[r.id];
      const walked=r.points.slice(0,s.step+1);
      if(activeRoute===r.id && livePoint) walked.push([livePoint.x,livePoint.y]);
      return walked.length>1?`<polyline class="maze-trace ${activeRoute===r.id?'live':''}" style="--route:${r.color}" points="${poly(walked)}"/>`:'';
    }).join('');
    svg.innerHTML=base+traces;
  }
  function renderChips(){ $('#recordChips').innerHTML=data.routes.map(r=>`<div class="record-chip ${state.routes[r.id].done?'':'locked'}" style="--route:${r.color}">${state.routes[r.id].done?'✓':'○'} ${r.scientist}<br><small>${r.moving}</small></div>`).join(''); }
  function renderMaze(){
    renderStarts();renderFinishes();drawMaze();renderChips();
    const latestDone=[...data.routes].reverse().find(r=>state.routes[r.id].done);
    if(latestDone) selectScenario(latestDone);
    if(completed()===4)$('#mazeHint').textContent='四條路線皆完成！彩色路線與四筆觀察已完整保留。';
  }
  function toSvg(e){const svg=$('#mazeSvg'),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
  const distance=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/d));return Math.hypot(p.x-(a[0]+t*dx),p.y-(a[1]+t*dy));};
  function beginRoute(e,id){
    const routeState=state.routes[id];
    if(routeState.done || !routeState.unlocked)return;
    e.preventDefault();
    activeRoute=id;
    pointer=e.pointerId;
    livePoint=null;
    $('#mazeWrap').setPointerCapture(pointer);
    $('#mazeHint').textContent='從人物正在做的事出發，沿著白色路線推論結果；遇到橫向岔路，要記得轉彎喔！';
    renderMaze();
  }
  function resumeRoute(e){if(!activeRoute||pointer!==null)return;const r=data.routes.find(x=>x.id===activeRoute),s=state.routes[r.id],p=toSvg(e),last=r.points[s.step];if(Math.hypot(p.x-last[0],p.y-last[1])<44){pointer=e.pointerId;$('#mazeWrap').setPointerCapture(pointer);}}
  function followRoute(e){
    if(pointer!==e.pointerId||!activeRoute)return;
    const r=data.routes.find(x=>x.id===activeRoute),s=state.routes[r.id],p=toSvg(e),next=r.points[s.step+1];
    if(!next)return;
    if(distance(p,r.points[s.step],next)>34){
      livePoint=null;
      drawMaze();
      $('#mazeHint').textContent='遇到岔路，要記得轉彎喔！請回到最後一個金色節點繼續。';
      return;
    }
    livePoint=p;
    drawMaze();
    if(Math.hypot(p.x-next[0],p.y-next[1])<28){
      s.step++;
      livePoint=null;
      drawMaze();
      if(s.step===r.points.length-1)finishRoute(r);
    }
  }
  function releaseRoute(e){if(pointer===e.pointerId){pointer=null;livePoint=null;drawMaze();}}
  function finishRoute(r){
    if(state.routes[r.id].done)return;
    state.routes[r.id].done=true;
    const currentIndex=data.routes.findIndex(item=>item.id===r.id);
    const next=data.routes[currentIndex+1];
    if(next) state.routes[next.id].unlocked=true;
    activeRoute=null;
    addPower(100);
    renderMaze();
    selectScenario(r);
    $('#mazeHint').textContent=`完成！${r.action}時，${r.moving}實際靜止；原來是觀察者自己在移動，才會覺得它在動。+100 戰鬥力。`;
    save();header();
  }
  function scenarioSVG(type){
    if(type==='train') return `<div class="train-cabin" aria-hidden="true"><div class="train-window-scenery"></div><div class="train-window-frame"></div></div>`;
    const id={bike:'bird',spin:'objects',cup:'people',train:'platform'}[type];
    return `<div class="scenario-backdrop scene-${id}" aria-hidden="true"></div><div class="scenario-character scene-${id}" aria-hidden="true"></div>`;
  }
  function selectScenario(r){$('#scenarioStage').innerHTML=scenarioSVG(r.scene);$('#scenarioStage').classList.remove('paused');$('#scenarioStage').classList.add('running');$('#scenarioTitle').textContent='原來是自己在移動！';$('#scenarioCopy').textContent=r.scene==='train'?'坐在火車車廂裡看窗外時，月台上的人其實靜止；是火車上的我們正在移動，所以窗外景物看起來向後移動。':`${r.scientist}${r.action}時，${r.moving}其實靜止。因為觀察者自己正在移動，所以才會覺得周圍的${r.moving}在動。`;}
  function scenarioControl(action){
    const stage=$('#scenarioStage');
    if(!stage.querySelector('.scenario-character, .train-window-scenery')) return;
    if(action==='play') { stage.classList.add('running'); stage.classList.remove('paused'); }
    if(action==='pause') { stage.classList.add('paused'); }
    if(action==='replay') { stage.classList.remove('paused','running'); void stage.offsetWidth; stage.classList.add('running'); }
  }

  function renderEvidence(){ $('#evidenceList').innerHTML=data.routes.map((r,i)=>`<div class="evidence ${state.answers[0]?'lit':''}"><b>${r.scientist}</b><br>${r.action}</div>`).join(''); }
  function renderQuestions(){const q=data.questions[state.question];$('#questionArea').innerHTML=`<div class="question-card"><h3>第 ${state.question+1} 題</h3><p class="copy">${q.prompt}</p><div class="answers">${q.options.map((o,i)=>`<button class="phase-answer" data-answer="${i}">${'ABC'[i]}．${o}</button>`).join('')}</div></div>`;$('#questionArea').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>answerQuestion(+b.dataset.answer)));renderEvidence();}
  function answerQuestion(choice){const q=data.questions[state.question],buttons=[...document.querySelectorAll('#questionArea button')];if(choice!==q.answer){buttons[choice].classList.add('wrong');$('#inferFeedback').textContent='再看一次四筆觀察：原本靜止的景物，為什麼看起來會移動？不扣分。';return;}buttons.forEach(b=>b.disabled=true);buttons[choice].classList.add('correct');if(!state.answers[state.question]){state.answers[state.question]=true;addPower(200);}$('#inferFeedback').textContent=`答對了！${q.explain}`;if(state.question===0&&new URLSearchParams(location.search).has('lowGrade')){save();setTimeout(()=>{window.top.location.href='../second-low.html';},500);return;}if(state.question===0){renderEvidence();setTimeout(()=>{state.question=1;renderQuestions();$('#inferFeedback').textContent='第一題完成，接著思考地球與太陽的視運動。';},900);}else{save();header();}}

  function spinSVG(time){const angle=time/24*360,rad=angle*Math.PI/180,px=330+Math.sin(rad)*68,py=276-Math.cos(rad)*68;return `<svg viewBox="0 0 660 460" preserveAspectRatio="xMidYMid meet" aria-label="太陽固定、地球逆時針自轉"><defs><marker id="sunDown" markerWidth="8" markerHeight="8" refX="4" refY="7" orient="auto"><path d="M0 0L8 0L4 8Z" fill="#ffd45d"/></marker><marker id="rot" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#8be0ff"/></marker><clipPath id="earthClip"><circle cx="330" cy="276" r="94"/></clipPath></defs><text x="28" y="38" fill="#9eeaff" font-size="22" font-weight="800">北極上方俯視・地球逆時針自轉</text><circle cx="330" cy="92" r="43" fill="#ffd45d"/><g stroke="#ffd45d" stroke-width="4" marker-end="url(#sunDown)"><line x1="180" y1="145" x2="180" y2="190"/><line x1="255" y1="145" x2="255" y2="190"/><line x1="330" y1="145" x2="330" y2="190"/><line x1="405" y1="145" x2="405" y2="190"/><line x1="480" y1="145" x2="480" y2="190"/></g><circle cx="330" cy="276" r="94" fill="#0c3268"/><path d="M236 182H424V276H236Z" fill="#70c8ec" clip-path="url(#earthClip)"/><circle cx="330" cy="276" r="94" fill="none" stroke="#eaf8ff" stroke-width="3"/><path d="M245 276A85 85 0 0 0 282 354" fill="none" stroke="#8be0ff" stroke-width="5" marker-end="url(#rot)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12" fill="#ff7890" stroke="white" stroke-width="3"/><text x="${px.toFixed(1)}" y="${(py+5).toFixed(1)}" text-anchor="middle" fill="#10284d" font-size="13" font-weight="900">我</text><text x="330" y="282" text-anchor="middle" fill="white" font-size="21" font-weight="900">地球</text></svg>`;}
  function renderSpin(){const t=state.spin;$('#spinSpace').innerHTML=spinSVG(t);$('#spinSlider').value=t;const phase=t<6?'黑夜':t<12?'日出':t<18?'白天':'日落';const positions={黑夜:'-15%',日出:'9%',白天:'47%',日落:'83%'};$('#sunView').innerHTML=`<div class="sun" style="left:${positions[phase]}"></div><div class="observer">◉</div><div class="horizon-labels"><span>東</span><span>南</span><span>西</span></div>`;$('#spinTime').textContent=`${String(Math.floor(t)%24).padStart(2,'0')}:${String(Math.round((t%1)*60)).padStart(2,'0')}`;$('#spinReadout').textContent=`現在是${phase}。這是理想化示意；實際日出、日落時間會隨季節與地點改變。`;}
  function spinTick(now){if(!spinPlaying)return;if(!spinStamp)spinStamp=now;state.spin=(state.spin+(now-spinStamp)/1000*2)%24;spinStamp=now;renderSpin();spinFrame=requestAnimationFrame(spinTick);}
  function startSpin(){if(spinPlaying)return;spinPlaying=true;spinStamp=0;spinFrame=requestAnimationFrame(spinTick)}function stopSpin(){spinPlaying=false;cancelAnimationFrame(spinFrame)}
  function readText(){if(state.page===1)return '天神的工作日誌。每天看見太陽從東方升起，再從西方落下。但是地球上的人感覺不到自己正在移動。究竟是太陽在動，還是我們自己在動？';if(state.page===2)return '先點選上方觀察圖，沿著路線滑動。每遇到橫線岔路，要轉彎後再繼續往下。';if(state.page===3)return data.questions[state.question].prompt;return '地球由西向東自轉，因此我們每天看見太陽大致由東方升起、西方落下。';}
  function speak(){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(readText());u.lang='zh-TW';u.rate=.82;speechSynthesis.speak(u);$('#voice').textContent='■ 停止朗讀';}function stopSpeech(){speechSynthesis.cancel();$('#voice').textContent='🔊 語音說明';}

  $('#storyArt').innerHTML=storyArtwork();
  $('#mazeWrap').addEventListener('pointerdown',resumeRoute);$('#mazeWrap').addEventListener('pointermove',followRoute);$('#mazeWrap').addEventListener('pointerup',releaseRoute);$('#mazeWrap').addEventListener('pointercancel',releaseRoute);
  $('#clearActive').addEventListener('click',()=>{if(!activeRoute){$('#mazeHint').textContent='先點選一張尚未完成的上方觀察圖。';return;}const r=data.routes.find(x=>x.id===activeRoute),s=state.routes[activeRoute];$('#mazeHint').textContent=`請從第 ${s.step+1} 個亮起節點繼續 ${r.start} 的路線。`;});
  $('#scenarioPlay').onclick=()=>scenarioControl('play');$('#scenarioPause').onclick=()=>scenarioControl('pause');$('#scenarioReplay').onclick=()=>scenarioControl('replay');
  $('#back').onclick=()=>go(state.page-1);$('#next').onclick=()=>{if(state.page<4)go(state.page+1);else window.top.location.href='../index.html'};$('#voice').onclick=()=>speechSynthesis.speaking?stopSpeech():speak();
  $('#spinPlay').onclick=startSpin;$('#spinPause').onclick=stopSpin;$('#spinReplay').onclick=()=>{state.spin=12;renderSpin();startSpin()};$('#spinSlider').oninput=e=>{state.spin=+e.target.value;renderSpin();stopSpin();};$('#toGate2').hidden=true;
  go(state.page);
})();
