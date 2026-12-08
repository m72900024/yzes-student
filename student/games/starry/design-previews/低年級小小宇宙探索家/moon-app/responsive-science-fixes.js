/* 僅第三關預覽：以同一 SVG 座標系校正光線、受光面與完成狀態。 */
(() => {
  const fixTurnGuide = () => {
    const guide = document.querySelector('.turn-map svg');
    if (!guide) return;
    guide.innerHTML = `<defs><marker id="turnTip" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#8be0ff"/></marker></defs>
      <circle cx="60" cy="57" r="16" fill="#eff5f2"/><circle cx="60" cy="57" r="6" fill="#20324b"/>
      <path d="M60 17A40 40 0 1 0 96 80" fill="none" stroke="#8be0ff" stroke-width="5" marker-end="url(#turnTip)"/>
      <path d="M60 17L60 35M60 17L73 30" stroke="#f2c45d" stroke-width="3"/>
      <path d="M60 35A22 22 0 0 0 75.5 41" fill="none" stroke="#f2c45d" stroke-width="3"/>
      <text x="78" y="31" fill="#ffe184" font-size="14" font-weight="800">45°</text>`;
  };
  const fixScienceSvg = node => {
    if (!(node instanceof Element)) return;
    node.querySelectorAll?.('marker[id="rayArrow"],marker[id="simRay"]').forEach(marker => {
      const id = marker.id;
      marker.outerHTML = `<marker id="${id}" viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="4" refY="7" orient="0"><path d="M0 0L8 0L4 8Z" fill="#ffd45d"/></marker>`;
    });
    node.querySelectorAll?.('g[stroke="#ffd45d"]').forEach(group => {
      group.removeAttribute('marker-end');
      group.querySelectorAll('line').forEach(line => {
        if (line.nextElementSibling?.classList.contains('down-ray-tip')) return;
        const x = Number(line.getAttribute('x2'));
        const y = Math.min(Number(line.getAttribute('y2')), 190);
        line.setAttribute('y2', String(y));
        const tip = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        tip.setAttribute('class', 'down-ray-tip');
        tip.setAttribute('d', `M${x - 8} ${y - 10}L${x + 8} ${y - 10}L${x} ${y + 2}Z`);
        tip.setAttribute('fill', '#ffd45d');
        tip.setAttribute('stroke', 'none');
        group.append(tip);
      });
    });
    node.querySelectorAll?.('#sim-stage rect[fill="#f2c45d"]').forEach(rect => {
      const clip = rect.getAttribute('clip-path');
      const circle = clip && node.querySelector(clip.replace('url(', '').replace(')', ''));
      if (!circle) return;
      const x = Number(circle.getAttribute('cx')), y = Number(circle.getAttribute('cy'));
      rect.setAttribute('x', String(x - 24));
      rect.setAttribute('y', String(y - 24));
      rect.setAttribute('width', '48');
      rect.setAttribute('height', '24');
      rect.removeAttribute('transform');
    });
  };
  const ready = () => {
    fixTurnGuide();
    document.querySelectorAll('svg').forEach(fixScienceSvg);
    new MutationObserver(records => records.forEach(record => {
      record.addedNodes.forEach(fixScienceSvg);
      if (record.target.id === 'concept-feedback' && /答對/.test(record.target.textContent)) document.querySelector('.intro-note')?.classList.add('revealed');
      if (record.target.id === 'status' && /目前第 8／8/.test(record.target.textContent)) record.target.textContent = '已完成8/8次觀察。';
    })).observe(document.body, { childList:true, subtree:true, characterData:true });
  };
  document.addEventListener('DOMContentLoaded', ready);
})();
