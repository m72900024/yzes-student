(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const data = window.GateTwoData;
  const key = 'gate-two-observation-v2';
  const pages = ['intro','experiment','daycycle','debate','models','modelQuestion','planets','finalQuestions','finish'];
  const empty = () => ({page:0,power:0,observation:0,records:[false,false,false,false],turned:false,optionOrders:[null,null,null,null],modelAnswered:false,finalIndex:0,finalAnswered:[false,false],planetSpeed:1,day:12,comicPage:0,comicActive:0,comicReadPages:[false,false,false,false],cosmosDay:0,cosmosLimitYears:30,cosmosSpeed:1,cosmosTrails:true,cosmosNames:true,observerOrder:null,observerIndex:0,observerAnswered:[false,false,false],solarDay:0,solarLimitYears:30,solarSpeed:1,solarNames:true,solarOrbits:true,solarSelected:'earth'});
  let state; try { state = {...empty(),...JSON.parse(sessionStorage.getItem(key)||'null')}; } catch { state=empty(); }
  if(!Array.isArray(state.solarFinalOrder))state.solarFinalOrder=null;
  if(typeof state.solarFinalAnswered!=='boolean')state.solarFinalAnswered=false;
  // 教師驗收可直接檢視複習動畫；一般學生流程不會使用此參數。
  if(new URLSearchParams(location.search).has('previewDay')){state=empty();state.records=[true,true,true,true];state.power=400;state.page=2;}
  if(new URLSearchParams(location.search).has('previewComic')){state=empty();state.records=[true,true,true,true];state.power=400;state.page=3;}
  if(new URLSearchParams(location.search).has('previewUniverse')){state=empty();state.records=[true,true,true,true];state.power=400;state.page=4;}
  if(new URLSearchParams(location.search).has('previewCosmos')){state=empty();state.records=[true,true,true,true];state.power=400;state.page=5;}
  if(new URLSearchParams(location.search).has('previewObserver')){state=empty();state.records=[true,true,true,true];state.power=400;state.page=6;state.observerOrder=Math.random()<.5?['helio','geo']:['geo','helio'];}
  if(new URLSearchParams(location.search).has('previewSolar')){state=empty();state.records=[true,true,true,true];state.power=800;state.observerAnswered=[true];state.page=7;}
  if(new URLSearchParams(location.search).has('previewSolarFinal')){state=empty();state.records=[true,true,true,true];state.power=800;state.observerAnswered=[true];state.page=8;}
  if(new URLSearchParams(location.search).has('previewSolarSummary')){state=empty();state.records=[true,true,true,true];state.power=1000;state.observerAnswered=[true];state.solarFinalAnswered=true;state.page=9;}
  let dayFrame=0, dayPlaying=false, dayStamp=0, dayRun=12, dayCompleted=false, planetFrame=0, planetPlaying=true, planetStamp=0, planetTime=0, comicPlaying=false, cosmosFrame=0, cosmosPlaying=false, cosmosStamp=0, solarFrame=0, solarPlaying=false, solarStamp=0;
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
  const save = () => sessionStorage.setItem(key,JSON.stringify(state));
  const add = amount => { state.power += amount; save(); header(); const pop=$('#scorePop');pop.textContent=`+${amount}`;pop.className='score-plus';setTimeout(()=>pop.className='',900); };
  const speak = text => { speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text);u.lang='zh-TW';u.rate=.82;speechSynthesis.speak(u); };
  const stop = () => { comicPlaying=false; speechSynthesis.cancel(); };
  const completedObs = () => state.records.filter(Boolean).length;
  const completedQs = () => (state.modelAnswered?1:0)+state.finalAnswered.filter(Boolean).length;
  function header(){ const readyDay=state.page===1&&completedObs()===4; $('#power').textContent=state.power; $('#progress').textContent=`${completedObs()} / 4`; $('#back').disabled=state.page===0; $('#forward').textContent=state.page===0?'開始實驗':'看看地球的一天'; $('#forward').hidden=!(state.page===0||readyDay); $('#forward').disabled=false; }
  function show(index){ stop(); dayPlaying=false;cosmosPlaying=false;solarPlaying=false;cancelAnimationFrame(dayFrame);cancelAnimationFrame(cosmosFrame);cancelAnimationFrame(solarFrame);state.page=clamp(index,0,9);document.querySelectorAll('.page').forEach((page,i)=>page.classList.toggle('active',i===state.page)); $('#status').textContent=status(); if(state.page===1)renderExperiment();if(state.page===2)renderDayCycle();if(state.page===3)renderComic();if(state.page===5)renderCosmos();if(state.page===6)renderObserverChallenge();if(state.page===7)renderSolarExplore();if(state.page===8)renderSolarFinal();if(state.page===9)renderSolarSummary();save();header(); }
  function status(){return state.page===0?'閱讀實體操作說明後開始。':state.page===2?'拖曳時間軸，觀察地球自轉與校園天空同步變化。':state.page===3?'閱讀托勒密的故事，點選任一格可播放朗讀。':state.page===4?'閱讀引導後，啟動宇宙。':state.page===5?'同步比較以太陽與地球為中心的天體運動軌跡。':state.page===6?'比較兩張軌跡圖，完成宇宙觀察家挑戰。':state.page===7?'點選行星圖卡，探索八大行星的不同特色。':state.page===8?'選擇八大行星共同繞行的天體。':state.page===9?'回顧第二關的探索成果。':completedObs()===4?'四次晝夜觀察已完成，可以看看地球的一天。':'依序完成本次實體操作、觀察與記錄。';}
  function studentSVG(angle=0){ const turn=-angle; return `<svg viewBox="0 0 500 420" preserveAspectRatio="xMidYMid meet"><circle cx="250" cy="58" r="35" fill="#ffd45d"/><text x="250" y="63" text-anchor="middle" fill="#51370a" font-size="15" font-weight="900">固定光源</text><g stroke="#ffd45d" stroke-width="4"><line x1="250" y1="98" x2="250" y2="150"/><path d="M238 140L250 155L262 140" fill="none"/></g><text x="250" y="183" text-anchor="middle" fill="#ffe184" font-size="18" font-weight="800">面向光源</text><g transform="rotate(${turn} 250 275)"><ellipse cx="250" cy="350" rx="75" ry="16" fill="#071a3c"/><circle cx="250" cy="235" r="42" fill="#f4c18b" stroke="#fff4da" stroke-width="3"/><path d="M208 234Q250 180 292 234V214Q250 175 208 214Z" fill="#66c9ed"/><circle cx="234" cy="240" r="4" fill="#172443"/><circle cx="266" cy="240" r="4" fill="#172443"/><path d="M237 262Q250 271 263 262" fill="none" stroke="#9a4d43" stroke-width="3"/><path d="M211 286Q250 265 289 286L302 345H198Z" fill="#2b91ca"/><path d="M211 292L172 324M289 292L328 324" stroke="#f4c18b" stroke-width="13" stroke-linecap="round"/><path d="M226 345V378M274 345V378" stroke="#203c79" stroke-width="17" stroke-linecap="round"/></g><path d="M140 302A120 120 0 0 0 190 370" fill="none" stroke="#8be0ff" stroke-width="6"/><path d="M176 358L194 374L172 379Z" fill="#8be0ff"/><text x="90" y="270" fill="#b9efff" font-size="17" font-weight="800">逆時針</text><text x="250" y="408" text-anchor="middle" fill="#fff" font-size="19" font-weight="900">學生 A・雙腳留在原地</text></svg>`; }
  function earthSVG(angle=0){ const a=angle*Math.PI/180,x=330-Math.sin(a)*77,y=315-Math.cos(a)*77,rays=[180,255,330,405,480].map(px=>`<line x1="${px}" y1="140" x2="${px}" y2="188" stroke="#ffd45d" stroke-width="4"/><path d="M${px-10} 188L${px+10} 188L${px} 204Z" fill="#ffd45d"/>`).join(''); return `<svg viewBox="0 0 660 520" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="earthClip"><circle cx="330" cy="315" r="95"/></clipPath></defs><text x="330" y="36" text-anchor="middle" fill="#b9efff" font-size="22" font-weight="800">北極上方俯視・地球逆時針自轉</text><circle cx="330" cy="84" r="42" fill="#ffd45d"/><text x="330" y="89" text-anchor="middle" fill="#51370a" font-size="16" font-weight="900">太陽</text>${rays}<text x="505" y="173" fill="#ffe184" font-size="16" font-weight="800">太陽光向下</text><circle cx="330" cy="315" r="95" fill="#092d62"/><path d="M235 220H425V315H235Z" fill="#5fc8e5" clip-path="url(#earthClip)"/><path d="M235 315H425V410H235Z" fill="#0a1731" clip-path="url(#earthClip)"/><circle cx="330" cy="315" r="95" fill="none" stroke="#eaf8ff" stroke-width="3"/><path d="M330 205A110 110 0 0 0 220 315" fill="none" stroke="#8be0ff" stroke-width="5"/><path d="M210 300L220 322L232 300Z" fill="#8be0ff"/><text x="205" y="252" fill="#b9efff" font-size="16" font-weight="800">逆時針</text><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="#ff8ba5" stroke="#fff" stroke-width="3"/><text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#12284e">A</text><text x="${x.toFixed(1)}" y="${(y-18).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">學生 A</text><text x="330" y="321" text-anchor="middle" fill="white" font-size="20" font-weight="900">地球</text></svg>`; }
  const shuffled = values => [...values].sort(()=>Math.random()-.5);
  function sceneCard(label, disabled){ const button=document.createElement('button');button.className=`sky-choice ${label}`;button.disabled=disabled;button.innerHTML=`<span class="choice-picture ${label}"><i></i><strong>${label}</strong></span>`;button.addEventListener('click',()=>answerObservation(label));return button; }
  function renderExperiment(){ const i=state.observation,current=data.observations[i],finished=completedObs()===4; const done=!finished&&state.records[i], angle=current?.angle ?? 270; const studentAssets=['第二關_俯視實體操作_立體圖_v3.png','第二關_俯視實體操作_左轉90度.png','第二關_俯視實體操作_轉180度.png','第二關_俯視實體操作_轉270度.png']; const studentAsset=studentAssets[Math.min(i,3)], arrowSide=i===3?' right':''; $('#studentDiagram').innerHTML=`<img src="assets/${studentAsset}" alt="從上方俯視的學生 A，依本次累計角度面向正確方向"><svg class="turn-arrow${arrowSide}" viewBox="0 0 100 100" aria-label="逆時針轉 90 度" style="transform:rotate(${-angle}deg)"><path d="M50 18A42 42 0 0 0 10 60"/><path d="M3 52L10 66L19 53Z"/></svg>`; $('#rotationDiagram').innerHTML=earthSVG(angle); $('#observationTitle').textContent=finished?'四次晝夜觀察完成':`第 ${i+1} 次觀察・累計轉動 ${current.angle}°`; $('#observationQuestion').textContent=finished?'完成四次觀察後，再轉 90° 就會回到起始位置。':(current.question||'依照學生 A 面向或背對固定光源的情況，現在的時間是哪個？請選擇。'); $('#observationPrompt').textContent=finished?'你已完成四次記錄。再原地逆時針轉 90°，就會回到起始位置，完成一天的自轉週期。':current.instruction; $('#rotateStudent').hidden=finished||done; $('#rotateStudent').disabled=false; const options=$('#observationOptions');options.replaceChildren(); if(!finished&&!done&&state.turned){if(!state.optionOrders[i])state.optionOrders[i]=shuffled(['白天','日落','黑夜','日出']);state.optionOrders[i].forEach(label=>options.append(sceneCard(label,false)));} const rec=$('#observationRecords');rec.innerHTML=data.observations.map((o,n)=>state.records[n]?`<div class="record done"><b>✓ 第 ${n+1} 次・${o.label}</b><span>${o.time}・累計 ${o.angle}°</span></div>`:`<div class="record"><b>○ 第 ${n+1} 次</b><span>待觀察</span></div>`).join(''); const cont=$('#observationContinue');cont.hidden=!done;cont.textContent=i===3?'完成四次觀察':'下一次觀察'; if(finished){$('#observationFeedback').textContent='觀察紀錄 4/4・戰鬥力 400。實際日出、日落時間會隨季節與地點改變。';}else if(done){$('#observationFeedback').textContent=`答對了！${current.time}・${current.explanation}`;}else if(state.turned){$('#observationFeedback').textContent='現在請從四張校園天空圖片中選擇你觀察到的時刻。';}else{$('#observationFeedback').textContent='請先完成本次實體操作，再按下金色按鈕開始觀察。';} }
  function answerObservation(label){ const i=state.observation;if(i>=4||!state.turned||state.records[i])return; const current=data.observations[i]; if(label!==current.label){$('#observationFeedback').textContent='再觀察一次：看看學生 A 是面向固定光源、背對光源，還是正在轉入／離開受光面。答錯不扣分。';return;}state.records[i]=true;add(100);renderExperiment();header();$('#status').textContent=status();}
  function nextObservation(){if(!state.records[state.observation])return;if(state.observation<3){state.observation++;state.turned=false;renderExperiment();header();}else{state.observation=4;state.turned=false;renderExperiment();header();}$('#status').textContent=status();}
  function period(day){const h=((day%24)+24)%24;return h<5?'黑夜':h<8?'日出':h<17?'白天':h<20?'日落':'黑夜';}
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  function skyTone(h){const stops=[[0,[4,12,42]],[6,[80,105,178]],[12,[100,188,233]],[18,[51,37,112]],[24,[4,12,42]]];let before=stops[0],after=stops.at(-1);for(let i=0;i<stops.length-1;i++){if(h>=stops[i][0]&&h<=stops[i+1][0]){before=stops[i];after=stops[i+1];break;}}const t=(h-before[0])/(after[0]-before[0]),top=mix(before[1],after[1],t),warm=h>=5&&h<=8?[255,179,94]:h>=17&&h<=20?[249,128,65]:top;return {top,bottom:mix(top,warm,.68)};}
  function earthDaySVG(h){const angle=(h-12)*15,a=angle*Math.PI/180,x=330-Math.sin(a)*78,y=315-Math.cos(a)*78,rays=[180,255,330,405,480].map(px=>`<line x1="${px}" y1="140" x2="${px}" y2="188" stroke="#ffd45d" stroke-width="4"/><path d="M${px-10} 188L${px+10} 188L${px} 204Z" fill="#ffd45d"/>`).join('');return `<svg viewBox="0 0 660 520" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="dayEarthClip"><circle cx="330" cy="315" r="96"/></clipPath></defs><text x="330" y="36" text-anchor="middle" fill="#b9efff" font-size="22" font-weight="800">北極上方俯視・地球逆時針自轉</text><circle cx="330" cy="84" r="42" fill="#ffd45d"/><text x="330" y="89" text-anchor="middle" fill="#51370a" font-size="16" font-weight="900">太陽</text>${rays}<g clip-path="url(#dayEarthClip)"><image href="../../月相重新設計預覽/assets/nasa-earth-pia18033.jpg" x="234" y="219" width="192" height="192" preserveAspectRatio="xMidYMid slice" transform="rotate(${angle} 330 315)"/><rect x="230" y="315" width="200" height="100" fill="#020b2cb5"/></g><circle cx="330" cy="315" r="96" fill="none" stroke="#eaf8ff" stroke-width="3"/><path d="M330 205A110 110 0 0 0 220 315" fill="none" stroke="#8be0ff" stroke-width="5"/><path d="M210 300L220 322L232 300Z" fill="#8be0ff"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#ff8ba5" stroke="#fff" stroke-width="3"/><text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#12284e">A</text><text x="330" y="321" text-anchor="middle" fill="white" font-size="19" font-weight="900">地球</text></svg>`;}
  function clockText(h){const hours=Math.floor(h)%24,minutes=Math.round((h%1)*60)%60;return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}`;}
  function renderDayCycle(){const h=((state.day%24)+24)%24,p=period(h),time=clockText(h);$('#dayCycleSpace').innerHTML=earthDaySVG(h);$('#daySlider').value=h;$('#dayOutput').textContent=time;const {top,bottom}=skyTone(h),rgba=(c,a)=>`rgba(${c.join(',')},${a})`,daytime=h>=5&&h<=19,progress=Math.max(0,Math.min(1,(h-6)/12)),sunX=(1-progress)*100,sunY=70-Math.sin(progress*Math.PI)*52,brightness=p==='黑夜'?'.28':p==='日落'?'.62':p==='日出'?'.76':'1';const sky=$('#campusSky');sky.innerHTML=`<img class="campus-photo" style="filter:brightness(${brightness}) saturate(${p==='黑夜'?'.6':'1'})" src="assets/yizai-elementary-campus.jpeg" alt="億載國小校園建築"><span class="sky-tint" style="background:linear-gradient(to bottom,${rgba(top,p==='白天'?'.12':p==='黑夜'?'.86':'.52')},${rgba(bottom,p==='白天'?'.08':p==='黑夜'?'.74':'.42')})"></span>${p==='黑夜'?'<span class="sky-stars" aria-hidden="true"></span>':''}<span class="sky-clock">${time}</span><span class="sky-sun" style="left:${sunX}%;top:${sunY}%;opacity:${daytime?1:0}"></span><span class="sky-directions"><b>西</b><b>南</b><b>東</b></span>`;const explain={白天:'白天：觀察者位於受光的一面，太陽在天空較高的位置。',日落:'日落：觀察者正從受光面轉入背光面，太陽在西方地平線附近。',黑夜:'黑夜：觀察者位於背光的一面，因此看不到太陽。',日出:'日出：觀察者正從背光面轉入受光面，太陽從東方地平線附近升起。'};$('#dayExplanation').textContent=explain[p];document.querySelectorAll('.quick-times button').forEach(b=>b.classList.toggle('active',Math.abs(Number(b.dataset.hour)-h)<.15));const recordHours=[12,18,0,6],labels=['白天','日落','黑夜','日出'];$('#dayRecords').innerHTML=recordHours.map((hour,i)=>`<div class="day-record ${Math.abs(hour-h)<.35?'active':''}"><b>第 ${i+1} 次・${labels[i]}</b><span>${String(hour).padStart(2,'0')}:00・累計 ${i*90}°</span></div>`).join('');$('#dayConclusion').hidden=!dayCompleted;}
  function dayTick(stamp){if(!dayPlaying)return;if(!dayStamp)dayStamp=stamp;dayRun+=(stamp-dayStamp)/1000;dayStamp=stamp;if(dayRun>=36){dayRun=12;state.day=12;dayPlaying=false;dayCompleted=true;renderDayCycle();return;}state.day=dayRun%24;renderDayCycle();dayFrame=requestAnimationFrame(dayTick);}
  function playDay(){if(dayPlaying)return;if(dayCompleted){dayCompleted=false;dayRun=12;state.day=12;}dayPlaying=true;dayStamp=0;dayFrame=requestAnimationFrame(dayTick);}
  const comicPages=()=>[data.comicPageOne,data.comicPageTwo,data.comicPageThree,data.comicPageFour];
  const comicTitles=['第一篇・托勒密與地心說','第二篇・流傳千年的宇宙觀','第三篇・哥白尼的大膽挑戰','第四篇・科學讓我們重新認識宇宙'];
  const comicPanel=()=>comicPages()[state.comicPage][state.comicActive];
  function renderComic(){
    const allPages=comicPages(); state.comicPage=clamp(Number(state.comicPage)||0,0,allPages.length-1);
    state.comicReadPages=Array.isArray(state.comicReadPages)&&state.comicReadPages.length===4?state.comicReadPages:[false,false,false,false];
    state.comicReadPages[state.comicPage]=true;
    const panels=allPages[state.comicPage]; state.comicActive=clamp(Number(state.comicActive)||0,0,panels.length-1);
    document.querySelector('.comic-heading h2').textContent=comicTitles[state.comicPage];
    const grid=$('#comicGrid'); grid.classList.toggle('has-reader',comicPlaying);
    grid.innerHTML=panels.map((panel,index)=>{const globalIndex=state.comicPage*4+index+1;const labels=panel.labels?`<div class="comic-model-labels"><b>${panel.labels[0]}</b><b>${panel.labels[1]}</b></div>`:'';const caption=panel.caption?`<span class="comic-caption">${panel.caption}</span>`:'';return `<article class="comic-panel panel-${index+1} comic-global-${globalIndex} ${comicPlaying&&index===state.comicActive?'is-reading':''}" data-comic-index="${index}" tabindex="0" role="button" aria-label="播放第 ${globalIndex} 格漫畫"><img src="assets/comics/${panel.image}" alt="宇宙中心大辯論第 ${globalIndex} 格插圖"><span class="comic-number">${globalIndex}</span><p class="comic-text">${panel.display}</p>${caption}${labels}</article>`;}).join('');
    grid.querySelectorAll('.comic-panel').forEach(panel=>{const play=()=>readComic(Number(panel.dataset.comicIndex));panel.addEventListener('click',play);panel.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play();}});});
    $('#comicProgress').textContent=`閱讀進度 ${state.comicPage*4+state.comicActive+1} / 16・第 ${state.comicPage+1} / 4 頁`;
    $('#comicPrevPage').disabled=state.comicPage===0; $('#comicNextPage').disabled=state.comicPage===3;
    $('#toUniverseIntro').hidden=!state.comicReadPages.every(Boolean);
  }
  function comicSpeak(onEnd){const utterance=new SpeechSynthesisUtterance(comicPanel().narration);utterance.lang='zh-TW';utterance.rate=.82;utterance.onend=onEnd;speechSynthesis.speak(utterance);}
  function readComic(index){comicPlaying=true;speechSynthesis.cancel();state.comicActive=clamp(index,0,3);renderComic();save();comicSpeak(()=>{comicPlaying=false;renderComic();});}
  function playComicPage(){let index=0;comicPlaying=true;speechSynthesis.cancel();const nextComic=()=>{if(!comicPlaying)return;state.comicActive=index;renderComic();save();comicSpeak(()=>{if(!comicPlaying)return;if(index<3){index+=1;nextComic();}else{comicPlaying=false;renderComic();}});};nextComic();}
  function playFullComic(){let global=0;comicPlaying=true;speechSynthesis.cancel();const nextComic=()=>{if(!comicPlaying)return;state.comicPage=Math.floor(global/4);state.comicActive=global%4;renderComic();save();comicSpeak(()=>{if(!comicPlaying)return;if(global<15){global+=1;nextComic();}else{comicPlaying=false;renderComic();}});};nextComic();}
  function moveComic(delta){const next=clamp(state.comicPage*4+state.comicActive+delta,0,15);state.comicPage=Math.floor(next/4);state.comicActive=next%4;comicPlaying=false;speechSynthesis.cancel();renderComic();save();}
  function moveComicPage(delta){state.comicPage=clamp(state.comicPage+delta,0,3);state.comicActive=0;comicPlaying=false;speechSynthesis.cancel();renderComic();save();}
  const orbitData=[
    {name:'水星',r:.39,period:88,color:'#c6a98b',size:4,phase:.35},
    {name:'金星',r:.72,period:225,color:'#efc56d',size:5,phase:1.7},
    {name:'地球',r:1,period:365,color:'#55b9ef',size:6,phase:0},
    {name:'火星',r:1.52,period:687,color:'#e47758',size:5,phase:2.55},
    {name:'木星',r:2.25,period:4333,color:'#e5b27b',size:8,phase:1.1},
    {name:'土星',r:2.82,period:10759,color:'#ecd493',size:7,phase:3.7}
  ];
  const orbitalPosition=(planet,day)=>{const a=planet.phase+Math.PI*2*day/planet.period;return{x:planet.r*Math.cos(a),y:-planet.r*Math.sin(a)};};
  function fitCanvas(canvas){const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);return {ctx,w:rect.width,h:rect.height};}
  function pathFor(ctx,planet,day,centerX,centerY,scale,geo){const earth=orbitData[2],max=Math.max(1,Math.min(Math.floor(day),geo?Math.floor(day):planet.period)),step=Math.max(2,Math.ceil(max/1200));ctx.beginPath();for(let t=0;t<=max;t+=step){let p=orbitalPosition(planet,t);if(geo){const ep=orbitalPosition(earth,t);p={x:p.x-ep.x,y:p.y-ep.y};}const x=centerX+p.x*scale,y=centerY+p.y*scale;t===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
  function drawCosmos(canvas,geo=false){const {ctx,w,h}=fitCanvas(canvas),cx=w/2,cy=h/2,scale=Math.min(w,h)/(geo?7.2:6.4),day=state.cosmosDay;ctx.clearRect(0,0,w,h);ctx.fillStyle='#030d28';ctx.fillRect(0,0,w,h);for(let i=0;i<55;i++){const x=(i*83)%w,y=(i*47)%h;ctx.fillStyle=i%7?'#fff7d7aa':'#73e5ff';ctx.fillRect(x,y,1.2,1.2);}if(!geo){ctx.strokeStyle='#3d77b866';ctx.lineWidth=1;orbitData.forEach(p=>{ctx.beginPath();ctx.ellipse(cx,cy,p.r*scale,p.r*scale,0,0,Math.PI*2);ctx.stroke();});}if(state.cosmosTrails){orbitData.filter(p=>!geo||p.name!=='地球').forEach(p=>{ctx.strokeStyle=`${p.color}cc`;ctx.lineWidth=p.name==='地球'?2.4:1.8;pathFor(ctx,p,day,cx,cy,scale,geo);});}const earthP=orbitalPosition(orbitData[2],day);if(geo){const sun={x:-earthP.x,y:-earthP.y};ctx.beginPath();ctx.arc(cx+sun.x*scale,cy+sun.y*scale,11,0,Math.PI*2);ctx.fillStyle='#ffd45d';ctx.shadowBlur=16;ctx.shadowColor='#ffd45d';ctx.fill();ctx.shadowBlur=0;if(state.cosmosNames){ctx.fillStyle='#fff3bf';ctx.font='800 14px system-ui';ctx.fillText('太陽',cx+sun.x*scale+13,cy+sun.y*scale-8);}}else{ctx.beginPath();ctx.arc(cx,cy,14,0,Math.PI*2);ctx.fillStyle='#ffd45d';ctx.shadowBlur=16;ctx.shadowColor='#ffd45d';ctx.fill();ctx.shadowBlur=0;if(state.cosmosNames){ctx.fillStyle='#fff3bf';ctx.font='800 14px system-ui';ctx.fillText('太陽',cx+17,cy-12);}}orbitData.forEach(p=>{if(geo&&p.name==='地球')return;let pos=orbitalPosition(p,day);if(geo)pos={x:pos.x-earthP.x,y:pos.y-earthP.y};const x=cx+pos.x*scale,y=cy+pos.y*scale;ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();if(p.name==='土星'){ctx.beginPath();ctx.ellipse(x,y,p.size+4,2.3,-.25,0,Math.PI*2);ctx.strokeStyle='#e8cf97';ctx.lineWidth=1.2;ctx.stroke();}if(state.cosmosNames){ctx.fillStyle='#effcff';ctx.font='800 13px system-ui';ctx.fillText(p.name,x+p.size+4,y-4);}});if(geo){ctx.beginPath();ctx.arc(cx,cy,8,0,Math.PI*2);ctx.fillStyle='#55b9ef';ctx.fill();if(state.cosmosNames){ctx.fillStyle='#e7fbff';ctx.font='800 14px system-ui';ctx.fillText('地球',cx+11,cy-9);}}}
  // 教學用橢圓軌道：太陽位於焦點；形狀略作強調，距離並非真實比例。
  function ellipseInfo(p){const a=p.r,b=a*.82,c=Math.sqrt(a*a-b*b);return {a,b,c};}
  function ellipticPosition(p,day){const {a,b,c}=ellipseInfo(p),angle=p.phase+Math.PI*2*day/p.period;return {x:a*Math.cos(angle)-c,y:-b*Math.sin(angle)};}
  function ellipticTrail(ctx,p,day,cx,cy,scale,geo){const max=geo?Math.max(1,Math.floor(day)):Math.max(1,Math.min(Math.floor(day),p.period)),step=Math.max(2,Math.ceil(max/1300));ctx.beginPath();for(let t=0;t<=max;t+=step){let pos=ellipticPosition(p,t);if(geo){const earth=ellipticPosition(orbitData[2],t);pos={x:pos.x-earth.x,y:pos.y-earth.y};}const x=cx+pos.x*scale,y=cy+pos.y*scale;t===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
  drawCosmos=function(canvas,geo=false){const {ctx,w,h}=fitCanvas(canvas),cx=w/2,cy=h/2,day=state.cosmosDay,scale=Math.min(w/(geo?8.7:6.7),h/(geo?7.1:5.15));ctx.clearRect(0,0,w,h);ctx.fillStyle='#030d28';ctx.fillRect(0,0,w,h);for(let i=0;i<55;i++){ctx.fillStyle=i%7?'#fff7d7aa':'#73e5ff';ctx.fillRect((i*83)%w,(i*47)%h,1.2,1.2);}if(!geo){ctx.strokeStyle='#3d77b866';ctx.lineWidth=1;orbitData.forEach(p=>{const {a,b,c}=ellipseInfo(p);ctx.beginPath();ctx.ellipse(cx-c*scale,cy,a*scale,b*scale,0,0,Math.PI*2);ctx.stroke();});}if(state.cosmosTrails){orbitData.filter(p=>!geo||p.name!=='地球').forEach(p=>{ctx.strokeStyle=`${p.color}cc`;ctx.lineWidth=p.name==='地球'?2.4:1.8;ellipticTrail(ctx,p,day,cx,cy,scale,geo);});}const earth=ellipticPosition(orbitData[2],day);if(geo){const sun={x:-earth.x,y:-earth.y};ctx.beginPath();ctx.arc(cx+sun.x*scale,cy+sun.y*scale,11,0,Math.PI*2);ctx.fillStyle='#ffd45d';ctx.shadowBlur=16;ctx.shadowColor='#ffd45d';ctx.fill();ctx.shadowBlur=0;if(state.cosmosNames){ctx.fillStyle='#fff3bf';ctx.font='800 14px system-ui';ctx.fillText('太陽',cx+sun.x*scale+13,cy+sun.y*scale-8);}}else{ctx.beginPath();ctx.arc(cx,cy,14,0,Math.PI*2);ctx.fillStyle='#ffd45d';ctx.shadowBlur=16;ctx.shadowColor='#ffd45d';ctx.fill();ctx.shadowBlur=0;if(state.cosmosNames){ctx.fillStyle='#fff3bf';ctx.font='800 14px system-ui';ctx.fillText('太陽',cx+17,cy-12);}}orbitData.forEach(p=>{if(geo&&p.name==='地球')return;let pos=ellipticPosition(p,day);if(geo)pos={x:pos.x-earth.x,y:pos.y-earth.y};const x=cx+pos.x*scale,y=cy+pos.y*scale;ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();if(p.name==='土星'){ctx.beginPath();ctx.ellipse(x,y,p.size+4,2.3,-.25,0,Math.PI*2);ctx.strokeStyle='#e8cf97';ctx.lineWidth=1.2;ctx.stroke();}if(state.cosmosNames){ctx.fillStyle='#effcff';ctx.font='800 13px system-ui';ctx.fillText(p.name,x+p.size+4,y-4);}});if(geo){ctx.beginPath();ctx.arc(cx,cy,8,0,Math.PI*2);ctx.fillStyle='#55b9ef';ctx.fill();if(state.cosmosNames){ctx.fillStyle='#e7fbff';ctx.font='800 14px system-ui';ctx.fillText('地球',cx+11,cy-9);}}};
  // 日心圖向右平移，讓太陽焦點與最外側土星軌道保有左側安全空間。
  const drawEllipticCosmos=drawCosmos;
  drawCosmos=function(canvas,geo=false){
    if(geo){drawEllipticCosmos(canvas,true);return;}
    const rect=canvas.getBoundingClientRect(),buffer=document.createElement('canvas');
    buffer.getBoundingClientRect=()=>({width:rect.width,height:rect.height});
    drawEllipticCosmos(buffer,false);
    const target=fitCanvas(canvas),shift=rect.width*.075;
    target.ctx.clearRect(0,0,rect.width,rect.height);
    target.ctx.fillStyle='#030d28';target.ctx.fillRect(0,0,rect.width,rect.height);
    target.ctx.drawImage(buffer,shift,0);
  };
  function yearText(day){const years=day/365;return `第 ${years===0?'0':years.toFixed(1)} 年`;}
  function renderCosmos(){if(!$('#helioCanvas'))return;state.cosmosLimitYears=Math.max(30,Number(state.cosmosLimitYears)||30);state.cosmosDay=clamp(Number(state.cosmosDay)||0,0,state.cosmosLimitYears*365);drawCosmos($('#helioCanvas'),false);drawCosmos($('#geoCanvas'),true);const years=state.cosmosDay/365;$('#cosmosSlider').max=state.cosmosLimitYears;$('#cosmosSlider').value=years;$('#cosmosOutput').textContent=yearText(state.cosmosDay);$('#cosmosTime').textContent=`${yearText(state.cosmosDay)} / ${state.cosmosLimitYears} 年`;[['#toggleTrails',state.cosmosTrails,'軌跡'],['#toggleNames',state.cosmosNames,'名稱']].forEach(([selector,on,label])=>{const button=$(selector);button.classList.toggle('active',on);button.textContent=`${on?'隱藏':'顯示'}${label}`;button.setAttribute('aria-pressed',String(on));});$('#cosmosSpeed').textContent=`速度：${state.cosmosSpeed===.5?'慢速':state.cosmosSpeed===2?'快速':'正常'}`;}
  function cosmosTick(stamp){if(!cosmosPlaying)return;if(!cosmosStamp)cosmosStamp=stamp;state.cosmosDay+=(stamp-cosmosStamp)/1000*(365*30/36)*state.cosmosSpeed;cosmosStamp=stamp;const endDay=state.cosmosLimitYears*365;if(state.cosmosDay>=endDay){state.cosmosDay=endDay;cosmosPlaying=false;renderCosmos();save();return;}renderCosmos();cosmosFrame=requestAnimationFrame(cosmosTick);}
  function playCosmos(){if(cosmosPlaying||state.cosmosDay>=state.cosmosLimitYears*365)return;cosmosPlaying=true;cosmosStamp=0;cosmosFrame=requestAnimationFrame(cosmosTick);}
  const observerQuestion={text:'哪一張圖呈現『哥白尼』所提出的『日心說』？',answer:'helio',award:400,feedback:'『哥白尼』提出『日心說』，認為地球和其他行星都繞著太陽公轉。'};
  function drawObserverTrack(canvas,type){const savedDay=state.cosmosDay,savedTrails=state.cosmosTrails;state.cosmosDay=30*365;state.cosmosTrails=true;drawCosmos(canvas,type==='geo');state.cosmosDay=savedDay;state.cosmosTrails=savedTrails;}
  function renderObserverChallenge(){
    if(!Array.isArray(state.observerOrder)||state.observerOrder.length!==2)state.observerOrder=Math.random()<.5?['helio','geo']:['geo','helio'];
    if(!Array.isArray(state.observerAnswered))state.observerAnswered=[false];
    state.observerIndex=0;
    const q=observerQuestion,answered=Boolean(state.observerAnswered[0]),tracks=$('#observerTracks');
    tracks.innerHTML=state.observerOrder.map((kind,i)=>`<article class="observer-track"><b>${i===0?'A':'B'}</b><canvas id="observerTrack${i}" aria-label="${i===0?'A':'B'} 軌跡圖"></canvas></article>`).join('');
    state.observerOrder.forEach((kind,i)=>drawObserverTrack($(`#observerTrack${i}`),kind));
    $('#observerProgress').textContent='第 1 / 1 題';
    $('#observerQuestion').textContent=q.text;
    const answers=$('#observerAnswers');answers.replaceChildren();
    const options=['A','B'],correct=state.observerOrder.indexOf(q.answer)===0?'A':'B';
    options.forEach(option=>{const button=document.createElement('button');button.textContent=option;button.disabled=answered;button.addEventListener('click',()=>{if(state.observerAnswered[0])return;if(option!==correct){button.classList.add('wrong');$('#observerFeedback').textContent='再仔細比較兩張圖的中心與軌跡，再試一次。答錯不扣分。';return;}state.observerAnswered[0]=true;add(q.award);button.classList.add('correct');$('#observerFeedback').textContent=q.feedback;$('#observerFeedback').className='observer-feedback correct';answers.querySelectorAll('button').forEach(b=>b.disabled=true);$('#observerComplete').hidden=false;save();});answers.append(button);});
    const feedback=$('#observerFeedback');feedback.className='observer-feedback';feedback.textContent=answered?q.feedback:'請先觀察左側兩張軌跡圖，再選擇答案。';if(answered)feedback.classList.add('correct');
    $('#observerComplete').hidden=!answered;$('#toSolarExplore').hidden=!answered;
  }
  const solarPlanets=[
    {id:'mercury',name:'水星',a:.34,e:.2056,period:88,size:5,base:'#aa9b8a',light:'#ded4c7',dark:'#5f5754',fact:'最靠近太陽，也是八大行星中最小的一顆。',periodText:'公轉一圈約 88 天'},
    {id:'venus',name:'金星',a:.49,e:.0068,period:225,size:7,base:'#d9ad68',light:'#fff0bd',dark:'#815b30',fact:'表面有厚厚的大氣，因此看起來像明亮的黃色星球。',periodText:'公轉一圈約 225 天'},
    {id:'earth',name:'地球',a:.67,e:.0167,period:365,size:9,base:'#207db8',light:'#a6e9ff',dark:'#103869',fact:'我們居住的藍色行星，有海洋、陸地與雲層。',periodText:'公轉一圈約 365 天'},
    {id:'mars',name:'火星',a:.86,e:.0934,period:687,size:8,base:'#bb6441',light:'#efac83',dark:'#703425',fact:'表面富含鐵質，看起來像一顆紅色行星。',periodText:'公轉一圈約 687 天'},
    {id:'jupiter',name:'木星',a:1.28,e:.0489,period:4333,size:15,base:'#d29b69',light:'#f0d3a5',dark:'#8e5538',fact:'最大的行星，有條紋與著名的大紅斑。',periodText:'公轉一圈約 11.86 年'},
    {id:'saturn',name:'土星',a:1.74,e:.0565,period:10759,size:13,base:'#d6b06d',light:'#fff0b4',dark:'#745635',fact:'最明顯的特色是由冰塊與碎石組成的美麗行星環。',periodText:'公轉一圈約 29.46 年'},
    {id:'uranus',name:'天王星',a:2.2,e:.0457,period:30687,size:11,base:'#75c9d5',light:'#d5ffff',dark:'#2b7386',fact:'帶著淡藍綠色，是一顆冰巨行星。',periodText:'公轉一圈約 84 年'},
    {id:'neptune',name:'海王星',a:2.62,e:.0113,period:60190,size:11,base:'#356fca',light:'#8cbcff',dark:'#193e86',fact:'距離太陽最遠，表面有強勁的大氣風暴。',periodText:'公轉一圈約 164.8 年'}
  ];
  const solarTextures={earth:new Image(),sun:new Image()};
  solarTextures.earth.src='../../月相重新設計預覽/assets/nasa-earth-pia18033.jpg';solarTextures.sun.src='../../月相重新設計預覽/assets/nasa-sun-sdo.jpg';
  Object.values(solarTextures).forEach(image=>image.onload=()=>{if(state.page===7)renderSolarExplore();});
  const SOLAR_VIEW_Y=.58;
  function solarEllipse(p){const a=p.a,e=p.e??0,b=a*Math.sqrt(1-e*e),c=a*e;return {a,b,c};}
  function solarPosition(p,day){const {a,b,c}=solarEllipse(p),angle=Math.PI*2*day/p.period+p.a*2.1;return {x:a*Math.cos(angle)-c,y:-b*Math.sin(angle)*SOLAR_VIEW_Y};}
  function drawSolarBody(ctx,p,x,y,selected){ctx.save();ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.clip();const g=ctx.createRadialGradient(x-p.size*.35,y-p.size*.42,p.size*.08,x,y,p.size);g.addColorStop(0,p.light);g.addColorStop(.48,p.base);g.addColorStop(1,p.dark);ctx.fillStyle=g;ctx.fillRect(x-p.size,y-p.size,p.size*2,p.size*2);if(p.id==='earth'&&solarTextures.earth.complete&&solarTextures.earth.naturalWidth){ctx.globalAlpha=.68;ctx.drawImage(solarTextures.earth,x-p.size,y-p.size,p.size*2,p.size*2);ctx.globalAlpha=1;}if(p.id==='jupiter'){for(let n=-2;n<=2;n++){ctx.strokeStyle=n===1?'#a44835':'#f4d5ad';ctx.lineWidth=Math.max(1,p.size*.17);ctx.beginPath();ctx.moveTo(x-p.size,y+n*p.size*.34);ctx.lineTo(x+p.size,y+n*p.size*.34);ctx.stroke();}ctx.fillStyle='#a94131';ctx.beginPath();ctx.ellipse(x+p.size*.32,y+p.size*.23,p.size*.19,p.size*.12,0,0,Math.PI*2);ctx.fill();}ctx.restore();if(p.id==='saturn'){ctx.save();ctx.strokeStyle='#f2dea1';ctx.lineWidth=Math.max(2,p.size*.22);ctx.beginPath();ctx.ellipse(x,y,p.size*1.7,p.size*.52,-.22,0,Math.PI*2);ctx.stroke();ctx.restore();}ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.strokeStyle=selected?'#ffe184':'#fff7d777';ctx.lineWidth=selected?3:1;ctx.stroke();}
  function renderSolarCanvas(){const canvas=$('#solarCanvas');if(!canvas)return;const {ctx,w,h}=fitCanvas(canvas),cx=w*.62,cy=h*.52,scale=Math.min(w/7.4,h/4.75),day=state.solarDay;ctx.clearRect(0,0,w,h);ctx.fillStyle='#030d28';ctx.fillRect(0,0,w,h);for(let i=0;i<110;i++){ctx.fillStyle=i%9?'#fff7d7aa':'#73e5ff';ctx.fillRect((i*97)%w,(i*53)%h,1.2,1.2);}solarPlanets.forEach(p=>{const {a,b,c}=solarEllipse(p);if(state.solarOrbits){ctx.strokeStyle=p.id===state.solarSelected?'#ffe184':'#567ba655';ctx.lineWidth=p.id===state.solarSelected?2.5:1;ctx.beginPath();ctx.ellipse(cx-c*scale,cy,a*scale,b*scale,0,0,Math.PI*2);ctx.stroke();}});const sunGlow=ctx.createRadialGradient(cx,cy,2,cx,cy,31);sunGlow.addColorStop(0,'#fffce0');sunGlow.addColorStop(.42,'#ffd45d');sunGlow.addColorStop(1,'#f08324');ctx.beginPath();ctx.arc(cx,cy,22,0,Math.PI*2);ctx.fillStyle=sunGlow;ctx.shadowBlur=25;ctx.shadowColor='#ffd45d';ctx.fill();ctx.shadowBlur=0;if(state.solarNames){ctx.fillStyle='#fff3bf';ctx.font='800 15px system-ui';ctx.fillText('太陽',cx+25,cy-12);}solarPlanets.forEach(p=>{const pos=solarPosition(p,day),x=cx+pos.x*scale,y=cy+pos.y*scale;drawSolarBody(ctx,p,x,y,p.id===state.solarSelected);if(state.solarNames){ctx.fillStyle='#effcff';ctx.font='800 13px system-ui';ctx.fillText(p.name,x+p.size+4,y-4);}});}
  function solarYearText(){
    const days=Math.round(state.solarDay);
    return days<365?`第 ${days} 天`:`第 ${(state.solarDay/365).toFixed(1)} 年`;
  }
  // 時間軸前、後半各保留一半的可操作長度：先細看地球第一年的「日」，再看多年公轉。
  function solarTimelineValue(){
    const limit=Math.max(30,Number(state.solarLimitYears)||30),year=state.solarDay/365;
    return year<=1?year*50:50+((year-1)/(limit-1))*50;
  }
  function solarDayFromTimeline(value){
    const limit=Math.max(30,Number(state.solarLimitYears)||30),point=clamp(Number(value),0,100);
    return point<=50?(point/50)*365:(1+((point-50)/50)*(limit-1))*365;
  }
  function updateSolarTimeline(){
    const early=state.solarDay<365;
    $('#solarSlider').max=100;$('#solarSlider').value=solarTimelineValue();
    $('#solarOutput').textContent=solarYearText();
    $('#solarTimelineStage').textContent=early?'第一階段・地球日數（0～365 天）':`第二階段・地球年數（第 1～${state.solarLimitYears} 年）`;
  }
  function renderSolarExplore(){state.solarLimitYears=Math.max(30,Number(state.solarLimitYears)||30);state.solarDay=clamp(Number(state.solarDay)||0,0,state.solarLimitYears*365);if(!solarPlanets.some(p=>p.id===state.solarSelected))state.solarSelected='earth';renderSolarCanvas();const selected=solarPlanets.find(p=>p.id===state.solarSelected);$('#solarTime').textContent=`${solarYearText()} / ${state.solarLimitYears} 年`;$('#solarSlider').max=state.solarLimitYears;$('#solarSlider').value=state.solarDay/365;$('#solarOutput').textContent=solarYearText();$('#solarSpeed').textContent=`速度：${state.solarSpeed===.5?'慢速':state.solarSpeed===5?'快速':'正常'}`;$('#solarToggleNames').textContent=`${state.solarNames?'隱藏':'顯示'}名稱`;$('#solarToggleOrbits').textContent=`${state.solarOrbits?'隱藏':'顯示'}軌道`;$('#solarToggleNames').classList.toggle('active',state.solarNames);$('#solarToggleOrbits').classList.toggle('active',state.solarOrbits);$('#solarPlanetName').textContent=selected.name;$('#solarPlanetFact').textContent=selected.fact;$('#solarPlanetPeriod').textContent=selected.periodText;$('#solarCards').innerHTML=solarPlanets.map(p=>`<button class="planet-card ${p.id} ${p.id===selected.id?'selected':''}" data-planet="${p.id}"><span class="planet-thumb" style="--base:${p.base};--light:${p.light};--dark:${p.dark}"></span><span>${p.name}</span></button>`).join('');document.querySelectorAll('[data-planet]').forEach(button=>button.onclick=()=>{state.solarSelected=button.dataset.planet;renderSolarExplore();save();});}
  window.addEventListener('resize',()=>{if(state.page===7)renderSolarExplore();});
  // 聚焦模式只改變顯示亮度；所有行星仍使用同一組時間資料持續公轉。
  if(state.solarFocus===undefined)state.solarFocus=state.solarSelected||'earth';
  let solarFocusFrom=state.solarFocus,solarFocusStarted=0,solarFocusFrame=0;
  const focusOpacity=(planet,focus)=>!focus||planet.id===focus?1:.25;
  function currentFocusOpacity(planet){
    if(!solarFocusStarted)return focusOpacity(planet,state.solarFocus);
    const t=clamp((performance.now()-solarFocusStarted)/300,0,1);
    const from=focusOpacity(planet,solarFocusFrom),to=focusOpacity(planet,state.solarFocus);
    return from+(to-from)*t;
  }
  const plainSolarCanvas=renderSolarCanvas;
  renderSolarCanvas=function(){
    const canvas=$('#solarCanvas');if(!canvas)return;
    const {ctx,w,h}=fitCanvas(canvas),cx=w*.5,cy=h*.52,scale=Math.min(w/6.2,h/3.4),day=state.solarDay,focus=state.solarFocus;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#030d28';ctx.fillRect(0,0,w,h);
    for(let i=0;i<110;i++){ctx.fillStyle=i%9?'#fff7d7aa':'#73e5ff';ctx.fillRect((i*97)%w,(i*53)%h,1.2,1.2);}
    solarPlanets.forEach(p=>{const {a,b,c}=solarEllipse(p);if(state.solarOrbits){ctx.save();ctx.globalAlpha=currentFocusOpacity(p);ctx.strokeStyle=p.id===focus?'#ffe184':'#567ba6';ctx.lineWidth=p.id===focus?2.8:1;ctx.beginPath();ctx.ellipse(cx-c*scale,cy,a*scale,b*scale*SOLAR_VIEW_Y,0,0,Math.PI*2);ctx.stroke();ctx.restore();}});
    const sunGlow=ctx.createRadialGradient(cx,cy,2,cx,cy,31);sunGlow.addColorStop(0,'#fffce0');sunGlow.addColorStop(.42,'#ffd45d');sunGlow.addColorStop(1,'#f08324');ctx.beginPath();ctx.arc(cx,cy,22,0,Math.PI*2);ctx.fillStyle=sunGlow;ctx.shadowBlur=25;ctx.shadowColor='#ffd45d';ctx.fill();ctx.shadowBlur=0;
    if(state.solarNames){ctx.fillStyle='#fff3bf';ctx.font='800 15px system-ui';ctx.fillText('太陽',cx+25,cy-12);}
    solarPlanets.forEach(p=>{const pos=solarPosition(p,day),x=cx+pos.x*scale,y=cy+pos.y*scale,selected=p.id===focus;ctx.save();ctx.globalAlpha=currentFocusOpacity(p);if(selected){const halo=ctx.createRadialGradient(x,y,p.size*.3,x,y,p.size*3.5);halo.addColorStop(0,'#ffe18499');halo.addColorStop(1,'#ffe18400');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(x,y,p.size*3.5,0,Math.PI*2);ctx.fill();}drawSolarBody(ctx,p,x,y,selected);if(state.solarNames){ctx.fillStyle=selected?'#ffe184':'#effcff';ctx.font='800 13px system-ui';ctx.fillText(p.name,x+p.size+4,y-4);}ctx.restore();});
    if(solarFocusStarted&&performance.now()-solarFocusStarted<300){cancelAnimationFrame(solarFocusFrame);solarFocusFrame=requestAnimationFrame(renderSolarCanvas);}else{solarFocusStarted=0;}
  };
  function setSolarFocus(focus){solarFocusFrom=state.solarFocus;state.solarFocus=focus;solarFocusStarted=performance.now();renderSolarCanvas();}
  const plainSolarExplore=renderSolarExplore;
  renderSolarExplore=function(){
    plainSolarExplore();
    updateSolarTimeline();
    document.querySelectorAll('[data-planet]').forEach(button=>{
      button.classList.toggle('selected',button.dataset.planet===state.solarFocus);
      button.onclick=()=>{state.solarSelected=button.dataset.planet;setSolarFocus(button.dataset.planet);renderSolarExplore();save();};
    });
    $('#solarShowAll').onclick=()=>{setSolarFocus(null);renderSolarExplore();save();};
  };
  function solarTick(stamp){if(!solarPlaying)return;if(!solarStamp)solarStamp=stamp;const early=state.solarDay<365,baseRate=early?365/8:(365*(Math.max(30,Number(state.solarLimitYears)||30)-1))/22;state.solarDay+=(stamp-solarStamp)/1000*baseRate*state.solarSpeed;solarStamp=stamp;if(state.solarDay>=state.solarLimitYears*365){state.solarDay=state.solarLimitYears*365;solarPlaying=false;renderSolarExplore();save();return;}renderSolarCanvas();$('#solarTime').textContent=`${solarYearText()} / ${state.solarLimitYears} 年`;updateSolarTimeline();solarFrame=requestAnimationFrame(solarTick);}
  function playSolar(){if(solarPlaying||state.solarDay>=state.solarLimitYears*365)return;solarPlaying=true;solarStamp=0;solarFrame=requestAnimationFrame(solarTick);}
  const solarFinalChoices={
    earth:{name:'地球',image:'../../月相重新設計預覽/assets/nasa-earth-pia18033.jpg'},
    sun:{name:'太陽',image:'../../月相重新設計預覽/assets/nasa-sun-sdo.jpg'},
    moon:{name:'月球',image:'../../月相重新設計預覽/assets/nasa-moon-pia00405.jpg'}
  };
  const solarFinalQuestion='太陽系的八大行星，都是繞著哪一個天體公轉？';
  function renderSolarFinal(){
    if(!Array.isArray(state.solarFinalOrder)||state.solarFinalOrder.length!==3)state.solarFinalOrder=shuffled(['earth','sun','moon']);
    const answered=state.solarFinalAnswered,area=$('#solarFinalAnswers');area.innerHTML='';
    state.solarFinalOrder.forEach(id=>{const choice=solarFinalChoices[id],button=document.createElement('button');button.className=`celestial-answer ${answered&&id!=='sun'?'dim':''} ${answered&&id==='sun'?'correct':''}`;button.disabled=answered;button.innerHTML=`<img src="${choice.image}" alt="${choice.name}的真實天體材質"><span>${choice.name}</span>`;button.onclick=()=>{if(state.solarFinalAnswered)return;if(id!=='sun'){$('#solarFinalFeedback').textContent='再想一想，剛才八大行星是繞著誰運動呢？';return;}state.solarFinalAnswered=true;add(200);renderSolarFinal();save();};area.append(button);});
    const feedback=$('#solarFinalFeedback');feedback.className=`solar-final-feedback ${answered?'correct':''}`;feedback.textContent=answered?'地球和其他七顆行星，都是繞著太陽公轉。':'請直接點選圖片作答。';$('#toSolarSummary').hidden=!answered;
  }
  let solarSummaryFrame=0;
  function scoreBreakdown(){return {day:completedObs()*100,observer:state.observerAnswered?.[0]?400:0,solar:state.solarFinalAnswered?200:0};}
  function animateSolarSummary(total){cancelAnimationFrame(solarSummaryFrame);const output=$('#solarSummaryTotal'),start=performance.now(),duration=900;const tick=now=>{const t=clamp((now-start)/duration,0,1),ease=1-Math.pow(1-t,3);output.textContent=Math.round(total*ease);if(t<1)solarSummaryFrame=requestAnimationFrame(tick);};solarSummaryFrame=requestAnimationFrame(tick);}
  function renderSolarSummary(){const scores=scoreBreakdown(),total=scores.day+scores.observer+scores.solar;$('#summaryDayScore').textContent=`${scores.day} 戰鬥力`;$('#summaryObserverScore').textContent=`${scores.observer} 戰鬥力`;$('#summarySolarScore').textContent=`${scores.solar} 戰鬥力`;animateSolarSummary(total);}
  function renderModels(){ $('#geoModel').innerHTML=modelSVG('geo');$('#helioModel').innerHTML=modelSVG('helio'); }
  function modelSVG(kind){ const rings=kind==='geo'?[35,61,87]:[22,38,54,71,88]; const center=kind==='geo'?'<span class="model-body model-earth" style="width:38px;height:38px">地球</span>':'<span class="model-body model-sun" style="width:46px;height:46px"></span>'; return `${rings.map((r,i)=>`<span class="orbit-ring" style="width:${r*2}%;height:${r*2}%"><i class="model-body ${kind==='geo'&&i===0?'model-moon':'model-earth'}" style="width:${kind==='geo'?14:10+i*2}px;height:${kind==='geo'?14:10+i*2}px;animation:orbit ${4+i*2}s linear infinite"></i></span>`).join('')}${center}`; }
  function renderModelQuestion(){const area=$('#modelAnswers');area.innerHTML='';['地心說','日心說'].forEach(x=>{const b=document.createElement('button');b.textContent=x;b.disabled=state.modelAnswered;b.addEventListener('click',()=>{if(state.modelAnswered)return;if(x==='日心說'){state.modelAnswered=true;add(200);$('#modelFeedback').textContent='答對了！地球自轉可以解釋太陽每天看起來移動的現象。';}else{$('#modelFeedback').textContent='再想想：剛才固定不動的是太陽，實際轉動的是什麼呢？答錯不扣分。';b.classList.add('wrong');}header();renderModelQuestion();});area.append(b)});if(state.modelAnswered)$('#modelFeedback').textContent='答對了！地球自轉可以解釋太陽每天看起來移動的現象。';}
  function renderPlanets(){const sys=$('#solarSystem');sys.innerHTML='<span class="sun-core"></span>';data.planets.forEach(([name,color,r],i)=>{const ring=document.createElement('span');ring.className='planet-ring';ring.style.width=`${r*2}%`;ring.style.height=`${r*2}%`;const p=document.createElement('i');p.className=`planet ${name==='土星'?'saturn':''}`;p.style.width=p.style.height=`${6+i*1.9}px`;p.style.background=color;p.style.transform=`rotate(${(planetTime*(1+i*.23))%360}deg) translateX(${r*1.6}px)`;ring.append(p);sys.append(ring)}); $('#planetLegend').innerHTML=data.planets.map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('');}
  function planetTick(stamp){if(!planetPlaying)return;if(!planetStamp)planetStamp=stamp;planetTime+=(stamp-planetStamp)/20*state.planetSpeed;planetStamp=stamp;renderPlanets();planetFrame=requestAnimationFrame(planetTick)}
  function playPlanets(){if(planetPlaying)return;planetPlaying=true;planetStamp=0;planetFrame=requestAnimationFrame(planetTick)}
  function renderFinalQuestion(){if(state.finalIndex>=2){header();return;}const q=data.finalQuestions[state.finalIndex];$('#finalQuestionTitle').textContent=`最後的科學推論・第 ${state.finalIndex+1} 題`;$('#finalQuestionText').textContent=q.text;const area=$('#finalAnswers');area.innerHTML='';q.options.forEach(x=>{const b=document.createElement('button');b.textContent=x;b.addEventListener('click',()=>{if(state.finalAnswered[state.finalIndex])return;if(x===q.answer){state.finalAnswered[state.finalIndex]=true;add(200);$('#finalFeedback').textContent='答對了！這是我們從太陽系模型看到的關係。';setTimeout(()=>{state.finalIndex++;renderFinalQuestion();header()},700);}else{b.classList.add('wrong');$('#finalFeedback').textContent='再看看八大行星與月球的公轉中心。答錯不扣分。';}});area.append(b)});$('#finalFeedback').textContent='選出最合理的答案。';}
  function renderFinish(){ $('#finishObservations').textContent=`${completedObs()} / 4`;$('#finishQuestions').textContent=`${completedQs()} / 3`;$('#finishPower').textContent=state.power; }
  function next(){if(state.page===0)show(1);else if(state.page===1&&completedObs()===4)show(2);else if(state.page===2)show(3);else if(state.page===3)show(4);else if(state.page===4)show(5);}
  $('#rotateStudent').onclick=()=>{if(state.observation>=4||state.records[state.observation])return;state.optionOrders=Array.isArray(state.optionOrders)?state.optionOrders:[null,null,null,null];state.turned=true;renderExperiment();save();};
  $('#observationContinue').onclick=nextObservation;
  $('#readObservation').onclick=()=>{const o=data.observations[state.observation];if(o)speak(`${o.instruction}。完成實體操作後，請按下開始觀察，再從四張校園天空圖片中選出答案。`)};$('#stopObservation').onclick=stop;
  const daySlider=$('#daySlider');if(daySlider){daySlider.oninput=e=>{state.day=Number(e.target.value);dayRun=state.day;dayCompleted=false;dayPlaying=false;cancelAnimationFrame(dayFrame);renderDayCycle();};$('#dayPlay').onclick=playDay;$('#dayPause').onclick=()=>{dayPlaying=false;cancelAnimationFrame(dayFrame)};$('#dayResume').onclick=playDay;$('#dayReplay').onclick=()=>{dayRun=12;state.day=12;dayCompleted=false;renderDayCycle();playDay()};document.querySelectorAll('.quick-times button').forEach(button=>button.onclick=()=>{dayPlaying=false;cancelAnimationFrame(dayFrame);state.day=Number(button.dataset.hour);dayRun=state.day;dayCompleted=false;renderDayCycle();});$('#dayVoice').onclick=()=>speak('地球由西向東逆時針自轉一圈約二十四小時。當學生 A 面向太陽時是中午十二點；轉到左側是日落六點；背向太陽是午夜；再轉到右側則是日出六點。');$('#dayStop').onclick=stop;}
  $('#toComic').onclick=()=>show(3);
  $('#comicPlay').onclick=playComicPage;
  $('#comicFull').onclick=playFullComic;
  $('#comicPause').onclick=()=>speechSynthesis.pause();
  $('#comicResume').onclick=()=>speechSynthesis.resume();
  $('#comicStop').onclick=()=>{stop();renderComic();};
  $('#comicReplay').onclick=playComicPage;
  $('#comicPrevious').onclick=()=>moveComic(-1);
  $('#comicNext').onclick=()=>moveComic(1);
  $('#comicPrevPage').onclick=()=>moveComicPage(-1);
  $('#comicNextPage').onclick=()=>moveComicPage(1);
  $('#toUniverseIntro').onclick=()=>show(4);
  $('#universeIntroVoice').onclick=()=>speak('同樣的宇宙，兩種不同的觀察視角。如果分別以太陽和地球為中心，天體會畫出什麼樣的神奇圖案呢？讓我們一起啟動宇宙，看看兩種不同的運動軌跡。');
  $('#universeIntroStop').onclick=stop;
  $('#launchUniverse').onclick=()=>show(5);
  $('#cosmosPlay').onclick=playCosmos;
  $('#cosmosPause').onclick=()=>{cosmosPlaying=false;cancelAnimationFrame(cosmosFrame);};
  $('#cosmosReplay').onclick=()=>{cosmosPlaying=false;cancelAnimationFrame(cosmosFrame);state.cosmosDay=0;renderCosmos();save();};
  $('#cosmosContinue').onclick=()=>{cosmosPlaying=false;cancelAnimationFrame(cosmosFrame);state.cosmosLimitYears=Math.max(30,Number(state.cosmosLimitYears)||30)+10;renderCosmos();save();playCosmos();};
  $('#cosmosSpeed').onclick=()=>{state.cosmosSpeed=state.cosmosSpeed===1?2:state.cosmosSpeed===2?.5:1;renderCosmos();save();};
  $('#toggleTrails').onclick=()=>{state.cosmosTrails=!state.cosmosTrails;renderCosmos();save();};
  $('#toggleNames').onclick=()=>{state.cosmosNames=!state.cosmosNames;renderCosmos();save();};
  $('#cosmosSlider').oninput=e=>{cosmosPlaying=false;cancelAnimationFrame(cosmosFrame);state.cosmosDay=Number(e.target.value)*365;renderCosmos();save();};
  $('#cosmosVoice').onclick=()=>speak('請仔細觀察左右兩個宇宙。左邊以太陽為中心，右邊以地球為中心。隨著天體不斷移動，兩邊畫出了不同的運動軌跡。你發現兩邊的圖案有什麼不同嗎？');
  $('#cosmosStop').onclick=stop;
  $('#acceptObserverChallenge').onclick=()=>{if(!Array.isArray(state.observerOrder)||state.observerOrder.length!==2)state.observerOrder=Math.random()<.5?['helio','geo']:['geo','helio'];show(6);};
  $('#observerVoice').onclick=()=>speak(`${observerQuestion.text}。請仔細觀察 A 與 B 兩張運動軌跡圖後再回答。`);
  $('#observerReturn').onclick=()=>show(5);
  $('#toSolarExplore').onclick=()=>show(7);
  $('#solarPlay').onclick=playSolar;
  $('#solarPause').onclick=()=>{solarPlaying=false;cancelAnimationFrame(solarFrame);};
  $('#solarResume').onclick=playSolar;
  $('#solarReplay').onclick=()=>{solarPlaying=false;cancelAnimationFrame(solarFrame);state.solarDay=0;renderSolarExplore();save();playSolar();};
  $('#solarContinue').onclick=()=>{solarPlaying=false;cancelAnimationFrame(solarFrame);state.solarLimitYears=Math.max(30,Number(state.solarLimitYears)||30)+135;renderSolarExplore();save();playSolar();};
  $('#solarSpeed').onclick=()=>{state.solarSpeed=state.solarSpeed===1?5:state.solarSpeed===5?.5:1;renderSolarExplore();save();};
  $('#solarToggleNames').onclick=()=>{state.solarNames=!state.solarNames;renderSolarExplore();save();};
  $('#solarToggleOrbits').onclick=()=>{state.solarOrbits=!state.solarOrbits;renderSolarExplore();save();};
  $('#solarSlider').oninput=e=>{solarPlaying=false;cancelAnimationFrame(solarFrame);state.solarDay=solarDayFromTimeline(e.target.value);renderSolarExplore();save();};
  $('#solarVoice').onclick=()=>speak('我們居住的地球，是太陽系八大行星之一。仔細觀察，每一顆行星都有自己的公轉軌道。八大行星都繞著太陽公轉，但是完成一圈所需要的時間並不相同。你能找到我們居住的地球嗎？');
  $('#solarStop').onclick=stop;
  $('#solarPlanetVoice').onclick=()=>{const p=solarPlanets.find(x=>x.id===state.solarSelected);speak(`${p.name}。${p.fact}。${p.periodText}。`);};
  $('#toSolarFinal').onclick=()=>show(8);
  $('#solarFinalVoice').onclick=()=>speak(`${solarFinalQuestion}。請在地球、太陽和月球三張圖片中，選出正確答案。`);
  $('#solarFinalStop').onclick=stop;
  $('#solarFinalBack').onclick=()=>show(7);
  $('#toSolarSummary').onclick=()=>show(9);
  $('#solarSummaryVoice').onclick=()=>speak('今天，我學會了：地球自轉造成白天與黑夜的交替。托勒密與哥白尼提出不同的宇宙模型。不同的觀察中心會呈現不同的運動軌跡。太陽系的八大行星都繞著太陽公轉。每一次觀察，每一個疑問，都是探索宇宙的開始。');
  $('#solarSummaryStop').onclick=stop;
  $('#summaryReviewSolar').onclick=()=>show(7);
  $('#summaryRestart').onclick=()=>{if(confirm('確定重新挑戰第二關嗎？目前觀察紀錄與本關分數將重設。')){state=empty();show(0);}};
  $('#summaryGate3').onclick=()=>{$('#status').textContent='第二關成果已保存；第三關的月相觀察實驗室可從教師驗收總覽開啟。'};
  document.querySelectorAll('.model-play').forEach(b=>b.onclick=()=>{document.querySelector(`#${b.dataset.model==='geo'?'geoModel':'helioModel'}`).querySelectorAll('.model-body').forEach(x=>x.style.animationPlayState='running')});document.querySelectorAll('.model-pause').forEach(b=>b.onclick=()=>{document.querySelector(`#${b.dataset.model==='geo'?'geoModel':'helioModel'}`).querySelectorAll('.model-body').forEach(x=>x.style.animationPlayState='paused')});document.querySelectorAll('.model-replay').forEach(b=>b.onclick=()=>{const box=$(`#${b.dataset.model==='geo'?'geoModel':'helioModel'}`);box.innerHTML='';box.innerHTML=modelSVG(b.dataset.model)});
  $('#planetPlay').onclick=playPlanets;$('#planetPause').onclick=()=>{planetPlaying=false;cancelAnimationFrame(planetFrame)};$('#planetReplay').onclick=()=>{planetTime=0;renderPlanets();playPlanets()};$('#planetSpeed').onclick=()=>{state.planetSpeed=state.planetSpeed===1?2:state.planetSpeed===2?.5:1;$('#planetSpeed').textContent=`速度：${state.planetSpeed===1?'正常':state.planetSpeed===2?'快速':'慢速'}`;save()};
  $('#back').onclick=()=>show(state.page===6?5:state.page===5?4:state.page===4?3:state.page===3?2:state.page===2?1:0);$('#forward').onclick=()=>show(state.page===0?1:2);$('#voice').onclick=()=>{const intro='歡迎來到第二關，宇宙中心大辯論。學生 A 戴上標示東、西方向的安全帽，或手持東、西方向板，扮演地球上的觀察者。學生 B 操作平板，協助觀察、選擇天空情境並記錄結果。固定光源代表太陽，整個實驗過程都不能移動，也不必直視燈泡。學生 A 的雙腳留在原地，從頭頂上方看，每次逆時針轉九十度。我們將依序記錄白天、日落、黑夜與日出四次觀察。';speak(intro)};$('#restart').onclick=()=>{if(confirm('確定重新挑戰第二關嗎？目前觀察紀錄與本關分數將重設。')){state=empty();show(0)}};$('#finishVoice').onclick=()=>speak('恭喜你完成第二關。地球自轉讓我們經歷白天與黑夜；地球也和其他行星一起繞太陽公轉。既然月球繞著地球公轉，為什麼每天看到的月亮形狀不一樣呢？');$('#finishStop').onclick=stop;$('#toGate3').onclick=()=>{$('#status').textContent='第二關成果已保存；第三關的月相觀察實驗室可從獨立預覽開啟。'};
  $('#back').onclick=()=>show(state.page===9?8:state.page===8?7:state.page===7?6:state.page===6?5:state.page===5?4:state.page===4?3:state.page===3?2:state.page===2?1:0);
  renderPlanets();playPlanets();show(state.page);
})();
