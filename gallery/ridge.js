// 示范参考 · 半山灯。两束光从山路两头出发。房子与故事仅属于本例。
// 这份示范里的日常 · 回家那段坡很长，坡上和坡下的两扇窗正好看得见彼此，一根斜枝就连起了两家的灯。
// 屋顶和窗色在下面两行；点亮顺序、路和屋子各自分开写。
((M)=>{
  const high=['#9c2947','#ec5141','#ff9b54'], low=['#254174','#4679ab','#7ed5d5'];
  const light='#ffb343', ivory='#fff9df', ink='#19213c';
  const base=M.gather({shape:'spray',style:'pixel',pair:false,tie:'cord',
    berry:'pearl',flowers:[],seed:372,repeat:false,colors:{ink,deep:'#15354b',green:'#20605e',jade:'#43a17e',lime:'#b6d998'}});
  const L=base.layout;
  // 两栋小屋的落脚点。花枝朝外长，山路沿枝干折下来。
  const A=[-19,19],B=[19,51];
  const route=[[-14,17],[-8,17],[-4,20],[5,21],[7,24],[-5,30],[-5,32],[7,37],[7,40],[3,43],[5,47],[13,49]];
  const limbs=[[0,0],[-8,4],[-17,10],[-27,18],A,[-5,18],[7,23],[-5,31],[7,39],[4,45],[14,51],B,[29,49]];
  L.branches=limbs.slice(1).map((p,i)=>[...limbs[i],...p]);
  L.berries=[[-30,18],[-3,8],[16,22],[-14,32],[5,54],[30,51]];
  L.leaves=[];
  // 每行是发芽点和数个叶尖，最后一位控制叶子的明暗。
  for(const [x,y,...tips] of [
    [0,0,[-15,-4,1],[-11,3,2],[14,-4,0],[13,5,2]],
    [-7,4,[-19,0,0],[-12,14,1],[-4,16,0]],
    [-22,14,[-30,1,1],[-36,7,2],[-38,15,0]],
    [-23,19,[-38,24,2],[-29,32,0],[-21,29,1],[-15,25,2]],
    [-5,18,[4,11,1],[-1,27,0],[-13,13,1]],
    [2,27,[-10,24,2],[3,17,0],[11,30,1]],
    [1,35,[-2,46,0],[10,33,2],[7,44,1]],
    [6,22,[2,8,1],[13,8,2],[20,13,0],[24,19,1],[21,29,2],[12,34,0]],
    [-5,31,[-17,23,0],[-20,29,1],[-24,39,2],[-12,45,0],[-5,42,2]],
    [7,40,[11,28,1],[18,32,2],[21,39,0]],
    [6,47,[-6,47,1],[-7,56,2],[1,62,0],[13,58,1]],
    [24,48,[29,33,0],[37,38,1],[38,46,2],[34,58,1]],
    [19,51,[27,63,0],[15,65,1],[9,60,2]]
  ])for(const [X,Y,s] of tips)L.leaves.push([x,y,Math.atan2(Y-y,X-x),Math.hypot(X-x,Y-y),3.65,s]);
  const road=[];
  for(let i=1;i<route.length;i++){
    const [x,y]=route[i-1],[X,Y]=route[i],n=Math.max(Math.abs(X-x),Math.abs(Y-y));
    for(let j=0;j<n;j++)road.push([Math.round(x+(X-x)*j/n),Math.round(y+(Y-y)*j/n)]);
  }
  const mid=road.findIndex(([x,y])=>x===-5&&y===31);
  // 屋顶、墙和窗共用这一张小图。L 是亮窗，深蓝 K 是外轮廓。
  const cabin=[
    '.........KKK...KKK...',
    '........KWWWK..KRK...',
    '.......KWWWSWKKKRK...',
    '......KWWRRWSWKKRK...',
    '.....KWWRrrRWSWKKK...',
    '....KWWRrrhrRWSWK....',
    '...KWWRrhrhrhRWSWK...',
    '..KWWRrrrKKKrrRWSWK..',
    '.KWWRrrrhKLKrrrRWSWK.',
    'KWWRrrrrrKKKrrrrRWSWK',
    'KSKKKKKKKKKKKKKKKKSSK',
    '.KKCcccccCCCCCCCCKKK.',
    '...KCKKKKCCKKKKCcK...',
    '...KCKLLKCCKLLKCcK...',
    '...KCKLLKCCKLLKCcK...',
    '...KcKKKKccKKKKccK...',
    '...KCCCCCCCCCCCCcK...',
    '..KWWWSWWWWWWSWWWWK..',
    '...KKKSSSSKSSSSKKK...'];
  const star=['...g...','...y...','..gyg..','gyyWyyg','..gyg..','...y...','...g...'];
  window.myDesign=M.perform(base,{kissAt:1.65,stillAt:1.88,duration:5.2,after(g,{t,rest}){
    const rect=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const pal={K:ink,W:ivory,S:'#aed8e7',C:'#d79664',c:'#8a4d44',g:'#bb5e2c',y:'#ffd76a'};
    function stamp(rows,x,y,p){
      rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(p[row[i]])rect(x+i,y+j,p[row[i]])})
    }
    function glow(x,y,a){
      if(a<=0)return;
      g.save();g.globalAlpha=a;
      const h=g.createRadialGradient(x+.5,y+.5,0,x+.5,y+.5,6.6);
      h.addColorStop(0,'#fffadc');h.addColorStop(.3,'#ffbe4b99');h.addColorStop(1,'#ff881000');
      rect(x-7,y-7,h,15,15);g.restore()
    }
    for(const [x,y] of road)rect(x-1,y-1,ink,3,3);
    for(const [x,y] of road)rect(x,y-1,'#415565');
    for(const [x,y] of [[-29,4],[-8,11],[18,5],[24,25],[-22,45],[-12,51],[33,30]]){
      rect(x-1,y,ivory,3);rect(x,y-1,ivory,1,3);rect(x,y,'#ffc457')
    }
    const step=M.ease(t,.55,1.65),fade=1-M.ease(t,2.8,4.6);
    const left=Math.round(mid*step),right=Math.round(road.length-1-(road.length-1-mid)*step);
    road.forEach(([x,y],i)=>{
      rect(x,y,i%5===0?'#ffd188':'#9195a7');
      if(i<=left||i>=right){g.globalAlpha=fade;rect(x,y,i%3===0?'#fffbd1':'#ffbb48');g.globalAlpha=1}
    });
    function house([x,y],[R,r,h],a){
      stamp(cabin,x-10,y-18,{...pal,R,r,h,L:a>.3?light:'#35536e'});
      if(a>.05)for(const u of [-4,3]){glow(x+u,y-5,a*.85);rect(x+u,y-5,ivory)}
    }
    const flick=t<.16?0:t<.29?.86:t<.43?.05:1;
    house(A,high,flick*(1-M.ease(t,4.15,5.15)));house(B,low,1);
    if(rest)return;
    if(step<1&&t>.43)for(const j of [left,right]){const [x,y]=road[j];glow(x,y,1);rect(x,y,ivory)}
    if(t>=1.65&&t<3.7){
      const a=1-M.ease(t,2.7,3.7),[x,y]=road[mid];
      g.globalAlpha=a;glow(x,y,a);stamp(star,x-3,y-3,{...pal,g:'#ffb835',y:'#fff2a3'});g.globalAlpha=1;
      for(let i=0;i<7;i++){
        const r=4+6*M.ease(t,1.65,2.76),u=i*6.283/7;
        g.globalAlpha=a*(1-M.ease(t,2,2.85));rect(x+Math.round(r*Math.cos(u)),y+Math.round(r*Math.sin(u)),ivory)
      }
    }
  }});
})(window.Mistletoe);
