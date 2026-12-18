// A small browser adapter. No account, network or chat parser.
((M)=>{
'use strict';
// Home at scale .46, measured in CSS pixels without the shadow or falling fruit.
const CHAT={width:148,height:118};
// Legacy monolithic art has no labels. Only estimate disconnected silhouettes.
// Ignore isolated ink flecks and lines, and never infer character names.
function silhouettes(pixels,w,h){
  const todo=new Int32Array(w*h),ink=new Uint8Array(w*h),boxes=[];
  for(let i=0;i<ink.length;i++)ink[i]=pixels[4*i+3]>=80;
  for(let j=0;j<ink.length;j++)if(ink[j]){
    let n=1,x0=w,x1=0,y0=h,y1=0;
    todo[0]=j;ink[j]=0;
    for(let head=0;head<n;head++){
      const u=todo[head],x=u%w,y=Math.floor(u/w);
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      for(let a=Math.max(0,y-1);a<=Math.min(h-1,y+1);a++)
        for(let b=Math.max(0,x-1);b<=Math.min(w-1,x+1);b++){
          const k=a*w+b;
          if(ink[k]){todo[n++]=k;ink[k]=0}
        }
    }
    if(n>=45&&x1-x0>=7&&y1-y0>=7)boxes.push({w:x1-x0+1,h:y1-y0+1,n})
  }
  return boxes.sort((a,b)=>b.n-a.n).slice(1,13).map((p,i)=>({...p,name:'独立轮廓 '+(i+1)+'（估算）'}))
}
function measure(canvas,box,O,layers,c,parts,opts){
  // Capture once at scale 1. Include the scene even when it extends beyond the foliage.
  const pad=2, left=box[0]-O[0], top=box[1]-O[1];
  const mask=document.createElement('canvas'),w=mask.width=Math.ceil(box[2]),h=mask.height=Math.ceil(box[3]);
  const g=mask.getContext('2d',{willReadFrequently:true});
  g.drawImage(canvas,0,0,w,h);
  let l=w,r=-1,u=h,b=-1;
  function scan(){
    const data=g.getImageData(0,0,w,h).data;
    for(let i=3;i<data.length;i+=4)if(data[i]>=80){
      const j=i>>>2,x=j%w,y=Math.floor(j/w);
      l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)
    }
  }
  scan();
  const still=parts.length?null:g.getImageData(0,0,w,h).data;
  // A named part is measured by its own ink, so a string or neighbouring
  // branch does not change the reported size. Measure in the resting pose.
  for(const [paint,point] of layers)if(paint){
    function part(name,draw){
      const tile=document.createElement('canvas');tile.width=w;tile.height=h;
        const p=tile.getContext('2d');p.setTransform(g.getTransform());draw(p);
      const data=p.getImageData(0,0,w,h).data;
      let x0=w,x1=-1,y0=h,y1=-1;
      for(let i=3;i<data.length;i+=4)if(data[i]>=80){
        const j=i>>>2,x=j%w,y=Math.floor(j/w);
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
      }
      if(x1>=0)parts.push({name:String(name),w:x1-x0+1,h:y1-y0+1})
    }
    g.save();g.translate(-left,-top);
    try{paint(g,{t:Infinity,ringT:Infinity,c,point,part})}finally{g.restore()}
    const end=opts.duration||4;
    const times=new Set([opts.kissAt??1,opts.stillAt??1.5]);
    for(let i=0;i<=16;i++)times.add(i*end/16);
    for(const t of [...times].sort((a,b)=>a-b)){
      g.save();g.translate(-left,-top);
      try{paint(g,{t,ringT:t,c,point,part:(name,draw)=>draw(g)})}finally{g.restore()}
    }
    scan()
  }
  if(!parts.length)parts.push(...silhouettes(still,w,h));
  if(r<l)return {width:1,height:1,above:0,below:1,reach:1};
  const above=Math.max(0,-top-u),below=Math.max(0,top+b+1);
  return {width:r-l+1+pad,height:above+below+pad,above,below,reach:Math.max(-left-l,left+r+1)}
}
function mount(opts={}){
  const {root,composer,top:y=40}=opts;
  if(!root?.clientWidth||!composer)throw Error('挂件需要可见的定位容器和输入框。');
  const auto=()=>Math.max(.1,Math.min(.78,root.clientWidth/540,(root.clientHeight-y)/345));
  const zoom=opts.zoom??1;
  if(!Number.isFinite(zoom)||zoom<=0)throw Error('zoom 应为正数');
  const fit=opts.fitScale??(opts.scale==null?auto:null);
  const fitScale=fit?()=>fit()*zoom:null;
  const requested=()=>fitScale?fitScale():opts.scale*zoom;
  const x=root.clientWidth/2,O=[x,y], {rig:s,c,form}=(opts.compose||M.compose)(O,opts);
  const pair=opts.pair?M.seaPair?.({bones:s.bones,leaves:s.leaves,origin:O,red:c.jump,
    ...(typeof opts.pair==='object'?opts.pair:{})}):null;
  if(opts.pair&&!pair)throw Error('双兔款（examples/sea-pair.js）需要原版 sprig，自画枝可用 withPartners 加伙伴。');
  const birdBells=form.name==='noel'&&opts.accent===undefined&&opts.bell!==false;
  const accent=opts.accent===undefined&&opts.makeAccent?opts.makeAccent():opts.accent===undefined?(form.name==='noel'&&!birdBells?null:form.accent):opts.accent;
  const ground=opts.makeGround?.()??opts.ground;
  const back=opts.back===undefined?form.back:opts.back;
  const bounds=opts.bounds||[-200,-65,400,370];
  if(back){
    const [u,v,w,h]=bounds,img=document.createElement('canvas');
    img.width=w*2;img.height=h*2;
    const ctx=img.getContext('2d');ctx.scale(2,2);ctx.translate(-u,-v);
    back(ctx,{c});s.ops.unshift({t:'art',items:[{b:0,img,box:[x+u,y+v,w,h]}]});
  }
  // A single custom stamp follows its own branch through release and landing.
  const fruitArtwork=opts.fruit?{id:opts.fruitId||'custom',sprites:s.berries.map((be,i)=>{
    const img=document.createElement('canvas');img.width=img.height=96;
    const ctx=img.getContext('2d');ctx.translate(48,48);ctx.scale(32,32);
    opts.fruit(ctx,{c,i});
    const r=be.br;be.art=img;be.box=[be.cx-1.5*r,be.cy-1.5*r,3*r,3*r];
    return {id:'fruit-'+i,img,box:[-1.5,-1.5,3,3]};
  })}:null;
  const layer=document.createElement('div'),host=document.createElement('div');
  layer.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3';
  layer.setAttribute('aria-hidden','true');layer.append(host);root.append(layer);
  host.style.cssText='position:absolute;inset:0';
  let t=Infinity,ringT=Infinity,matrix,point,world,dead=false;
  const decoration={
    step(dt){t+=dt;ringT+=dt;pair?.step(dt)},
    poseLeaves(b,...args){
      matrix=b[0].M;
      point||=M.runtime.localPoint(b,O,false,s.resolvePoint);
      world||=M.runtime.localPoint(b,O,true,s.resolvePoint);
      pair?.poseLeaves(b,...args)
    },
    draw(ctx){
      if(opts.onError&&dead)return;
      if(pair){ctx.save();pair.draw(ctx);ctx.restore()}
      try{
        if(accent)M.runtime.paintLayer(ctx,accent,O,matrix,{t,c,ringT,point});
        if(ground)M.runtime.paintLayer(ctx,ground,O,null,{t,c,ringT,point:world});
      }catch(e){if(!opts.onError)throw e;opts.onError(e)}
    }
  };
  const gen=M.brush.rng(opts.grainSeed??93);
  const grain=(opts.texture||M.brush.makeGrain)(c,()=>gen(0,1));
  const fitBox=scale=>[x+bounds[0]*scale-16,y+bounds[1]*scale-16,bounds[2]*scale+32,bounds[3]*scale+32];
  const rig=M.runtime.mountRig({...s,root:layer,host,O,k:1,manual:true,adjustable:true,exactHit:true,hitRadius:Math.max(0,Math.min(12,opts.hitRadius??5)),
    box:fitBox(1),
    berryCol:{cream:c.berry,mis:c.mis},pair:decoration,
    grain:opts.pixel?[]:[{fn:grain.dark,blend:'multiply'},{fn:grain.light}],
    shadow:opts.shadow===false?null:{color:'#3a3474',alpha:.24,dx:7,dy:1,...opts.shadow}});
  const parts=[...(s.parts||[])];
  let extent,size;
  try{
    const paint=opts.accent===undefined&&opts.makeAccent?opts.makeAccent():accent;
    extent=measure(rig.el,fitBox(1),O,[[paint,point],[opts.makeGround?.()??ground,world]],c,parts,opts);
  }catch(e){rig.destroy();layer.remove();throw e}
  function fitChat(){
    const target=opts.anchor?.()||[layer.clientWidth/2,y],want=requested();
    if(!Number.isFinite(want)||want<=0)return;
    const {width,height,above,below,reach}=extent;
    const k=opts.detail?want:Math.min(want,CHAT.width/width,CHAT.height/height,
      Math.max(1,Math.min(target[0],layer.clientWidth-target[0]))/reach,
      Math.max(1,target[1])/Math.max(1,above),Math.max(1,layer.clientHeight-target[1])/Math.max(1,below));
    size={width:Math.round(width*k),height:Math.round(height*k),scale:k,
      parts:parts.map(({name,w,h})=>({name,w:Math.round(w*k),h:Math.round(h*k)}))
        .sort((a,b)=>Math.min(a.w,a.h)-Math.min(b.w,b.h)),maxWidth:CHAT.width,maxHeight:CHAT.height,shrunk:k<want,detail:!!opts.detail};
    rig.fit(k,fitBox(k),target)
  }
  fitChat();
  const bell=s.bones.findIndex(b=>b.kind==='bell');
  function ring(reason='ring'){
    if(dead||(!opts.hasBells&&!birdBells&&bell<0))return false;
    if(birdBells)t=0;
    if(opts.hasBells)ringT=0;
    s.bones.forEach((b,i)=>{if(b.kind==='bell')rig.kick(i,form.name==='bouquet'?147:(i%2?275:-275),0)});
    opts.onRing?.({reason});return true
  }
  const motion=M.runtime.mountMistletoe({root:layer,top:host,composer,rig,bubbleRects:opts.bubbleRects,fruitArtwork,shelfPile:true,
    seed:opts.motionSeed??7,directTouch:true,storeKey:opts.storeKey||null,storage:opts.storage,
    composerRect(){
      const p=layer.getBoundingClientRect(),q=composer.getBoundingClientRect();
      return {left:q.left-p.left,top:q.top-p.top,width:q.width,height:q.height,radius:opts.radius??24};
    },
    params:{phys:'matter',g:1000,vt:420,mu:.035,rest:.3,visc:1.6,kick:110,sqd:700,spl:90,sway:1,
      tugT:.6,trail:6,sbe:.6,look:'riso',cream:c.berry,pink:c.mis,depth:14,snow:opts.snow??70,
      regrow:opts.regrow??8,bubHit:'behind'},
    onDrop(e){t=0;pair?.kiss();if(opts.hasBells||e.heavy||form.name==='noel'||form.name==='bouquet')ring(e.heavy?'heavy':e.source);opts.onDrop?.(e)}});
  // Preserve the CSS width and height set by the runtime on high-DPI screens.
  Object.assign(layer.querySelector('.mt-sky').style,{position:'absolute',inset:'0',pointerEvents:'none'});
  function press(e){
    if(e.button!==0||e.target.closest?.('a,button,input,textarea,select,[contenteditable]'))return;
    const r=layer.getBoundingClientRect();rig.touch(e.clientX-r.left,e.clientY-r.top);
  }
  function resize(){
    if(dead||!layer.clientWidth)return;
    fitChat();
    motion.resize()
  }
  const ro=new ResizeObserver(resize);ro.observe(root);ro.observe(composer);
  function visible(){motion.pause(document.hidden)}
  if(opts.touch!==false)root.addEventListener('pointerdown',press);
  document.addEventListener('visibilitychange',visible);
  function accept(event){const ok=motion.kiss(event);if(ok&&opts.storeKey)motion.save();return ok}
  return {
    kiss({id,heavy=false,history=false}={}){
      if(history||id==null||!String(id).trim())return false;
      return accept({id:String(id),heavy});
    },
    inspect:()=>({...inspect(rig.el,opts.layout,s),size,moving:s.moving,foliage:s.foliage}),
    invite:()=>accept({source:'touch'}), ring:()=>ring(), resize, enableTilt:motion.enableTilt,
    get count(){return motion.count},get onBranch(){return motion.onBranch},
    destroy(){if(dead)return;dead=true;ro.disconnect();root.removeEventListener('pointerdown',press);
      document.removeEventListener('visibilitychange',visible);motion.save(true);motion.destroy();layer.remove()},
    motion,rig,host
  };
}
// Proof only on request. Measure visible ink in the resting pose, excluding the shadow.
function inspect(canvas,layout,rig){
  const mask=document.createElement('canvas'),w=mask.width=212,h=mask.height=Math.round(w*canvas.height/canvas.width);
  const g=mask.getContext('2d',{willReadFrequently:true});
  g.drawImage(canvas,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data;
  let left=w,right=-1,top=h,bottom=-1,n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(d[4*(y*w+x)+3]<110)continue;
    left=Math.min(left,x);right=Math.max(right,x);
    top=Math.min(top,y);bottom=Math.max(bottom,y);n++
  }
  const fill=n?n/((right-left+1)*(bottom-top+1)):0;
  const leaves=layout?.leaves?.length??rig.leaves?.length??0;
  const fruitStems=new Set(rig.berries.map(b=>b.b));
  const stems=layout?.branches?.length??rig.stems??rig.bones.filter((b,i)=>/^stem/.test(b.kind)&&!fruitStems.has(i)).length;
  const warnings=n?[]:['静止画面零可见像素，可能与坐标、透明度或绘制范围有关。'];
  return {fill,leaves,stems,warnings}
}
M.mount=mount;
})(window.Mistletoe);
