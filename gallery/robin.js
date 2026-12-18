// 示范参考 · 雪夜知更。一只跳过去，另一只等一拍，碰喙后落了一头雪。
// 这份示范里的日常 · 下雪的晚上，我们喜欢并排坐在檐下等雪落。上面垂下一束枝叶，下面给两只鸟留一条窄窄的座位。
// scene 里两只鸟各有自己的起跳时间，caps 记录积雪的位置。
// 全稿用同一支蓝墨笔。暖色只留给胸羽、喙和铃舌。坐标用绘图单位，结在 (0,0)。
((M)=>{
  const ink='#172F4B', paper='#FFFAEB', blue='#C8E1E6', red='#EF7355', gold='#FFBA65';
  const pi=Math.PI;
  function pen(g){
    g.lineJoin=g.lineCap='round';
    return (d,fill=null,w=1.85,color=ink)=>{
      const p=new Path2D(d);
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke(p)}
    };
  }
  function move(g,x,y,a,draw,scale=1){
    g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);draw(pen(g));g.restore();
  }
  // 一笔外轮廓，几笔向叶尖收的弧线。斜排的短线压住叶根。
  function leaf(g,x,y,deg,l,w,shade){
    g.save();g.translate(x,y);g.rotate(deg*pi/180);g.scale(l/60,w/12);
    const p=pen(g);
    p('M0 0C15 -5 38 -17 54 -10C66 -5 61 10 47 11Q29 13 0 0Z',shade===2?'#78AFC6':shade?blue:paper,2.3);
    p('M1 0Q24 1 51 -3M8 0Q34 3 46 -1M19 -1Q27 -6 40 -8',null,1.2);
    for(let k=0;k<4;k++)p('M'+(10+k*4)+' 2l'+(4+k*.45)+' '+(1.8+k*.65),null,1.05);
    g.restore();
  }
  function greenery(g){
    const p=pen(g);
    p('M0 8C-18 -45 18 -45 0 8',null,3);
    // 从结向下分叉。外侧短，中间最长，叶尖各自收笔。
    const stems='M0 5Q-8 55 5 124 M0 6Q-57 32 -79 67 M0 7Q44 28 83 60 M-4 29Q-31 62 -39 93 M2 32Q37 59 44 92';
    p(stems,null,5.5);
    p(stems,null,1.8,blue);
    // 叶柄 x、y，角度，长、半宽，底色深浅。后排先落笔。
    const leaves=[
      [-40,31,178,74,13,1],[-72,57,160,65,14,2],[-72,57,116,55,13,1],
      [44,33,0,76,13,1],[74,53,18,62,14,2],[74,53,58,61,13,1],
      [-31,68,146,62,14,2],[-35,82,109,58,13,1],[33,67,32,65,14,1],
      [39,80,65,60,14,2],[0,61,115,79,14,2],[0,60,58,70,15,1],
      [-13,39,148,71,12,1],[15,39,34,66,12,2],
      [-5,58,128,61,12,0],[5,60,51,64,13,1],
      [4,108,63,52,12,1],[5,112,100,63,14,2]
    ];
    for(const v of leaves)leaf(g,...v);
    // 束下另放短栖枝，枝尖不往上弯。两只鸟的头顶与叶尖之间留空。
    const perch='M-90 251Q-60 257 -12 256Q25 255 91 256 M-72 255L-84 245 M76 256L86 261';
    p(perch,null,5);p(perch,null,1.6,blue);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      // 结的两耳和垂下来的绸带。
      p('M1 2C29 28 48 57 88 48L74 36L79 21Q48 39 10 -3Z',paper,2.4);
      p('M7 3Q54 49 79 42 M24 16L32 25 M34 22L43 32 M43 25L54 36 M54 27L63 35',null,1.25);
      p('M3 7C25 -10 65 -44 74 -21C84 10 56 17 6 12Z',paper,2.8);
      p('M5 9Q69 -32 75 -13Q77 7 5 9',blue);
      p('M12 6Q43 -21 61 -22M19 11Q45 5 60 -5 M33 6L47 0 M51 4L64 -3',null,1.3);
      g.restore();
    }
    p('M-11 -4Q0 -10 11 -4L9 14Q0 20 -9 14Z',blue,2.5);
    p('M-6 -2L-5 11 M-1 -3L0 7',null,1.5);
    p('M0 15V47 M-3 19V40',null,1.8);
  }
  // 果实可以真的落下来。细圈、弯月形阴影和叶脉同色。
  function berry(g){
    const p=pen(g);
    p('M0 -1A1 1 0 1 1 -.01 -1Z',paper,.23);
    p('M-.66 .04Q-.47 .84 .36 .56 M-.48 .02L-.25 .32 M.22 -.5L.35 -.41',null,.13);
  }
  const groups=[[-85,52],[85,51],[-40,64],[39,61],[-19,104],[20,112]];
  function arrange({sheet,fruit}){
    sheet(greenery);
    for(const [x,y] of groups){
      const side=Math.sign(x);
      fruit(x,y,0,[[0,0],[side*17,5,.9],[side*5,17,.98]],9.2);
    }
  }
  // 局部的喙尖在 (38,-5)，另一只由镜像得到。
  function bird(g,closed){
    const p=pen(g);
    p('M-5 21L-9 35L-15 36 M5 20L6 35L0 36 M-9 35L-6 38 M6 35L9 38',null,2.5);
    p('M-18 9L-46 -4L-42 5L-48 9L-14 21Z',blue,2.2);
    p('M-41 1L-19 11 M-37 8L-19 15',null,1.2);
    p('M-28 8C-12 -8 -18 -32 9 -31C26 -31 31 -13 29 1Q25 30 -4 28Q-24 27 -28 8Z',paper,2.6);
    p('M1 -14C8 -26 29 -23 29 -6Q30 8 15 17Q-3 10 1 -14Z',red,1.6);
    p('M-29 11Q-18 -12 2 -9Q0 12 -21 17Z',blue,2.2);
    p('M-23 11Q-12 9 -5 -3 M-19 14Q-6 11 -3 3M-20 5L-11 -2 M-7 -18Q-4 -25 6 -26 M-4 -16L2 -22 M-8 19L-3 23 M-2 18L3 23 M4 18L8 21',null,1.45);
    p('M28 -9L38 -5L28 -2Z',gold,2);
    if(closed)p('M12 -11Q16 -16 21 -11',null,2.4);
    else{p('M13 -13a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0',ink,0);p('M15 -14h.4',null,1.7,paper)}
    p('M16 0l2 2 M21 -1l1 1',null,1.4);
  }
  const caps=[[-97,21],[-119,61],[-75,90],[-49,114],[100,24],[120,61],[65,91],[52,115],[-4,142]];
  function snow(g,x,y){
    move(g,x,y,0,p=>p('M-11 0Q-11 -5 -5 -4Q0 -12 6 -5Q11 -5 11 0Q0 3 -11 0Z','#FFFFFF',1.4));
  }
  function scene(g,{t,ringT=t}){
    const e=(a,b)=>Number.isFinite(t)?M.ease(t,a,b):0;
    const back=1-e(2.12,2.92),touch=e(.92,1.07)*(1-e(1.93,2.2));
    // 左边跳两步，右边等一拍。两只离开时各自抖掉头上的小雪堆。
    for(const side of [-1,1]){
      const u=side<0 ? .48*e(.08,.44)+.52*e(.46,1):e(.55,1.02);
      const hop=side<0?Math.abs(Math.sin(2*pi*u))*12:4*Math.sin(pi*u);
      const x=side*(61-23*u*back),y=220-hop-7*Math.sin(pi*back);
      g.save();g.translate(x,y);g.scale(-side,1);
      bird(g,touch>.4);
      if(t>=1.5&&t<2.37)snow(g,7, -30-10*e(2.14,2.37));
      g.restore();
    }
    const ringSwing=ringT!==t&&ringT<2.2?.32*Math.sin(ringT*12)*Math.exp(-ringT*3):0;
    move(g,0,42,touch*.32+ringSwing,p=>{
      p('M0 22v5',null,7,gold);
      p('M-16 20C-10 15 -15 1 0 0C15 1 10 15 16 20Z',paper,2.4);
      p('M-15 16H15M-8 13L-6 6 M-4 13L-3 9',null,1.6);
    });
    caps.forEach(([x,y],i)=>{
      const v=e(1.02+.022*i,2.3-.027*i);
      if(v===0||t>2.95){snow(g,x,y);return}
      if(v===1)return;
      g.save();g.globalAlpha=1-v*v;
      for(let j=-1;j<=1;j++)move(g,x+8*j+10*Math.sin(v*6+i),y+150*v*v+j*4,0,p=>p('M-2 0H2M0 -2V2',null,2.6,'#FFFFFF'));
      g.restore();
    });
  }
  window.myDesign={form:{name:'robin',seed:52,arrange},shadow:false,colors:{grain:0,twig:ink},
    fruit:berry,fruitId:'robin-ink-2',accent:scene,hasBells:true,kissAt:1.02,stillAt:1.68,duration:3.1};
})(window.Mistletoe);
