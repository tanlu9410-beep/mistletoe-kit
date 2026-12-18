// 月亮靠岸。主题只画这一季的风景和小图案，沿用传入的挂件、署名和记录。
((M)=>{
M.moonStory={
  theme:'moon',title:'月亮靠岸',latin:'Clair de lune',edition:'02',
  front:['今晚的月亮只剩一小弯，','刚够我们两个坐。'],
  note:['我们挤在月牙上看海。','你往我这边挪了挪，','说那头太翘了。','','我也往你那边挪了挪。']
};
M.cardThemes.moon={
  ink:'#3e315c',red:'#aa4731',paper:'#fce7d1',sky:'#39326d',mint:'#b88083',blue:'#594275',
  cloth:['#745475','#261f44'],caption:'LUNAR  POST',mail:'AIR   MAIL',stamp:'mini',
  label:'月亮信局',lines:'#b48583',edge:'#e6bb9a',cancellation:'#ab4432',sealPaper:'#ffe6bfc9',
  landscape({S,g,path,line,dot,rand,sparkle,at,red,gold,sky,ink,ivory}){
    const frame=new Path2D('M31 450V256 C31 172 121 106 225 106 S419 172 419 256V450Z');
    g.save();g.clip(frame);
    const wash=g.createLinearGradient(0,107,0,396);
    for(const [u,c] of [[0,sky],[.49,'#6d5f9d'],[.82,'#d58a94'],[1,'#ffbc89']])wash.addColorStop(u,c);
    g.fillStyle=wash;g.fillRect(26,100,400,375);
    for(let i=0;i<220;i++)dot(25+rand()*400,107+rand()*266,.28+rand()*.93,rand()<.54?'#fdf8cdbb':'#d48cbbbb');
    for(const [x,y,r] of [[62,254,9],[106,202,13],[88,310,7],[291,164,12],[344,212,10],[363,242,4],[370,192,4],[255,202,5],[327,321,9],[136,144,6],[273,246,7],[48,339,5]])sparkle(x,y,r,'#fff5bd');
    for(const [x,y,a] of [[295,212,-.47],[57,296,-.5],[319,280,-.44]])at(x,y,a,()=>{path('M0 0 Q8 -1 47 0 L2 1Z','#ffe4b5c0');sparkle(0,0,5,'#ffebc5')})
    for(let j=0;j<14;j++){
     const edge=rand()<.5?24:432,v=edge===24?1:-1;
     at(edge,315+rand()*59,0,()=>path('M0 0 Q19 -3 40 -4 Q55 -8 76 -2 L133 0Z','#ffdfae5e'),v*(rand()*.75+.32),1)
    }
    path('M15 389Q91 361 140 386 Q177 380 239 394 Q271 375 298 385Q385 352 444 364 V412H15Z','#a36381');
    path('M32 378L61 379 72 374 91 382 114 383 138 391 273 403 304 390 332 387 354 370 383 372 431 357V422H21Z','#624473');
    at(371,373,0,()=>{
      path('M-12 0L-6 -39H6L12 0Z','#fcbb96');
      path('M-3 0L1 -40H6L12 0Z',ink);
      path('M-10 -14L8 -20L9 -13L-11 -6ZM-7 -31L6 -36L7 -29L-8 -24Z','#bd584e');
      path('M-10 -39H10L8 -36H-8ZM-7 -40V-51H7V-40Z M-10 -51L0 -60L10 -51Z',ink);
      line(0,-59,0,-64,ink,1);dot(0,-64,1.4,gold);
      path('M-5 -41H3V-49H-5Z','#fff9b4');
      path('M-3 -45L-92 -60V-40Z','#fff4b35e');sparkle(-2,-45,6,'#fffacd')
    });
    path('M21 378Q55 369 87 389L132 399H276L345 382L366 367 389 369 431 360V408H21Z',ink);
    g.fillStyle='#504376';g.fillRect(26,396,406,64);
    for(let i=0;i<165;i++){
     const x=26+rand()*400,y=396+rand()*55;
     line(x,y,x+rand()*23+4,y,rand()>.45?'#8979ac':'#443569',rand()*2)
    }
    for(let i=0;i<42;i++){
     const x=226+rand()*91-45,y=396+rand()*56;
     line(x,y,x+rand()*20+4,y,rand()>.42?'#f5b382':'#ffe5a3',rand()*1.7+.25)
    }
    at(108,406,.04,()=>{
     path('M-22 0H21L14 6H-14Z',ink);line(1,-34,1,1,ink,1.2);path('M-2 -32V-3H-16Z M3 -26L18 -3H3Z',ivory);
     path('M1 -34L11 -31L1 -29Z','#e05636')
    });
    g.restore();path(frame,null,ink,1.65);
    path('M25 249 C30 162 121 100 225 100S420 162 425 249',null,gold,.85);
    for(let s of [-1,1])at(225,0,0,()=>{
     line(116,118,157,137,gold,.75);line(157,137,173,119,gold,.75);line(157,137,176,157,gold,.75);
     sparkle(116,118,7,red);sparkle(157,137,13,ink);sparkle(173,119,6,red);sparkle(176,157,5,gold);
    },s,1);
    if((!S.design.form||S.design.form==='sprig'||S.scale)&&!S.frame)line(225,107,225,164,'#e3ab60',1);sparkle(225,122,4,'#ffefbe')
  },
  signature({at,path,g,red,ink}){
    at(68,370,-.27,()=>{
      path('M-24 -8L23 -10 L-7 7L-8 16L-11 6Z',ink);
      path('M-24 -8L23 -10L-15 0Z M-10 3L23 -10L2 10Z','#de8664');
      g.setLineDash([2,4]);path('M-24 9C-28 33 18 24 12 14S-6 25 8 33S55 30 66 27',null,red,1.2);g.setLineDash([]);
    });
  },
  strand({sparkle,dot,line,rand,ivory},{count,y,col,shade,start,dx}){
    const rise=i=>y+5*Math.sin(i*.53)+2.5*Math.sin(i*.94);
    for(let i=0;i<count;i++){
      const x=start+i*dx,Y=rise(i);
      if(i)line(x-dx,rise(i-1),x,Y,shade,.72);
      if(i%4===0)sparkle(x,Y,5.5,col);
      else{dot(x,Y,2.3+rand()*.6,col);dot(x-.6,Y-.75,.86,ivory)}
    }
  }
};
})(window.Mistletoe);
