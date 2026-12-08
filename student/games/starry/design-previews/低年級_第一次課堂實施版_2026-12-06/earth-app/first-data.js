window.GateOneData = {
  grid: {
    lanes: [100,300,500,700],
    top: 30,
    bottom: 490,
    bridges: []
  },
  routes: [
    {id:'bird', color:'#f4c95d', startLane:0, finishLane:1, start:'覺得路邊靜止的鳥在動', finish:'哥白尼・騎腳踏車', scientist:'哥白尼', action:'騎腳踏車', moving:'路邊的鳥', scene:'bike'},
    {id:'objects', color:'#86d9ff', startLane:1, finishLane:2, start:'覺得周圍靜止的物體在動', finish:'伽利略・原地旋轉', scientist:'伽利略', action:'原地旋轉', moving:'周圍的樹木', scene:'spin'},
    {id:'people', color:'#ff9bc8', startLane:2, finishLane:0, start:'覺得周圍靜止的人在動', finish:'克卜勒・乘坐咖啡杯', scientist:'克卜勒', action:'乘坐咖啡杯', moving:'周圍的人', scene:'cup'},
    {id:'platform', color:'#94e58a', startLane:3, finishLane:3, start:'覺得月台上靜止的人在動', finish:'牛頓・搭乘火車', scientist:'牛頓', action:'搭乘火車', moving:'月台上的人', scene:'train'}
  ],
  questions: [
    {prompt:'四位科學家都覺得周圍原本靜止的東西在移動。他們有什麼共同點？', options:['周圍的東西真的都在移動。','觀察者自己正在移動或旋轉。','周圍的東西都被風吹動了。'], answer:1, explain:'四位科學家自己的位置或方向正在改變，所以靜止的景物看起來好像在動。'},
    {prompt:'如果我們每天站在地球上，看見太陽從東方移動到西方，除了太陽真的在移動之外，還有什麼可能的原因？', options:['地球自己正在旋轉。','太陽被風吹動。','地球完全沒有移動。'], answer:0, explain:'地球由西向東自轉，讓地球上的我們看到太陽好像由東向西移動。'}
  ]
};

/* 18 條橫線：每條路徑約轉彎 8 至 10 次，且仍保留既有正確終點。 */
(() => {
  const data = window.GateOneData;
  const pair = {A:[100,300], B:[300,500], C:[500,700]};
  const forward = ['A','B','C','B','C','A','A','A'];
  const pattern = [...forward, ...[...forward].reverse(), 'B', 'A'];
  data.grid.bridges = pattern.map((kind,index) => ({left:pair[kind][0], right:pair[kind][1], y:45 + index * 24}));

  data.routes.forEach(route => {
    let lane = route.startLane;
    const points = [[data.grid.lanes[lane], data.grid.top]];
    data.grid.bridges.forEach(bridge => {
      const leftLane = data.grid.lanes.indexOf(bridge.left);
      const rightLane = data.grid.lanes.indexOf(bridge.right);
      if(lane !== leftLane && lane !== rightLane) return;
      points.push([data.grid.lanes[lane], bridge.y]);
      lane = lane === leftLane ? rightLane : leftLane;
      points.push([data.grid.lanes[lane], bridge.y]);
    });
    points.push([data.grid.lanes[lane], data.grid.bottom]);
    route.points = points;
    route.turnCount = (points.length - 2) / 2;
    if(lane !== route.finishLane) console.error(`鬼腳圖終點錯誤：${route.id}`);
  });
})();
