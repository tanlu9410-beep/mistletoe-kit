// 示范参考 · 七月碰头。两只蜜蜂各从一朵花起飞，在拱下碰头。
// 这份示范里的日常 · 每到夏天，我们分一杯蓝莓柠檬水。两根弯吸管在杯口碰头，画成花枝，刚好一边停一只蜜蜂。
// 两朵花的位置在 stops 里，buzz 让两只蜜蜂走高低略有差别的弧线。
// 七月碰头 · 以结心为原点，花枝和果子用 florist 的活动支点。
(() => {
  'use strict';
  const rad = Math.PI / 180;
  const stops = [[-89,206],[84,227]];
  const cream = '#FFFDF0', gold = '#FFD62D', orange = '#F79521';

  function summer({piece,at,path,oval,line,ink,blade,coins,bow,fruit,rand,c}) {
    // 扎口上方的麻绳。下方两根长茎各自拐回来，留下相遇的空处。
    piece(0,0,0,47,()=>{
      const loop='M-3 3C-24 -21 -9 -37 1 -37 C13 -37 18 -24 3 5';
      path(loop,null,'#A86A37',4);
      path(loop,null,'#F5D676',2);
      for(const x of [-10,1,8]) line(x,x===1?-22:-15,0,12,c.deep,4);
    });
    piece(0,0,0,234,()=>{
      for(const d of [
        'M0 0 Q-25 30 -103 64','M2 3 Q-53 44 -53 99',
        'M2 3 Q-11 54 5 99','M-2 2 Q53 35 102 55',
        'M0 3 Q55 58 61 107',
        'M0 2 C-74 65 -128 100 -89 206',
        'M2 0 C60 29 142 134 84 227'
      ]){
        path(d,null,c.ink,4.2);
        path(d,null,'#89B962',1.65);
      }
    });

    const jade = [c.deep,c.mid], lime=['#80B73E','#DCE979'];
    const tide = ['#198F83','#83DFB4'], pine=['#065958','#46AB82'];
    function fork(x,y,a,s,p=jade,q=tide) {
      piece(x,y,a,Math.ceil(55*s+5),()=>{
        blade(0,0,-24,s,...p);
        blade(1,0,24,s*.87,...q);
      },'leaf');
    }
    for(const [x,y,a,s] of [[-37,33,157,1.28],[46,36,22,1.25],
      [-91,96,128,.87],[100,123,72,1.1]]) {
      piece(x,y,a,108,()=>coins(0,0,0,s,'#68B998','#DDF097'),'leaf');
    }
    fork(-40,31,166,1.45,pine,tide);
    fork(35,28,11,1.46,jade,lime);
    fork(-95,62,148,1.18,tide,jade);
    fork(91,54,29,1.22,pine,tide);
    fork(-70,75,122,1.47,pine,lime);
    fork(75,79,57,1.55,tide,pine);
    fork(-97,122,143,1.06,jade,tide);
    fork(102,134,50,1.13,lime,jade);
    fork(-97,164,198,.84,tide,lime);
    fork(100,183,-15,.8,jade,lime);
    fork(-93,186,126,1.04,pine,lime);
    fork(93,205,51,1.25,jade,tide);
    fork(-89,205,96,1.07,tide,jade);
    fork(84,226,87,1.09,lime,pine);
    fork(-7,30,113,1.35,jade,lime);
    fork(6,26,64,1.39,tide,pine);
    fork(-8,76,84,1.05,pine,tide);
    fork(-56,96,99,1.18,tide,pine);
    fork(-54,92,114,1.23,lime,jade);
    fork(61,91,54,1.26,jade,lime);

    // 剖开的柠檬。果肉分瓣，籽和白瓤略微偏心。
    function wheel(x,y,a,k) {
      piece(x,y,a,43,()=>at(0,0,0,k,()=>{
        oval(1,2,32,31,'#D98516');
        oval(0,0,32,31,gold);
        oval(-1,-1,28,27,cream);
        for(let i=0;i<9;i++) at(-1,0,i*40,rand(.95,1.04),()=>{
          path('M2 0L20 -7 Q25 -8 24 0 Q25 9 20 7 L3 2Z',i%3?gold:'#FFBB22');
          path('M6 0L20 -4Q23 -1 21 -1Z','#FFF29B');
          if(i%3===0) oval(13,2,3,1.4,cream,9);
        });
        oval(-1,0,3.1,3.1,cream);
      }),'ear');
    }
    function lemon(x,y,a,k){
      piece(x,y,a,48,()=>at(0,0,0,k,()=>{
        ink('M-4 -31C-3 -39 4 -40 6 -32 C32 -27 36 13 9 30 C4 34 6 39 0 39 Q-5 39 -7 32 C-38 17 -35 -22 -4 -31Z',
          gold,'#D57E22','#FFF68B','M-21 9 Q-34 -12 -10 -26 Q-2 -29 -4 -22 Q-23 -9 -21 9Z');
        path('M25 -11Q34 12 9 30L3 35Q20 13 25 -11','#FFAD18');
        for(const [u,v] of [[11,13],[14,8],[10,19],[18,13],[5,24],[-15,-10]]){
          oval(u,v,1.15,1.6,orange,21);
        }
        path('M-8 -29L-2 -34L-2 -41L2 -42L3 -35L10 -30L3 -31L0 -26L-3 -31Z',c.deep);
      }),'ear');
    }
    wheel(-58,104,12,1.04);
    lemon(51,88,-33,1.11);
    fork(24,53,-13,.72,jade,tide);

    // 真实的果子逐个交给落果系统。每一小串都从叶腋分叉。
    const bunch=[[10,-6,.9],[21,4],[8,11,1.09],[26,20,.86],[10,28,.96]];
    fruit(-89,55,42,bunch,9.6);
    fruit(96,62,27,bunch,9.4);
    fruit(2,48,70,bunch,10.1);
    fruit(-87,110,108,[[10,2],[23,9,.94],[26,-7,1.13]],9.2);
    fruit(91,112,66,bunch,9.6);
    fruit(-79,207,55,[[10,1],[25,5,.86],[19,-12,1.04]],9.2);
    fruit(76,228,116,[[9,4],[24,9,.89],[23,-6]],9);

    function flower(x,y,a,k){
      piece(x,y,a,Math.ceil(21*k+3),()=>at(0,0,0,k,()=>{
        for(let i=0;i<5;i++) at(0,0,i*72,rand(.92,1.04),()=>{
          path('M0 0 C3 -9 17 -10 17 -2 C20 7 8 10 0 0Z','#94BDAB');
          path('M0 0 C1 -10 15 -12 16 -4 C20 6 9 9 0 0Z',cream);
          path('M0 0L10 -4L4 0L10 1L1 2','#FFE69E');
        });
        oval(0,0,5,5,orange);
        oval(-1,-1,4.5,4.3,gold);
        for(const a of [0,120,240]) at(0,0,a,1,()=>oval(2,0,1,1,'#DA7422'));
      }),'leaf');
    }
    for(const f of [[-79,44,6,.92],[-68,59,-19,.59],[-123,93,0,.88],
        [-31,132,41,.86],[-19,119,8,.58],[20,91,-12,.97],
        [81,48,-38,.79],[101,42,16,.59],[45,121,22,.93],[61,137,45,.54],
        [-112,208,16,.68],[110,218,-11,.78]]){
      flower(...f);
    }
    for(const [x,y] of stops) flower(x,y,18,1.29);
    bow(0,1,-5,.76,'black');
    flower(-1,1,-19,.68);
  }

  // 单位半径的蓝莓印章，五角萼、果粉和亮点在落下时一起转。
  function blueberry(g,{i,c}){
    function disk(x,y,r,color){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
    }
    disk(.07,.08,1,'#152355');
    disk(-.04,-.04,.99,i%3?'#3958C5':'#466FDA');
    disk(-.12,-.15,.77,i%3?'#577EE3':'#6098EA');
    disk(-.46,-.48,.16,'#C1EEEF');
    g.rotate((i*137+20)*rad);
    Mistletoe.star(g,.33,.23,.54,'#9EC9F1');
    Mistletoe.star(g,.33,.23,.45,'#192D64');
    disk(.33,.23,.18,'#152355');
  }

  function buzz(g,{t}){
    const pen='#352642', honey='#FFC420', blush='#FA6550';
    const pi=Math.PI;
    const path=(d,fill,edge,w=1)=>{
      const p=new Path2D(d);
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}
    };
    const dot=(x,y,rx,ry,c)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*pi);g.fill();
    };
    g.lineJoin=g.lineCap='round';
    const flying=t<1.94;
    const lift=flying?Math.min(1,t/.68,(1.94-t)/.79):0;
    const close=(1-Math.cos(pi*lift))*.5;
    const touch=close>.96;
    const flap=flying?Math.sin(t*47)*Math.min(1,lift*5):0;
    for(const [i,[x,y]] of stops.entries()){
      const side=i===0?1:-1;
      const rise=Math.sin(lift*pi);
      g.save();
      g.translate(x*(1-close)-side*22.8*close,(y-19)*(1-close)+175*close-(i?19:14)*rise);
      g.scale(side,1);
      g.rotate((i?.09:-.11)*(1-close)-rise*.18);
      // 两层小翅，扇动时绕胸口转。
      g.save();g.translate(-5,-6);g.rotate(.34*flap);
      path('M0 0C-17 -31 12 -38 10 -20 Q9 -9 0 0','#C2F2F1','#25717B',1.4);
      g.rotate(-.47*flap);
      path('M1 1C-35 -2 -37 -27 -21 -25 Q-7 -24 1 1',cream,'#25717B',1.5);
      path('M-4 -4Q-13 -10 -21 -19 M-10 -9L-19 -11',null,'#88DCD2',1.8);
      g.restore();
      path('M-12 10Q-12 19 -17 18 M-3 12Q-3 19 -7 19 M8 9Q6 17 11 18',null,pen,2.8);
      path('M5 -10Q2 -20 7 -22 M12 -11Q11 -19 17 -19',null,pen,2.1);
      dot(7,-22,2.25,2.25,pen);dot(17,-19,2,2,pen);
      path('M-21 -1L-32 6L-20 9Z',pen);
      path('M7 8 C-4 22 -26 15 -27 3 C-29 -14 -8 -18 6 -8Z',honey,pen,2.2);
      path('M-24 -6 Q-27 5 -17 14L-10 15Q-21 5 -17 -11Z M-10 -12Q-13 3 -3 14L3 10Q-5 1 -3 -11Z',pen);
      dot(9,-.4,14.5,14.7,pen);
      dot(11,1.5,10.9,11.2,'#FFDC66');
      dot(7,5.1,4,2.8,blush);
      if(touch) path('M8 0Q11 -4 14 0',null,pen,2.1);
      else {
        dot(12,-.9,2.6,3.5,pen);
        dot(12.6,-2,.86,.94,cream);
      }
      path('M15 4Q17 6 18.5 3',null,pen,1.65);
      g.restore();
    }
    if(t>.54&&t<1.42){
      const f=(t-.54)/.88;
      const k=Math.sin(pi*Math.min(1,f*3,(1-f)*2.4)/2);
      g.save();g.translate(0,149-12*f);g.scale(k,k);
      path('M0 10C-23 -4 -7 -16 0 -7 C8 -17 22 -5 0 10Z','#F34C48',cream,1.65);
      for(const s of [-1,1]){
        g.save();g.scale(s,1);
        path('M14 -3L20 -6M13 -10L16 -15',null,'#F88917',2.5);
        g.restore();
      }
      g.restore();
    }
  }

  window.myDesign={
    form:{name:'july',seed:714}, arrange:summer, fruit:blueberry,fruitId:'blueberry-july-v1',
    accent:buzz, kissAt:.8, stillAt:.92, duration:2.2,
    colors:{deep:'#08765B',mid:'#71C16B',ink:'#094A52',twig:'#486449',jump:'#2762C8',
      jumpD:'#143875',cream,berry:'#3450BE',mis:'#263675',grain:.83},
    shadow:{dx:4,dy:4,alpha:.17}
  };
})();

