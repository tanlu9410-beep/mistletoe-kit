Mistletoe.createPrint=function(S,$,signal){
const W=450,H=664,R=3, PI=Math.PI,τ=PI*2;
const ink=S.ink,red=S.red,ivory=S.paper,sky=S.sky,gold=S.gold,mint=S.mint,blue=S.blue,dark='#13464c';

function canvas(el=document.createElement('canvas')){el.width=W*R;el.height=H*R;const c=el.getContext('2d');c.scale(R,R);return c}
const front=canvas($('front')),verso=canvas($('verso')),base=canvas(),topcoat=canvas(),grain=canvas();
let g,seed=1214;
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const days=S.days??(1+Math.round((Date.parse(S.end)-Date.parse(S.start))/86400000));
const date=s=>s.replaceAll('-',' . ');
const [yy,mm,dd]=S.end.split('-'),month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[+mm-1];
const textFont='Song, "Songti SC", "Noto Serif CJK SC", serif';
function write(t,x,y,size,col=ink,f=textFont,align='center',spacing=0,limit=400){
  g.save();g.fillStyle=col;g.textBaseline='middle';g.textAlign=align;g.font=size+'px '+f.replace(/^(Song|Head|Hand|Display)/,'MTC$1').replace(',Song',',MTCSong');
  if('letterSpacing' in g)g.letterSpacing=spacing+'px';
  g.fillText(t,x+spacing*(align==='center'?.5:0),y,limit);g.restore()
}
function at(x,y,a,f,s=1,h=s){g.save();g.translate(x,y);g.rotate(a);g.scale(s,h);f();g.restore()}
function path(t,c,stroke,w=.8){let p=typeof t==='string'?new Path2D(t):t;if(c){g.fillStyle=c;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
const line=(a,b,c,d,k,w)=>path('M'+a+' '+b+'L'+c+' '+d,null,k,w);
function dot(x,y,r,c,d=r,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,d,a,0,τ);g.fill()}
function ring(x,y,r,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,τ);g.stroke()}
function sparkle(x,y,r,col){at(x,y,0,()=>path('M0 -1 Q.065 -.14 .75 0 Q.08 .08 0 1 Q-.065 .08 -.75 0 Q-.08 -.14 0 -1',col),r)}
function snow(x,y,r,col,angle=0){
 at(x,y,angle,()=>{for(let n=0;n<6;n++){
  g.rotate(τ/6);path('M0 0V-9 M-3 -7L0 -4L3 -7 M-2 -9L0 -7L2 -9',null,col,1);dot(0,-10,.87,col)
 }},r/10)
}
function berry(x,y,r,c=red){
 dot(x+.7,y+.7,r,'#aa492b46');dot(x,y,r,c);dot(x-.36*r,y-.42*r,r*.23,ivory)
}
function leaf(x,y,a,l,c){
 at(x,y,a,()=>{
  path('M0 0 C2 -1 7.3 -3.8 9.5 -2 Q11.8 .5 9 1.3 Q4 2 0 0',c);
  path('M0 0Q5 -.7 9 -.8 Q6 .1 0 0',ivory+'94');
 },l/10)
}
function twig(x,y,a,k=1,c=ink){
 at(x,y,a,()=>{
  path('M0 0 Q12 -3 22 -12M9 -3Q19 -2 26 4M17 -8L31 -5',null,c,1.15);
  for(const [u,v,t,l] of [[9,-3,-1.35,13],[15,-7,-1,13],[20,-11,-.74,16],[20,-11,-.24,14],[24,3,-.04,15],[21,1,.54,13],[12,-3,.95,11]])leaf(u,v,t,l,c);
  berry(29,-5,3);berry(33,-7,2.7);berry(31.8,-2.6,2.45)
 },k)
}
const outline=new Path2D();
function edge(){
 outline.moveTo(2,2);
 for(const [x,y,dx,dy,n] of [[2,2,446,0,35],[448,2,0,660,52],[448,662,-446,0,35],[2,662,0,-660,52]]){
  const a=Math.atan2(dy,dx);
  for(let i=0;i<n;i++)outline.arc(x+dx*(i+.5)/n,y+dy*(i+.5)/n,2.4,a+PI,a,true);
  outline.lineTo(x+dx,y+dy)
 }
 outline.closePath()
}
function border(){
 path(outline,ivory);
 for(const [u,w] of [[14,1.25],[17,.5]]){
  const p=new Path2D();p.roundRect(u,u,W-2*u,H-2*u,2);path(p,null,ink,w)
 }
 for(let i=0;i<4;i++){
  const tx=i%2?W:0,ty=i>1?H:0;
  at(tx,ty,0,()=>{
   path('M14 54V14H54Q29 19 29 29Q16 32 14 54',ink);
   path('M19 32V19H32',null,ivory,.65);sparkle(23,23,3.6,ivory);
  },i%2?-1:1,i>1?-1:1)
 }
}
function texture(){
 let c=grain,im=c.createImageData(W*R,H*R),d=im.data;
 for(let j=0;j<d.length;j+=4){
  const v=rand(),a=v<.54?11:255;
  d[j]=a;d[j+1]=a;d[j+2]=a;d[j+3]=(rand()**2)*29
 }
 c.putImageData(im,0,0);g=c;
 for(let i=0;i<6300;i++){
  const x=rand()*W,y=rand()*H,a=rand()*PI,r=rand()**3*3+.2;
  line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),rand()<.5?'#3a222213':'#fffdfa44',.12+rand()*.4)
 }
}
function backcloth(){
 const cloth=$('cloth'), w=cloth.width=Math.min(2048,innerWidth*1.4),h=cloth.height=Math.min(2048,innerHeight*1.4);
 const a=cloth.getContext('2d');
 const gd=a.createRadialGradient(w*.53,h*.39,0,w*.5,h*.43,Math.hypot(w,h)*.62);
 gd.addColorStop(0,S.cloth[0]);gd.addColorStop(1,S.cloth[1]);a.fillStyle=gd;a.fillRect(0,0,w,h);
 const tex=document.createElement('canvas');tex.width=tex.height=320;const b=tex.getContext('2d');
 for(let i=0;i<320;i++){b.fillStyle=i%3===0?'#d9efc513':'#00151312';b.fillRect(i,0,.8,320);b.fillRect(0,i,320,.6)}
 for(let i=0;i<24000;i++){b.fillStyle=rand()>.5?'#e7fece0d':'#081b2d1c';b.fillRect(rand()*320,rand()*320,1,1)}
 a.fillStyle=a.createPattern(tex,'repeat');a.fillRect(0,0,w,h)
}
function pine(x,y,h,c){
 at(x,y,0,()=>{
  path('M0 0L-.8 -38 H.8L1 0',c);
  for(let j=0;j<12;j++){
   const y=-37+j*2.7,wide=1.1+j*.86;
   for(let s of [-1,1]){
    const w=s*wide*(rand()*.34+.85);
    const v=3+rand()*3;
    path('M0 '+(y-4)+' Q'+w*.6+' '+(y+2)+' '+w+' '+(y+v)+' L'+w*.5+' '+(y+v-1)+' L'+w*.62+' '+(y+v+.5)+'L0 '+(y+2),c)
   }
  }
 },h/40)
}
function landscape(){
 const frame=new Path2D('M31 450V164Q31 150 45 150C105 150 123 107 225 107S345 150 405 150Q419 150 419 164V450Z');
 g.save();g.clip(frame);
 const wash=g.createLinearGradient(0,109,40,455);wash.addColorStop(0,sky);wash.addColorStop(.68,'#c4e2d6');wash.addColorStop(1,'#f0eacc');
 g.fillStyle=wash;g.fillRect(25,100,400,360);
 for(let i=0;i<230;i++){const x=rand()*400+25,y=rand()*330+117;dot(x,y,.38+rand()*1.4,'#ffffeeb8')}
 for(const [x,y,r] of [[49,236,10],[376,227,7],[118,167,8],[360,342,10],[89,318,7],[188,131,6],[279,131,4],[399,284,5],[108,371,5],[150,349,4]])sparkle(x,y,r,ivory);
 for(const [x,y,r] of [[73,192,14],[62,285,8],[389,181,11],[372,301,14],[133,341,6],[300,362,6]])snow(x,y,r,'#fffae4',rand()*.6)
 for(let layer=0;layer<3;layer++){
   const colors=['#99c1b7','#699d97','#327d79'],k=colors[layer];
   for(let i=0;i<36;i++){
    const x=21+rand()*409,n=Math.abs(x-225)/200;
    const y=437+layer*14-51*n**1.4+rand()*8;
    pine(x,y,15+rand()*(8+n*51),k)
   }
   path('M20 '+(380+layer*16)+'Q225 '+(485+layer*16)+' 430 '+(380+layer*16)+'V470H20Z',k)
 }
 path('M12 420Q88 396 218 431T435 404V466H12Z','#e8efdb');
 path('M6 427Q98 465 220 431T450 450V460H6Z',ivory);
 for(let i=0;i<90;i++){const x=rand()*400+25,y=rand()*90+341;dot(x,y,.36+rand()*1.15,'#fffff1c9')}
 g.restore();
 path(frame,null,ink,1.1);
 for(let s of [-1,1])at(225,0,0,()=>{
   path('M196 187V159Q196 143 180 143Q159 143 134 131',null,ink,.7);
   twig(128,122,-.14,1.13);
 },s,1);
 if((!S.design.form||S.design.form==='sprig'||S.scale)&&!S.frame){line(225,108,225,162,'#856037',1.05);line(226,108,226,162,'#fffadc',1)}
}
function postmark(x,y,k,angle){
 at(x,y,angle,()=>{
   const c=S.cancellation;g.globalAlpha=.89;
   if(S.sealPaper)dot(0,0,39,S.sealPaper);
   ring(0,0,38,c,1.4);ring(0,0,35.4,c,.7);
   for(let i=0;i<50;i++){const a=i*τ/50;dot(Math.cos(a)*32,Math.sin(a)*32,.65,c)}
   line(-29,-8,29,-8,c,.89);line(-29,8,29,8,c,.89);
   write(dd+' '+month,0,0,14,c,'Display','center',1.3);
   write(yy,0,18,11.5,c,'Display','center',1.7);
   snow(0,-19,7,c);sparkle(-12,-19,3,c);sparkle(12,-19,3,c)
 },k)
}
function decorate(){
 g=base; border();
 if(S.landscape)S.landscape({...P,g});else landscape();
 write(S.caption,225,36,11.5,ink,'Display','center',3.25);
 write(S.title,225,73,38,ink,'Head,'+textFont,'center',6,199);
 for(const s of [-1,1])at(225,0,0,()=>{
  line(105,71,164,71,red,.8);sparkle(115,71,4,red);sparkle(167,71,6,red);dot(154,71,1.4,red);
  path('M137 71 Q144 60 152 65 Q147 70 137 71 M137 71 Q144 82 152 77 Q147 72 137 71',red)
 },s,1);
 g=topcoat;
 at(93,464,-.09,()=>write(S.latin,0,0,24,ink,'Hand','center',.25,115));
 postmark(366,446,1.06,-.19);
 for(let j=0;j<S.front.length;j++)write(S.front[j],225,(S.front.length===1?530:512)+35*j,21,ink,textFont,'center',1.6,362);
 line(48,590,192,590,gold,.65);line(258,590,402,590,gold,.65);
 for(const x of [49,190,260,401])dot(x,590,1.4,gold);
 at(225,590,0,()=>{for(let s of [-1,1])at(0,0,0,()=>{leaf(1,1,-.47,19,ink);leaf(0,1,.4,14,ink)},s,1);berry(0,0,4.1)});
 write(date(S.start)+'    —    '+date(S.end),225,616,16,ink,'Display','center',1.05,360)
}
const P={S,at,write,dot,line,snow,ring,postmark,path,berry,leaf,twig,sparkle,outline,base,topcoat,front,verso,grain,canvas,
 ink,red,ivory,sky,gold,mint,blue,dark,days,textFont,ctx:c=>g=c,rand,backcloth};
edge();texture();backcloth();addEventListener('resize',backcloth,{signal});
P.decorate=decorate;return P;
};
