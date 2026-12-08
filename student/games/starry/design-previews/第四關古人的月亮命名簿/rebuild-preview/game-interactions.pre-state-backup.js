(() => {
  const q = s => document.querySelector(s), stories = MoonStories;
  let index = 0, score = 0, chosen = null, answered = false;
  const speak = text => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang='zh-TW'; u.rate=.82; speechSynthesis.speak(u); };
  const update = () => { q('#power').textContent=score; q('#progress').textContent=index+' / 8'; };
  const render = () => {
    const s=stories[index], wrong=(index+4)%8; answered=false; chosen=null;
    q('#story').textContent=s[1]; q('#clock').textContent=s[2]; q('#time').textContent=s[3];
    q('#answers').innerHTML=[index,wrong].sort(()=>Math.random()-.5).map(i=>`<button data-choice="${i}">${stories[i][0]}</button>`).join('');
    q('#hint').textContent='觀察時間、方位和亮面後，選一個名稱。';q('#bank').textContent='選對後金色名稱會出現在這裡。';q('#reveal').hidden=true;q('#nextStory').hidden=true;
    q('#answers').querySelectorAll('button').forEach(b=>b.onclick=()=>answer(+b.dataset.choice)); update();
  };
  const answer = choice => {
    if(choice!==index){score=Math.max(0,score-10);q('#hint').textContent='再讀一次故事，想想月亮出現的時間、方位和亮面。';return update();}
    answered=true;chosen=index;score+=200;q('#answers').innerHTML='';const t=document.createElement('span');t.className='tag';t.textContent=stories[index][0];t.onclick=()=>q('#hint').textContent='已選取名稱，現在點選正確的命名框。';t.addEventListener('pointerdown', startDrag);q('#bank').replaceChildren(t);q('#hint').textContent='答對了！拖曳名稱到命名框，或點選名稱後再點命名框。';update();
  };
  let ghost = null, dragging = false;
  function startDrag(event) {
    if (!answered) return;
    event.preventDefault(); dragging = true;
    ghost = event.currentTarget.cloneNode(true); ghost.className='tag drag'; document.body.append(ghost);
    event.currentTarget.setPointerCapture(event.pointerId); moveDrag(event);
    event.currentTarget.addEventListener('pointermove', moveDrag);
    event.currentTarget.addEventListener('pointerup', endDrag, {once:true});
    event.currentTarget.addEventListener('pointercancel', endDrag, {once:true});
  }
  function moveDrag(event) {
    if (!ghost) return; ghost.style.left=event.clientX+'px'; ghost.style.top=event.clientY+'px';
    document.querySelectorAll('.slot').forEach(slot=>slot.classList.toggle('drop-target', !!slot.getBoundingClientRect() && pointIn(event.clientX,event.clientY,slot.getBoundingClientRect())));
  }
  const pointIn=(x,y,r)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
  function endDrag(event) {
    event.currentTarget.removeEventListener('pointermove', moveDrag); document.querySelectorAll('.slot').forEach(s=>s.classList.remove('drop-target'));
    const slot=document.elementFromPoint(event.clientX,event.clientY)?.closest('.slot'); ghost?.remove();ghost=null;dragging=false;
    if(slot) place(+slot.dataset.i,true); else q('#hint').textContent='名稱回到原處，請拖到命名框。';
  }
  function place(target, fromDrag=false) {
    if(!answered)return; if(target!==chosen){score=Math.max(0,score-10);q('#hint').textContent='放錯位置，扣 10 戰鬥力後可再試。';return update();}
    score+=100; const slot=q(`.slot[data-i="${target}"]`); slot.classList.add('done');slot.querySelector('b').textContent=stories[target][0];q('#bank').textContent='名稱已固定。';q('#hint').textContent='名稱已固定，準備閱讀下一個故事。';q('#nextStory').hidden=false;q('#reveal').hidden=false;q('#reveal').textContent='揭曉：'+stories[index][0]+'｜'+stories[index][2]+'，'+stories[index][3]+'的代表情境。';update();
  }
  q('#orbit').addEventListener('click', e => {
    const slot=e.target.closest('.slot');if(!slot||!answered)return;const target=+slot.dataset.i;
    place(target);
  });
  q('#nextStory').onclick=()=>{index++;if(index<8)render();else {q('#game').classList.remove('active');q('#finish').classList.add('active');q('#final').textContent=score;}};
  q('#readStory').onclick=()=>speak(q('#story').textContent);q('#readQ').onclick=()=>speak('這個月相的名稱是？選項是：'+[...q('#answers').querySelectorAll('button')].map(x=>x.textContent).join('，'));q('#readHint').onclick=()=>speak(q('#hint').textContent);q('#stop').onclick=()=>speechSynthesis.cancel();
  q('#forward').addEventListener('click',()=>{speechSynthesis.cancel();render();},{capture:true});
  q('#back').onclick=()=>{speechSynthesis.cancel();q('#game').classList.remove('active');q('#intro').classList.add('active');q('#forward').hidden=false;};
})();
