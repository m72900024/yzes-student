(function(){
  const challengeAngles=[0,90,180,270];
  const phaseNames={0:'新月',90:'上弦月',180:'滿月',270:'下弦月'};
  let current=0, selected=null, finished=false, score=0;
  const moonURL='../月相重新設計預覽/assets/nasa-moon-pia00405.jpg';
  const core=window.MoonPhaseCore;
  function svg(a,id){return core.observedMoonSVG(a,moonURL,id,'月相');}
  function activePage(){return document.querySelector('.page.active')?.dataset.page;}
  function render(){
    const orbit=document.querySelector('#orbit'), choices=document.querySelector('#choices');
    if(!orbit||!choices)return;
    orbit.querySelectorAll('.slot').forEach(e=>e.remove());
    const positions=[0,45,90,135,180,225,270,315];
    positions.forEach((a,i)=>{
      const p=core.orbitPoint(50,63,26,i*45), b=document.createElement('button');
      b.className='slot '+(i===current*2?'current ':'')+(i%2===1||i<current*2?'done':'');
      b.style.left='calc('+p.x+'% - 33px)'; b.style.top='calc('+p.y+'% - 33px)'; b.dataset.i=i;
      b.innerHTML=(i%2===1||i<current*2)?svg(a,'prefill'+i):'<span class="num">'+(i+1)+'</span>';
      if(i%2===0&&i<current*2){const label=document.createElement('span');label.textContent=phaseNames[a]||'';const labelPos=a===180?'bottom:68px;':'top:68px;';label.style.cssText='position:absolute;'+labelPos+'left:50%;transform:translateX(-50%);white-space:nowrap;color:#ffe17d;font-size:18px;font-weight:900;text-shadow:0 1px 3px #000;pointer-events:none';b.appendChild(label);}
      const place=()=>{if(selected===null||i!==current*2)return;if(selected===a){score+=100;current++;selected=null;render();renderChoices();update();}else{document.querySelector('#hint').textContent='再觀察白球的亮面，再試一次。';selected=null;renderChoices();}};
      b.onclick=place;
      b.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){place(e);}}, {passive:false});
      b.ondragover=e=>e.preventDefault();
      b.ondrop=e=>{e.preventDefault();selected=Number(e.dataTransfer.getData('text/plain'));place();};
      orbit.appendChild(b);
    });
    renderChoices();
  }
  function renderChoices(){
    const host=document.querySelector('#choices'); if(!host||current>=challengeAngles.length)return;
    host.innerHTML='';
    [0,90,180,270].sort(()=>Math.random()-.5).forEach(a=>{
      const b=document.createElement('button');
      b.className='moon-choice'; b.dataset.angle=a; b.draggable=true;
      b.setAttribute('aria-label',['新月','上弦月','滿月','下弦月'][[0,90,180,270].indexOf(a)]);
      b.innerHTML=svg(a,'choice'+a);
      b.onclick=()=>{selected=a;host.querySelectorAll('.moon-choice').forEach(x=>x.classList.toggle('selected',+x.dataset.angle===a));};
      b.ondragstart=e=>e.dataTransfer.setData('text/plain',a);
      host.appendChild(b);
    });
  }
  function update(){
    const progress=document.querySelector('#progress'), status=document.querySelector('#status'), next=document.querySelector('#next');
    const title=document.querySelector('[data-page="3"] h2');
    const guide=document.querySelector('[data-page="3"] .copy');
    if(title) title.textContent='四次月相觀察';
    if(guide) guide.textContent='觀察亮面，從四張月相圖片中選出最符合白球實驗的月相，再放入正確位置。';
    const power=document.querySelector('#power');
    if(power)power.textContent=score;
    sessionStorage.setItem('lowGradeMoonScore',String(score));
    if(progress)progress.textContent=Math.min(current,4)+' / 4';
    if(status)status.textContent=current<4?'低年級觀察第 '+(current+1)+' / 4 次。':'四次月相觀察完成，可查看 29.5 天月相動畫。';
    if(next){next.textContent='下一步 →';next.disabled=false;next.style.display=activePage()==='4'?'none':'';}
  }
  document.addEventListener('click',function(e){
    const next=e.target.closest('#next');
    if(next&&activePage()==='3'){
      e.preventDefault();e.stopImmediatePropagation();
      if(current>=4){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.dataset.page==='4'));document.querySelector('#final-power').textContent='400';sessionStorage.setItem('lowGradeMoonCompleted','1');}
    }
  },true);
  const to=document.querySelector('#to-g4');
  if(to){
    document.querySelectorAll('button').forEach(btn=>{if(btn!==to&&btn.textContent.trim()==='分數結算')btn.remove();});
    to.textContent='完成月亮探索・返回入口';
    to.disabled=true;
    to.style.opacity='.55';
    const settle=document.createElement('button');
    settle.id='low-score-settle'; settle.className='to-g4'; settle.textContent='分數結算';
    settle.onclick=()=>{const final=document.querySelector('#final-power');if(final)final.textContent=score;sessionStorage.setItem('lowGradeMoonScore',String(score));settle.disabled=true;settle.textContent='已完成分數結算';to.disabled=false;to.style.opacity='1';};
    to.parentElement.insertBefore(settle,to);
    to.onclick=()=>{if(to.disabled)return;sessionStorage.setItem('lowGradeMoonCompleted','1');window.top.location.href='../index.html';};
  }
  window.addEventListener('load',()=>{document.querySelector('[data-answer="reflect"]')?.addEventListener('click',()=>{score=100;update();});setTimeout(()=>{render();update();},0);});
  new MutationObserver(()=>{if(activePage()==='3'){update();setTimeout(update,0);}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
})();
