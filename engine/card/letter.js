Mistletoe.drawLetter=function(Print,pics,mini){
const {at,write,dot,line,snow,ring,postmark,path,berry,leaf,twig,sparkle,outline,verso:g,grain,ink,red,ivory,sky,gold,mint,blue,dark,days,textFont,ctx,rand}=Print;
const S=Print.S,τ=Math.PI*2;
function drawPressed(g){
function path(d,c,l,w=1){const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}}
function dot(x,y,r,c,h=r,a=0){g.beginPath();g.ellipse(x,y,r,h,a,0,Math.PI*2);g.fillStyle=c;g.fill()}
const at=(x,y,a,k,f)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);f();g.restore()};
const gold='#b38848',pine='#165653',berry='#b02e29',cream='#ffebbc';
function leaf(x,y,a,w,c){
 at(x,y,a,w,()=>{
  path('M0 0 C6 -5 17 -11 29 -9 C38 -7 36 2 28 4 Q18 8 0 0',c,'#154841',.52);
  path('M3 0Q19 -2 32 -4Q19 1 3 0','#fce5a269');
  path('M5 1L24 -2',null,'#173d4077',.7)
 })
}
function fruit(x,y,r,c){
 dot(x+1.4,y+1.2,r,'#55200e55');dot(x,y,r,c);dot(x-1.5,y-1.7,r*.32,'#fff8e6')
}
function branch(){
 path('M0 0 Q33 -6 60 -30T108 -43 M16 -5 Q45 -8 78 8 M43 -16Q50 -34 58 -58 M65 -33L91 -14',null,'#785a28',2.1);
 const col=['#327866','#1b5650','#688955','#3e8167'];
 for(const [j,x] of [[0,[51,-43,-1.7,.83]],[2,[56,-54,-.98,.95]],[1,[42,-16,-1.6,.85]],[2,[33,-12,-2.04,.7]],[0,[82,-38,-1.09,.89]],[1,[88,-40,-.62,1.03]],[3,[101,-43,.11,.89]],[0,[87,-19,-.37,.8]],[2,[87,-18,.13,.88]],[0,[62,0,-.13,.88]],[1,[73,6,.35,.86]],[3,[57,0,.75,.88]],[1,[32,-4,1,.84]],[0,[19,-4,1.57,.79]]])leaf(...x,col[j]);
 for(const [x,y,c] of [[73,-31,berry],[67,-27,'#d33e2e'],[73,-21,'#ec5c33'],[39,-9,'#fff6df'],[47,-12,'#eee0b8'],[53,-35,berry],[47,-39,'#bd392e'],[84,6,'#f3e3bb']])fruit(x,y,5.2,c)
}
g.save();g.shadowColor='#562d111f';g.shadowOffsetY=3;g.shadowBlur=5;
at(52,376,.17,.61,branch);g.restore()
}

function stamp(pics){
 at(356,96,.072,()=>{
  const a=new Path2D();a.rect(-45,-55,90,110);path(a,S.edge,ink,.6);
  for(let i=-5;i<=5;i++)for(const s of [-1,1])dot(45*s,i*10,2.55,ivory);
  for(let i=-4;i<=4;i++)for(const s of [-1,1])dot(i*10,55*s,2.55,ivory);
  g.fillStyle=blue;g.fillRect(-40,-50,80,100);g.fillStyle=sky;g.fillRect(-37,-47,74,76);
  for(let i=0;i<35;i++)dot(rand()*72-36,rand()*72-45,rand()*.91+.18,ivory);
  if(typeof S.stamp==='function'){
    g.save();g.beginPath();g.rect(-37,-47,74,76);g.clip();
    S.stamp({...Print,g},mini);g.restore();
  }else if(S.stamp==='mini'||(S.stamp==='auto'&&!pics.length)){
    mini(g);sparkle(26,-31,4,ivory);
  }else if(pics.length&&S.stamp!=='snow'){
   snow(-21,-30,8,ivory);sparkle(21,-15,4,ivory);
   for(let i=0;i<2;i++)at(i?16:-16,5,0,()=>g.drawImage(pics[i],-20,-18.33,40,26.67),i?-1:1,1);
   path('M0 -9 C-15 -17 -5 -25 0 -18 C4 -25 15 -17 0 -9',red);
   for(const s of [-1,1])at(0,0,0,()=>{leaf(35,12,2.96,34,ink);leaf(35,12,2.6,23,blue)},s,1)
  }else{snow(0,-10,24,ink);twig(-14,16,-.1,.85)}
  write('Nº '+S.edition,0,39,12,ivory,'Display','center',1.8,64);
 });
 g.save();g.globalAlpha=.63;
 for(let j=0;j<4;j++)at(233,102+j*5,-.16,()=>path('M0 0Q12 -5 24 0 T48 0 T72 0 T96 0',null,ink,.95))
 g.restore()
}
function garland(n,y,col,shade){
 if(n>46){
  for(const s of [-1,1])at(225,y,0,()=>{
   line(35,0,159,0,shade,.7);
   for(let i=0;i<5;i++){leaf(41+i*24,0,-.48,17,shade);leaf(53+i*24,0,.38,14,shade)}
   dot(161,0,1.4,col)
  },s,1);
  write('× '+n,225,y,16,col,'Display','center',.4,62);return
 }
 const count=n,dx=Math.min(11,329/Math.max(1,count-1)),start=225-dx*(count-1)/2;
 if(count===0){line(168,y,282,y,shade,.55);return}
 if(count<7){
   line(138,y,199-count*5,y,shade,.6);line(251+count*5,y,312,y,shade,.6);
   for(const s of [-1,1]){leaf(225+81*s,y,s>0?-.43:3.58,12,shade);leaf(225+75*s,y,s>0?.51:2.63,11,shade)}
 }
 if(S.strand){S.strand({...Print,g},{count,y,col,shade,start,dx});return}
 const rise=i=>y+3.5*Math.sin(i*.53);
 for(let i=0;i<count;i++){
  const x=start+i*dx,Y=rise(i),s=i%2?1:-1;
  if(i)line(x-dx,rise(i-1),x,Y,ink,.7);
  if(i%3===0)leaf(x,Y,s*1.08,10.8,shade);
  const r=3.65+rand()*.8;
  line(x,Y,x+2,Y-s*4,ink,.7);
  berry(x+2,Y-s*4,r,col)
 }
}
function reverse(pics){
 ctx(g);path(outline,ivory);
 g.save();g.clip(outline);
 g.strokeStyle=ink;g.lineWidth=1.15;g.strokeRect(14,14,422,636);
 g.lineWidth=.5;g.strokeRect(17,17,416,630);
 write(S.mail,43,60,19,ink,'Display','left',3);line(43,80,184,80,red,.65);
 stamp(pics);
 write('给'+S.to,43,119,24,ink,'Head,'+textFont,'left',2,178);
 S.note.forEach((t,i)=>{
  const y=175+35*i;
  line(43,y+16,407,y+16,S.lines,.45);
  write(t,46,y,18.5,ink,textFont,'left',1.2,355)
 });
 if(S.signature)S.signature({...Print,g});else drawPressed(g);
 write('—— '+S.from,397,372,19,ink,textFont,'right',1.7,269);
 line(36,409,414,409,ink,1);line(36,413,414,413,ink,.5);
 write(S.duration+' '+days+' 天',225,444,19.5,ink,'Head,'+textFont,'center',1.1,228);
 for(const s of [-1,1]){snow(225+126*s,443,7,red);sparkle(225+145*s,443,3.5,red)}
 const rows=[[S.to,S.mine,red,blue],[S.from,S.theirs,blue,mint]];
 for(let i=0;i<2;i++){
  const [name,n,col,shade]=rows[i],y=478+i*67;
  write(name+'摇落',46,y,16.5,ink,textFont,'left',1,187);
  write(n+' 颗',404,y,17.5,col,'Head,'+textFont,'right',1,115);
  garland(n,y+30,col,shade)
 }
 line(45,597,405,597,gold,.65);
 write('共落下 '+(S.mine+S.theirs)+' 颗果子',225,620,15.3,ink,textFont,'center',.9,356);
 g.drawImage(grain.canvas,0,0,450,664);g.restore()
}
reverse(pics);
};
