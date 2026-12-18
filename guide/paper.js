// 剪纸遮挡练习。两片纸拼出的心和封口只属于这个例子。
// 这份示范里的日常 · 我们留给对方的字条常常只露出一个角，干脆把枝叶折成信封，让心意也藏在袋口里。
// 叠纸顺序是枝叶、信封背、信纸、信封前袋。改变升起的距离时，一起检查袋口和纸心。
((M)=>{
  const cream='#FFF3D1',white='#FFFAED',gold='#F5B849',dark='#153D52';
  const leafPapers=[['#155069','#237982'],['#007472','#33AD96'],['#409C86','#94CA89']];
  const face='#EA4A48',fold='#B82442',shade='#88233F',salmon='#FF8560';
  // 每个多边形是一张纸。错开两三个单位的深色边是下一层纸的投影。
  function cut(g,points,color,depth=0){
    const path=new Path2D();
    for(let i=0;i<points.length;i+=2)path.lineTo(points[i],points[i+1]);
    path.closePath();
    if(depth){g.save();g.translate(1,depth);g.fillStyle='#112E4438';g.fill(path);g.restore()}
    g.fillStyle=color;g.fill(path);
  }
  function place(g,x,y,a,fn){
    g.save();g.translate(x,y);g.rotate(a*Math.PI/180);fn();g.restore();
  }
  function leaf(g,x,y,a,len,w,k){
    place(g,x,y,a,()=>{
      const [lo,hi]=leafPapers[k];
      cut(g,[0,0,.26*len,-w*.7,.74*len,-w,len,-w*.25,.96*len,w*.28,.62*len,w,.26*len,w*.69],lo,3);
      cut(g,[0,0,.26*len,-w*.7,.74*len,-w,len,-w*.25,.62*len,-w*.16],hi);
    });
  }
  function flake(g,x,y,r,color){
    place(g,x,y,15,()=>{
      g.scale(r/12,r/12);
      for(let i=0;i<6;i++){
        cut(g,[-1.5,1,-1.5,-5,-5,-7,-4,-9,-1.5,-8,-1.5,-12,1.5,-12,1.5,-8,4,-9,5,-7,1.5,-5,1.5,1],color);
        g.rotate(Math.PI/3);
      }
    });
  }
  // 叶子从两边托住信封。三枚一簇的果子在袋口外，落下时能看见折面。
  const bunches=[[0,22],[67,44],[-61,48],[-124,80],[126,87],[-136,134],[128,143]];
  function background(g){
    cut(g,[-4,8,-12,-14,-8,-29,0,-36,9,-29,12,-13,4,8,0,4,7,-15,4,-26,0,-29,-4,-26,-7,-14,0,4],gold);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      cut(g,[0,3,78,28,138,90,141,141,123,156,128,87,69,36,0,12],dark);
      const leaves=[[0,8,-12,63,13],[15,17,-34,50,11],[48,32,-12,56,13],[76,46,-38,50,11],
        [91,60,-11,62,15],[108,79,-41,50,11],[116,90,-8,52,12],[123,108,21,52,14],
        [123,125,49,56,11],[120,143,81,53,12],[87,78,-74,51,11],[72,76,-100,48,12],
        [70,77,-19,47,12],[44,58,-119,52,12],[96,74,11,55,15],[100,116,-18,58,11]];
      leaves.forEach(([x,y,a,l,w],i)=>leaf(g,x,y,a+(side<0?-4:0),l,w,i%3));
      g.restore();
    }
    flake(g,-98,39,17,white);flake(g,101,54,13,cream);
    flake(g,149,103,9,white);flake(g,-155,111,10,cream);
    // 先放背板，再压一张深红内衬。
    cut(g,[-112,113,0,39,112,113,112,248,-112,248],fold,5);
    cut(g,[-112,113,0,39,112,113,0,186],salmon);
    cut(g,[-103,115,0,49,103,115,0,183],shade);
    cut(g,[-100,116,0,58,100,116,0,182],'#D83942');
    flake(g,0,99,20,cream);
    for(const x of [-35,35])cut(g,[x-4,111,x,105,x+4,111,x,117],gold);
  }
  function arrange({sheet,fruit}){
    sheet(background);
    for(const [x,y] of bunches)fruit(x,y,0,[[-9,-3],[7,-6,.9],[2,10,.98]],8.9);
  }
  function berry(g,{i}){
    const base=i%3===2?'#FBBF4A':'#FDF6D9';
    cut(g,[-1,-.26,-.44,-.97,.5,-.9,1,-.2,.72,.72,-.16,1,-.92,.51],i%3===2?'#D76935':'#A8D6CF');
    cut(g,[-1,-.26,-.44,-.97,.5,-.9,1,-.2,.18,.38,-.92,.51],base);
    cut(g,[-1,-.26,-.44,-.97,.12,-.3,-.24,.21],white);
  }
  // 两半各有一条折痕。相遇时两条直边正好合起来。
  function heart(g,x,y,scale,gap,colors){
    place(g,x,y,0,()=>{
      for(const dir of [-1,1]){
        g.save();g.scale(dir*scale,scale);g.translate(gap,0);
        cut(g,[0,22,0,-9,10,-18,21,-16,26,-5,22,3],colors[0]);
        cut(g,[0,22,0,-9,12,-3,22,3],dir===1?colors[1]:colors[2]);
        g.restore();
      }
    });
  }
  function note(g,lift,meet){
    g.save();g.beginPath();g.rect(-105,0,210,237);g.clip();
    place(g,0,143-115*lift,-4*lift,()=>{
      cut(g,[-88,0,88,0,88,120,-88,120],cream,4);
      cut(g,[-81,7,81,7,81,115,-81,115],white);
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        cut(g,[81,7,81,30,58,7],gold);
        cut(g,[81,7,81,20,68,7],salmon);
        flake(g,58,40,9,'#9CCFC3');
        g.restore();
      }
      heart(g,0,40,1.21,14*(1-meet),[face,fold,salmon]);
      for(const [y,w] of [[76,52],[86,42],[96,48]]){
        cut(g,[-w,y,w,y-1,w,y+2,-w,y+3],'#559794');
      }
    });
    g.restore();
  }
  function pocket(g){
    cut(g,[-112,113,0,184,112,113,112,248,-112,248],shade,3);
    cut(g,[-112,113,0,184,-112,246],face);
    cut(g,[112,113,0,184,112,246],'#D33248');
    cut(g,[-112,248,-112,241,0,166,112,241,112,248],fold);
    cut(g,[-112,248,0,173,112,248],face);
    cut(g,[-112,248,0,173,-31,223],salmon);
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      cut(g,[0,181,112,110,112,117,0,188],cream);
      for(let j=0;j<7;j++){
        const x=13+j*14;const y=181-.632*x;
        cut(g,[x,y,x+6,y-4,x+6,y+3,x,y+7],gold);
      }
      flake(g,83,196,16,cream);flake(g,53,207,7,cream);
      g.restore();
    }
    // 八角封签也从纸上剪下来。
    cut(g,[-24,171,-11,158,11,158,24,171,24,193,11,206,-11,206,-24,193],gold,4);
    cut(g,[-20,173,-9,162,9,162,20,173,20,191,9,202,-9,202,-20,191],cream);
    heart(g,0,182,.54,0,[fold,face,salmon]);
    cut(g,[-112,240,112,240,112,248,-112,248],cream);
    for(let j=-111;j<105;j+=16)cut(g,[j,248,j+6,240,j+14,240,j+8,248],(j+111)%32===0?dark:fold);
  }
  function scene(g,{t}){
    const e=(a,b)=>Number.isFinite(t)?M.ease(t,a,b):0;
    const lift=e(.06,.93)*(1-e(2.14,3.03));
    const meet=e(.72,1.23)*(1-e(2.82,3.03));
    note(g,lift,meet);
    pocket(g);
    if(t>1.2&&t<2.62){
      const u=e(1.2,2.62);
      for(let i=0;i<8;i++){
        const x=(i%2?1:-1)*(44+i*11+21*u);
        flake(g,x,25+(i*19)%47+u*110,(5+i%4)*Math.sin(Math.PI*u),white);
      }
    }
  }
  window.myDesign={form:{name:'letter',seed:83,arrange},shadow:false,colors:{grain:0,twig:dark},
    fruit:berry,fruitId:'letter-fold-1',accent:scene,kissAt:1.23,stillAt:1.66,duration:3.15};
})(window.Mistletoe);
