((M)=>{
'use strict';
M.cardThemes={winter:{
 ink:'#124e52',red:'#c54438',paper:'#fcf2da',sky:'#a6d3ce',gold:'#b67c37',mint:'#81aca0',blue:'#226e71',
 cloth:['#286864','#09343c'],caption:'WINTER  HERBARIUM',mail:'POST   CARD',stamp:'auto',
 label:'冬日标本',lines:'#95ada1',edge:'#e4ebd8',cancellation:'#b4372c'
}};
const defaults={title:'槲寄生下',to:'你',from:'我',latin:'Viscum album',edition:'01',duration:'槲寄生挂了',
 front:['明年，还挂在这里吧。'], note:[],theme:'winter'};
const shell=`<style>

*{box-sizing:border-box}
dialog{padding:0;border:0;width:100%;max-width:none;max-height:none;height:100dvh;overflow:auto;isolation:isolate;margin:0;color:#fff6df;font-family:MTCSong,serif;background:#113f43;min-height:100vh;min-height:100svh}
main{display:flex;flex-direction:column;align-items:center;justify-content:center;padding: max(44px,env(safe-area-inset-top)) 12px max(10px,env(safe-area-inset-bottom));min-height:100vh;min-height:100svh}
#cloth{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
#desk{z-index:1;width:min(100%,488px,max(247px,calc((100svh - 145px)*.67771)));perspective:1600px;position:relative}
#desk:before{display:none;content:"";position:absolute;inset:4px;box-shadow:2px 5px 6px #05282d85,0 12px 31px #001a234d;pointer-events:none}
button{color:inherit;cursor:pointer;background:none;border:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;font-family:inherit}
#card{display:block;position:relative;width:100%;aspect-ratio:450/664;padding:0;transform-style:preserve-3d;touch-action:none;transition:transform .51s ease-in-out}
#card.back{transform:rotateY(-180deg)}
#card canvas{box-shadow:1px 6px 16px #061a274a;display:block;width:100%;height:100%;position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
#verso{transform:rotateY(180deg)}
#actions{display:flex;justify-content:space-around;width:min(100%,406px);align-items:center;margin-top:13px}
#actions button{display:flex;align-items:center;justify-content:center;gap:7px;font-weight:normal;font-size:15px;min-height:43px;letter-spacing:.05em;white-space:nowrap;padding:4px 6px}
#actions i{height:15px;width:1px;background:#fbe6bb55}
svg{width:19px;height:19px;fill:none;stroke:#ffda9a;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
#actions button:active{transform:translateY(2px)}
button:focus-visible{outline:2px dashed #ffe2a3;outline-offset:3px}
#hint{font:12px/1.5 Arial,sans-serif;letter-spacing:.09em;color:#b8d5ce;min-height:20px;text-align:center;margin:3px 0}
#spare{position:fixed;left:-4000px;top:0;pointer-events:none}
@media(prefers-reduced-motion:reduce){#card{transition:none}}
#close{position:absolute;top:max(3px,env(safe-area-inset-top));left:calc(50% - min(50%,244px) + 5px);padding:7px 11px;z-index:2;min-height:40px;font-size:14px}
#close span{font-size:20px;vertical-align:-1px}
dialog::backdrop{background:#042326a6;backdrop-filter:blur(4px)}
@media(max-width:353px){#actions button{font-size:13px;gap:4px;padding-inline:3px}#hint{font-size:11px}}
#preview{position:fixed;inset:0;background:#0b2628f5;z-index:9;place-items:center;align-content:center;gap:16px}
#preview:not([hidden]){display:grid}#preview img{max-width:90vw;max-height:75dvh;-webkit-touch-callout:default;user-select:auto}#preview a{color:inherit}#preview button{padding:12px 20px}
</style><dialog id="sheet"><button id="close"><span>‹</span> 返回</button>
<canvas id="cloth" aria-hidden="true"></canvas>
<main>
<div id="desk"><button id="card" aria-label="重播挂件动作"><canvas id="front"></canvas><canvas id="verso"></canvas></button></div>
<nav id="actions" aria-label="纪念卡操作">
<button id="replay"><svg viewBox="0 0 24 24"><path d="M12 21C10 19 2 14 2 8a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2c0 6-8 11-10 13Z"/></svg>再看一次</button>
<i></i>
<button id="flip"><svg viewBox="0 0 24 24"><path d="M2 8q2-5 9-5h7l-3-2m3 2-3 3M22 16q-2 5-9 5H6l3 2m-3-2 3-3"/><rect x="5" y="8" width="14" height="8" rx="1"/></svg><span id="which">翻到背面</span></button>
<i></i>
<button id="save"><svg viewBox="0 0 24 24"><path d="M12 2v13m-5-5 5 5 5-5M3 15v5q0 1 1 1h16q1 0 1-1v-5"/></svg>保存这面</button>
</nav>
<div role="status" id="hint">正在印制…</div></main><div id="spare"></div>
<div hidden id="preview"><img alt="明信片原图" id="photo"><span>长按图片保存，或下载原图</span><div><button id="done">返回</button><a id="download">下载原图</a></div></div></dialog>`;
function postalArt(source,S,$){
let seed=904;const R=()=> (seed=seed*16807%2147483647)/2147483647;

let g;
const init=(id,w=465,h=300,k=2)=>{let cv=$(id);cv.width=w*k;cv.height=h*k;g=cv.getContext('2d');g.scale(k,k);g.lineCap=g.lineJoin='round';return g};
function path(d,c,l,w=1){const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}}
function dot(x,y,r,c,h=r,a=0){g.beginPath();g.ellipse(x,y,r,h,a,0,Math.PI*2);g.fillStyle=c;g.fill()}
const at=(x,y,a,k,f)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);f();g.restore()};
const grad=(a,b,c,d,colors)=>{let gr=g.createLinearGradient(a,b,c,d);colors.forEach((col,i)=>gr.addColorStop(i/(colors.length-1),col));return gr};
function grain(amount){let {width:w,height:h}=g.canvas,im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){let z=amount*(R()+R()-1);for(let k=0;k<3;k++)d[i+k]+=z}g.putImageData(im,0,0)}
// 直接用挂件透明画布上的内容做封贴。按实际轮廓等比缩放。
const stock=S.envelope||S.paper;
const flap='M0 0H465L246 162Q232.5 172 219 162Z', pocket='M0 0L219 148Q232 157 246 148L465 0V300H0Z';
const fold='M0 300L211 126Q232.5 105 254 126L465 300Z';
const shade='#35170635',rim='#fff8d781';
init('base');g.fillStyle=stock;g.fillRect(0,0,465,300);g.fillStyle='#33190537';g.fillRect(0,0,465,300);grain(19);
init('bottom');g.save();g.clip(new Path2D(pocket));
path(pocket,stock);path(pocket,grad(0,20,0,300,['#4421061a','#fff1cd15','#39170913']));
g.save();g.shadowColor='#2414044d';g.shadowOffsetY=-2;g.shadowBlur=9;
path(fold,stock);g.restore();path(fold,null,rim,1.6);
g.restore();path(pocket,null,shade,.9);grain(22);
init('flap');path(flap,stock);path(flap,'#451e0920',shade,1);
grain(20);
init('lid');g.save();g.shadowColor='#210c0866';g.shadowBlur=12;g.shadowOffsetY=6;path(flap,stock);g.restore();
path(flap,grad(0,0,0,170,['#fff7d518','#fcf3d70c','#472b0f08']),rim,1.6);
path('M14 0L222 152Q232.5 160 243 152L451 0',null,'#ba924fbd',1.65);
grain(22);
function sticker(source){
 const cv=document.createElement('canvas'),w=cv.width=450,h=cv.height=510;
 const c=cv.getContext('2d');c.drawImage(source,0,0,w,h);
 const data=c.getImageData(0,0,w,h).data;
 let l=w,t=h,r=-1,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>24){
   if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
 }
 if(r<l)return;
 const z=Math.min(248/(r-l+1),178/(b-t+1));
 const cx=232.5-z*(l+r)/2,cy=154-z*(t+b)/2;
 const mask=document.createElement('canvas');mask.width=930;mask.height=600;
 const m=mask.getContext('2d');m.scale(2,2);m.imageSmoothingQuality='high';
 m.drawImage(source,cx,cy,z*w,z*h);
 m.globalCompositeOperation='source-in';m.fillStyle='#fff9e8';m.fillRect(0,0,465,300);
 const frame=document.createElement('canvas');frame.width=930;frame.height=600;
 const f=frame.getContext('2d');f.scale(2,2);
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12;
  f.drawImage(mask,5*Math.cos(a),5*Math.sin(a),465,300);
 }
 f.imageSmoothingQuality='high';f.drawImage(source,cx,cy,z*w,z*h);
 g.save();g.shadowColor='#24110a70';g.shadowOffsetY=5;g.shadowBlur=6;
 g.drawImage(frame,0,0,465,300);g.restore()
}
sticker(source);
init('thumb');for(let n of ['base','bottom','lid'])g.drawImage($(n),0,0,465,300)
}

// 宿主使用 frameEnvelope 在隔离框里重新绘制封贴和明信片。
M.envelope=async function(button,config){
 const S=options(config),ac=new AbortController(),nodes={},$=id=>nodes[id]??=document.createElement(id==='spare'?'div':'canvas');
 button.disabled=true;button.setAttribute('aria-label','拆开'+S.from+'的信');
 try{
   await render(S,$,ac.signal,src=>postalArt(src,S,$));
   $('thumb').style.cssText='display:block;width:100%;height:auto;pointer-events:none';
   button.replaceChildren($('thumb'));
   button.onclick=()=>M.openCard({...config,origin:button});
 }catch(e){
   button.textContent='查看来信';
   button.onclick=()=>M.openCard(config);throw e
 }finally{ac.abort();button.disabled=false}
};
function deliver(source,S,$,origin){
 const part={},make=id=>part[id]??=document.createElement('canvas');
 postalArt(source,S,make);
 const desk=$('desk'),sheet=$('sheet'),rect=origin.getBoundingClientRect();
 const W=Math.min(innerWidth*.84,innerHeight*.85,380),H=W/1.55;
 const center=desk.getBoundingClientRect(),x=center.left+center.width/2,y=center.top+center.height/2;
 const dx=rect.left+rect.width/2-x,dy=rect.top+rect.height/2-y;
 const frames=[],run=(el,steps)=>{frames.push(el.animate(steps,{duration:1060,easing:'linear',fill:'both'}))};
 const position='position:fixed;pointer-events:none;width:'+W+'px;height:'+H+'px;left:'+(x-W/2)+'px;top:'+(y-H/2)+'px;perspective:1100px;';
 const layers=[['base','flap'],['bottom','lid']].map((ids,i)=>{
   const wrap=document.createElement('div');wrap.style.cssText=position+'z-index:'+(i?4:0);
   ids.forEach(id=>{const c=part[id];c.style.cssText='position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 0;backface-visibility:hidden;';wrap.append(c)});
   sheet.append(wrap);return wrap
 });
 const span=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
 const steps=fn=>Array.from({length:48},(_,i)=>fn(i/47));
 for(const el of layers)run(el,steps(t=>{
   const a=span(t,0,.32),e=span(t,.415,.9);
   return {opacity:1-span(t,.65,.85),transform:'translate3d('+dx*(1-a)+'px,'+(dy*(1-a)+a*H*.25+(center.height*.57+H*.75)*e)+'px,0) rotate('+(-3*(1-a))+'deg) scale('+(rect.width/W*(1-a)+a)+')'}
 }));
 for(const id of ['lid','flap'])run(part[id],steps(t=>({transform:'rotateX('+177*span(t,.19,.45)+'deg)'+(id==='flap'?' rotateY(180deg)':'')})));
 run(desk,steps(t=>{
   const r=span(t,.37,.67),g=span(t,.48,1);
   return {opacity:span(t,.35,.405),transform:'translateY('+(H*.25*(1-r)-H*.46*r*(1-g))+'px) rotate('+(-3*r*(1-g))+'deg) scale('+(.92*H/center.height*(1-g)+g)+')'}
 }));
 run($('actions'),[{opacity:0},{opacity:0,offset:.85},{opacity:1}]);
 Promise.allSettled(frames.map(f=>f.finished)).then(()=>{layers.forEach(el=>el.remove());frames.forEach(f=>f.cancel())})
}


let active;
function options({design,record,story={}}){
 const theme=story.theme??'winter';
 if(!Object.hasOwn(M.cardThemes,theme))throw Error('找不到纪念卡主题');
 const S={...defaults,...M.cardThemes.winter,...M.cardThemes[theme],...story,...M.validateSeason(record),design};
 if(!design||typeof design!=='object')throw Error('纪念卡需要本季挂件');
 for(const k of ['to','from','title','latin','edition','duration']){
  if(typeof S[k]!=='string'||!S[k].trim())throw Error('纪念卡文字字段无效 '+k);
 }
 for(const [field,limit] of [['front',2],['note',5]]){
  const lines=S[field];
  if(!Array.isArray(lines)||lines.length>limit||lines.some(x=>typeof x!=='string'||/[\r\n]/.test(x)))throw Error(field+' 最多 '+limit+' 行，每行须是单行字符串');
  S[field]=Object.freeze([...lines]);
 }
 if(S.frame!==undefined&&(!Array.isArray(S.frame)||S.frame.length!==4||!S.frame.every(Number.isFinite)||S.frame[2]<=0||S.frame[3]<=0))throw Error('挂件画框需要四个有限数值，宽高为正数');
 if(S.scale!==undefined&&(!Number.isFinite(S.scale)||S.scale<=0))throw Error('挂件尺寸须为有限正数');
 if(typeof S.stamp!=='function'&&!['auto','mini','snow'].includes(S.stamp))throw Error('未识别的邮票画法');
 S.kissAt=design.kissAt??.72;
 S.stillAt=design.stillAt??S.kissAt;
 S.playSeconds=design.duration??Math.max(2.25,S.kissAt+1.54);
 if(!Number.isFinite(S.stillAt)||S.stillAt<=0||!Number.isFinite(S.playSeconds)||S.playSeconds<Math.max(S.stillAt,S.kissAt))throw Error('留影时刻须大于零，演出时长须覆盖留影和接触时刻');
 if(!Number.isFinite(S.kissAt)||S.kissAt<.1||S.kissAt>10)throw Error('kissAt 取值为 0.1 到 10 秒');
 return Object.freeze(S);
}
M.openCard=function(config){
 const S=options(config);
 active?.close();
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
 root.innerHTML=shell;
 const $=s=>root.getElementById(s),dialog=$('sheet'),ac=new AbortController(),{signal}=ac;
 document.body.append(host);
 function close(){
  if(signal.aborted)return;
  ac.abort();dialog.close();root.replaceChildren();host.remove();if(active?.host===host)active=null;
  config.onClose?.();
 }
 $('close').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclose=close;
 dialog.setAttribute('aria-label',S.title);
 dialog.style.background=S.cloth[1];
 if(config.origin){dialog.style.background='transparent';$('cloth').style.display='none';$('desk').style.visibility='hidden'}
 dialog.showModal();
 const ready=render(S,$,signal,null,config.origin,config.onDownload,config.side).then(()=>!signal.aborted).catch(e=>{
  if(!signal.aborted){$('hint').textContent='无法印制 · '+(e.name==='SecurityError'?'外部图片无法印制，本地内嵌素材可用':e.message);console.error(e)}
  return false;
 });
 return active={host,close,ready};
};
async function render(S,$,signal,preview,origin,onDownload,side){
 let raf=0,timeout=0,clearHint=0,rig;
 signal.addEventListener('abort',()=>{
   cancelAnimationFrame(raf);clearTimeout(timeout);clearTimeout(clearHint);rig?.destroy()
 },{once:true});
 const P=preview?{front:{},base:{},topcoat:{},grain:{}}:M.createPrint(S,$,signal),holder=$('spare');
 const {front,base,topcoat,outline,grain}=P;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const demo=S.sample?'本次试用 · 示例留言　·　':'';
const opt=S.design||{},isSprig=opt.form==='sprig'||!opt.form,anchor=[225,isSprig?168:158];
const {rig:structure,c,form}=(opt.compose||M.compose)(anchor,opt);
const pair=opt.pair?M.seaPair({bones:structure.bones,leaves:structure.leaves,origin:anchor,red:c.jump,...(typeof opt.pair==='object'?opt.pair:{})}):null;
if(opt.pair&&!pair)throw Error('双兔款（examples/sea-pair.js）需要原始双叶枝束');
const accent=opt.accent===undefined?(opt.makeAccent?opt.makeAccent():form.name==='noel'&&opt.bell===false?null:form.accent):opt.accent;
const ground=opt.makeGround?.()??opt.ground;
let matrix,point,world,t=Infinity,ringT=Infinity;
const extra={
  poseLeaves(B,...args){
    matrix=B[0].M;
    point||=M.runtime.localPoint(B,anchor,false,structure.resolvePoint);
    world||=M.runtime.localPoint(B,anchor,true,structure.resolvePoint);
    pair?.poseLeaves(B,...args)
  },
  step(dt){t+=dt;ringT+=dt;pair?.step(dt)},
  draw(g){if(pair){g.save();pair.draw(g);g.restore()}if(accent)M.runtime.paintLayer(g,accent,anchor,matrix,{t,ringT,c,point});
    if(ground)M.runtime.paintLayer(g,ground,anchor,null,{t,ringT,c,point:world})}
};
const gen=M.brush.rng(opt.grainSeed??93),ink=(opt.texture||M.brush.makeGrain)(c,()=>gen(0,1));
const props={...structure,berryCol:{mis:c.mis,cream:c.berry},root:holder,host:holder,O:anchor,k:S.scale||(isSprig?1.14:.96)*(opt.zoom??1),pair:extra,manual:true,
 resolution:3,box:[0,0,450,510],grain:opt.pixel?[]:[{fn:ink.dark,blend:'multiply'},{fn:ink.light}],
 shadow:null};
const backdrop=opt.back===undefined?form.back:opt.back;
if(backdrop){
 const [x,y,w,h]=opt.bounds||[-200,-65,400,370],img=document.createElement('canvas');
 img.width=w*2;img.height=h*2;const ctx=img.getContext('2d');ctx.scale(2,2);ctx.translate(-x,-y);backdrop(ctx,{c});
 structure.ops.unshift({t:'art',items:[{b:0,img,box:[anchor[0]+x,anchor[1]+y,w,h]}]})
}
if(opt.fruit)for(const [i,be] of structure.berries.entries()){
 const el=document.createElement('canvas');el.width=el.height=96;const g=el.getContext('2d');g.translate(48,48);g.scale(32,32);opt.fruit(g,{c,i});
 be.art=el;be.box=[be.cx-1.5*be.br,be.cy-1.5*be.br,3*be.br,3*be.br]
}
rig=M.runtime.mountRig(props);
const pics=pair?.pictures||[];
await Promise.all([...['Head','Song','Hand','Display'].map(f=>document.fonts.load('20px MTC'+f)),...pics.map(im=>im.decode()),...structure.ops.filter(v=>v.t==='img').flatMap(v=>v.items.map(i=>i.img.decode()))]);
if(signal.aborted)return;
if(preview){rig.frame(0,{W:0,tilt:0,t:1},1000);preview(rig.el);return}
P.ctx(base);
if(S.cover)S.cover({...P,g:base});else P.decorate();
let placement=S.frame||[0,0,450,510];
const stars=Array.from({length:34},()=>[50+P.rand()*346,170+P.rand()*230,P.rand()*4+.6,P.rand()*3]);
let plate=base.canvas,film=topcoat.canvas,dust=grain.canvas;
function paint(g){
 P.ctx(g);g.clearRect(0,0,450,664);g.drawImage(plate,0,0,450,664);
 g.save();g.clip(outline);
 g.save();g.shadowColor='#053f5138';g.shadowOffsetX=g.getTransform().a;g.shadowOffsetY=g.getTransform().a*1.3;g.shadowBlur=0;
 g.imageSmoothingEnabled=!opt.pixel;g.drawImage(rig.el,...placement);g.restore();
 if(t<2.2&&!reduced&&S.sparkles!==false){
  for(const [x,y,r,d] of stars){
    const z=(t-d*.17)/1.65;if(z<=0||z>=1)continue;
    g.globalAlpha=Math.sin(z*Math.PI);
    P.sparkle(x+Math.sin(z*4+d)*6,y+z*25,r*1.55,'#fffdf0')
  }
  g.globalAlpha=1
 }
 g.drawImage(film,0,0,450,664);g.drawImage(dust,0,0,450,664);g.restore()
}
const step=dt=>rig.frame(dt,{W:0,tilt:0,t:1},1000);
function pose(sec){pair?.reset();t=ringT=Infinity;step(0);if(sec){pair?.kiss();t=0;for(let i=0;i<Math.round(Math.min(sec,10)*60);i++)extra.step(1/60);t=ringT=sec;step(0)}paint(front)}
// Use the very same artwork at the selected still for the stamp.
pose(S.stillAt);
const thumb=document.createElement('canvas');thumb.width=450;thumb.height=510;
const tc=thumb.getContext('2d');tc.drawImage(rig.el,0,0,450,510);
const px=tc.getImageData(0,0,450,510).data;
let left=450,right=0,top=510,bottom=0;
for(let i=3;i<px.length;i+=4)if(px[i]>20){
 const x=(i>>2)%450,y=Math.floor((i>>2)/450);
 left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
}
const w=right-left+1,h=bottom-top+1;
if(w<=0||h<=0)throw Error('未找到可见的挂件');
if(!isSprig&&!S.scale&&!S.cover&&!S.frame){
 const fit=Math.min(1.16,366/w,283/h);
 const x=225-(left+w/2)*fit,y=271-(top+h/2)*fit;
 placement=[x,y,450*fit,510*fit];
 const b=base;b.save();b.strokeStyle=S.gold;b.lineWidth=1;b.beginPath();b.moveTo(225,108);b.lineTo(x+225*fit,y+anchor[1]*fit);b.stroke();b.restore();
 paint(front)
}
const mini=g=>{
 const scale=Math.min(67/w,69/h);
 g.drawImage(thumb,left,top,w,h,-w*scale/2,-9-h*scale/2,w*scale,h*scale);
};
P.ctx(P.verso);
if(S.letter)S.letter({...P,g:P.verso},mini);else M.drawLetter(P,pics,mini);
const snapshot=document.createElement('canvas');snapshot.width=1350;snapshot.height=1992;snapshot.getContext('2d').drawImage(front.canvas,0,0);
// 印制原图只做一次。手机重播用较小画布，背面和导出仍保留三倍尺寸。
if(origin&&!reduced&&origin.isConnected)deliver(rig.el,S,$,origin);
const resolution=window.devicePixelRatio>1.3?2:1.5;
function downsample(cv){
 const a=document.createElement('canvas');a.width=450*resolution;a.height=664*resolution;
 const g=a.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cv,0,0,a.width,a.height);
 cv.width=cv.height=1;return a;
}
plate=downsample(plate);film=downsample(film);dust=downsample(dust);
front.canvas.width=450*resolution;front.canvas.height=664*resolution;front.scale(resolution,resolution);
rig.destroy();pair?.reset();point=world=null;t=ringT=Infinity;rig=M.runtime.mountRig({...props,resolution});pose(0);
let back=side==='back',last=0;
const note=msg=>$('hint').textContent=msg||(demo+(back?'点到信纸时会翻回正面':'点到正面时会重播这一刻'));
function tick(now){
 const delta=Math.min(.15,Math.max(0,(now-last)/1000));last=now;
 for(let n=delta;n>0;n-=.048){if(n>.048)extra.step(.048);else step(n)}paint(front);
 if(t<S.playSeconds)raf=requestAnimationFrame(tick);else{raf=0;pose(0)}
}
function play(){
 clearTimeout(timeout);
 if(reduced){pose(S.stillAt);timeout=setTimeout(()=>pose(0),1250);return}
 if(t<.43)return;
 pair?.kiss();t=ringT=0;
 for(let i=0;i<structure.bones.length;i++)if(structure.bones[i].kind==='bell')rig.kick(i,103,0);
 if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
}
function showSide(){
 $('card').classList.toggle('back',back);$('which').textContent=back?'翻回正面':'翻到背面';
 $('card').setAttribute('aria-label',back?'翻回正面':S.title+'，重播挂件动作');
}
function turn(){
 clearTimeout(timeout);clearTimeout(clearHint);
 back=!back;showSide();
 if(reduced)pose(0);note()
}
const card=$('card');
let swipe=null,suppress=0;
$('flip').onclick=turn;
card.onpointerdown=e=>{
 if(swipe||e.button!==0)return;
 swipe={id:e.pointerId,x:e.clientX,back};
 card.setPointerCapture(e.pointerId)
};
card.onpointermove=e=>{
 if(swipe?.id!==e.pointerId||reduced)return;
 const dx=e.clientX-swipe.x;
 if(Math.abs(dx)<4&&!swipe.moved)return;
 swipe.moved=true;
 card.style.transition='none';
 card.style.transform='rotateY('+((swipe.back?-180:0)+(swipe.back?180:-180)*Math.min(1,Math.abs(dx)/(card.offsetWidth*.84)))+'deg)';
};
function release(e,cancel=false){
 if(swipe?.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x;
 if(swipe.moved||Math.abs(dx)>7)suppress=performance.now()+400;
 card.style.transition='';
 card.style.transform='';
 if(!cancel&&Math.abs(dx)>Math.min(45,card.offsetWidth*.2))turn();
 swipe=null
}
card.onpointerup=e=>release(e);card.onpointercancel=card.onlostpointercapture=e=>release(e,true);
card.onclick=e=>{
 if(e.detail&&performance.now()<suppress)return;
 if(back)return turn();
 const r=card.getBoundingClientRect();
 if(e.detail&&((e.clientY-r.top)/r.height>.68||(e.clientY-r.top)/r.height<.16))turn();else play()
};
$('replay').onclick=()=>{if(back){turn();timeout=setTimeout(play,reduced?0:490)}else play()};
let url, exportBlob;
if(onDownload)$('download').onclick=e=>{
 if(!e.isTrusted||!exportBlob)return;
 e.preventDefault();onDownload(exportBlob,$('download').download)
};
function done(){
 $('preview').hidden=true;$('photo').removeAttribute('src');$('download').removeAttribute('href');
 if(url)URL.revokeObjectURL(url);url=null;exportBlob=null;$('save').focus()
}
$('done').onclick=done;
$('sheet').addEventListener('cancel',e=>{if(!$('preview').hidden){e.preventDefault();e.stopImmediatePropagation();done()}},{capture:true});
signal.addEventListener('abort',()=>{if(url)URL.revokeObjectURL(url)},{once:true});
$('save').onclick=()=>{
 const target=back?$('verso'):snapshot,filename=S.title+(back?'·背面':'·正面')+'.png';
 target.toBlob(b=>{
   if(signal.aborted)return;
   if(!b){note('此处无法保存图片');return}
   if(url)URL.revokeObjectURL(url);
   exportBlob=b;url=URL.createObjectURL(b);$('photo').src=$('download').href=url;
   $('download').download=filename;$('preview').hidden=false;$('done').focus()
 },'image/png')
};
$('front').setAttribute('aria-label',S.title+'，'+S.front.join(''));$('verso').setAttribute('aria-label',S.note.join('')+' 共 '+P.days+' 天，'+S.to+'摇落 '+S.mine+' 颗，'+S.from+'摇落 '+S.theirs+' 颗。');
if(back){
 card.style.transition='none';showSide();
 // Commit the initial pose before enabling hand-triggered transitions.
 card.getBoundingClientRect();
 card.style.transition='';
}
$('desk').style.visibility='visible';
note();
}
})(window.Mistletoe);
