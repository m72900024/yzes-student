(() => {
  const button = document.getElementById('voice');
  const forward = document.getElementById('forward');
  const originalClick = button.onclick;
  const text = [
    '歡迎來到第四關，古人的月亮命名簿。',
    '古人用長久觀察，為月亮不同的模樣留下名字。現在，請你像小小天文學家一樣，從故事中找出線索。',
    '第一步，閱讀故事，找出月亮的形狀、時間與方位線索。',
    '第二步，從兩個月相名稱中，選出正確答案。',
    '第三步，將答對後出現的金色名稱，拖曳到正確的月相旁。你也可以先點選名稱，再點選正確的位置。',
    '第四步，每完成一個月相的命名，就能收集戰鬥力。完成八個月相後，就能解鎖最後的宇宙任務。',
    '準備好了嗎？請按下開始任務！'
  ];
  let active = false;
  const stop = () => { speechSynthesis.cancel(); active = false; button.textContent = '🔊 語音說明'; };
  const readNext = (index = 0) => {
    if (!active || index >= text.length) return stop();
    const utterance = new SpeechSynthesisUtterance(text[index]);
    utterance.lang = 'zh-TW'; utterance.rate = .82;
    utterance.onend = () => active && setTimeout(() => readNext(index + 1), 350);
    speechSynthesis.speak(utterance);
  };
  button.onclick = () => {
    if (document.getElementById('intro').classList.contains('active')) {
      if (active) return stop();
      speechSynthesis.cancel(); active = true; button.textContent = '■ 停止朗讀'; readNext();
    } else originalClick?.();
  };
  forward.addEventListener('click', stop);
  document.getElementById('back').addEventListener('click', stop);
  // 任務說明頁的獨立安全切換：不受朗讀狀態或其他初始化失敗影響。
  forward.addEventListener('click', () => {
    stop();
    document.getElementById('intro').classList.remove('active');
    document.getElementById('game').classList.add('active');
    document.getElementById('forward').hidden = true;
    document.getElementById('status').textContent = '閱讀故事、選擇名稱並完成放置。';
    if (!document.getElementById('story').textContent.trim()) {
      document.getElementById('story').textContent = '這時的月亮不是不見了，而是亮的一面正朝向太陽，地球上的我們不容易看見。它像悄悄翻到新的一頁，告訴大家陰曆的一個月又開始了。';
      document.getElementById('clock').textContent = '12:00';
      document.getElementById('time').textContent = '白天';
      document.getElementById('answers').innerHTML = '<button>滿月（望月）</button><button>新月（朔月）</button>';
      document.getElementById('hint').textContent = '觀察時間、方位和亮面後，選一個名稱。';
    }
  }, { capture: true });
})();
