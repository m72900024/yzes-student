/* 月相共用科學核心：以 SVG 幾何遮罩處理觀察月相。 */
(function (global) {
  'use strict';
  const DEG = Math.PI / 180;
  const PHASES = [['new','新月','幾乎無可見亮面','肉眼通常無法看見'],['waxing-crescent','眉月','右側細彎','亮面逐漸增加'],['first-quarter','上弦月','右半圓','約半面受光可見'],['waxing-gibbous','盈凸月','右側大部分明亮','亮面超過一半'],['full','滿月','完整圓形','整個可見面受光'],['waning-gibbous','虧凸月','左側大部分明亮','亮面開始減少'],['last-quarter','下弦月','左半圓','約半面受光可見'],['waning-crescent','殘月','左側細彎','亮面即將回到新月']].map(function (item, index) { return { id:item[0], name:item[1], visible:item[2], note:item[3], index:index, theta:index*45 }; });
  function normalise(angle) { return ((angle % 360) + 360) % 360; }
  function phaseAt(angle) { const theta=normalise(angle), index=Math.round(theta/45)%8; return Object.assign({}, PHASES[index], {theta:theta,lit:(1-Math.cos(theta*DEG))/2}); }
  function orbitPoint(cx,cy,radius,angle) { const r=angle*DEG; return {x:cx-radius*Math.sin(r),y:cy-radius*Math.cos(r)}; }
  /* L=x sin(theta)-z cos(theta)>0 的投影：0–180° 右亮，180–360° 左亮。 */
  function observedPath(angle, center, radius) {
    const theta=normalise(angle), cosine=Math.cos(theta*DEG); let d='M '+center+' '+(center-radius)+' ';
    d += theta<=180 ? 'A '+radius+' '+radius+' 0 0 1 '+center+' '+(center+radius)+' ' : 'A '+radius+' '+radius+' 0 0 0 '+center+' '+(center+radius)+' ';
    for(let t=0;t<=Math.PI+.001;t+=Math.PI/48){const x=theta<=180?center+cosine*radius*Math.sin(t):center-cosine*radius*Math.sin(t),y=center+radius*Math.cos(t);d+='L '+x.toFixed(3)+' '+y.toFixed(3)+' ';} return d+'Z';
  }
  function observedMoonSVG(angle,imageHref,uid,label) { const id='moon-mask-'+String(uid).replace(/[^a-z0-9_-]/gi,''),path=observedPath(angle,100,80); return '<svg viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="'+(label||phaseAt(angle).name)+'"><defs><clipPath id="'+id+'"><path d="'+path+'"/></clipPath></defs><circle cx="100" cy="100" r="80" fill="#05070c"/><image href="'+imageHref+'" x="20" y="20" width="160" height="160" clip-path="url(#'+id+')"/><circle cx="100" cy="100" r="80" fill="none" stroke="rgba(220,235,255,.75)" stroke-width="2"/></svg>'; }
  global.MoonPhaseCore={DEG:DEG,phases:PHASES,normalise:normalise,phaseAt:phaseAt,orbitPoint:orbitPoint,observedPath:observedPath,observedMoonSVG:observedMoonSVG};
})(window);
