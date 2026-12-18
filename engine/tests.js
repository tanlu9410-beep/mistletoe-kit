// Exercise the actual solver and the same paint callbacks used in an artwork.
function checkSplitBrush(M,root,check){
 const O=[195,40], seed=27, samples=[],counts={stem:0,tail:0};
 let twig,leafId,bones,apply;
 const {rig:structure,c}=M.compose(O,{form:{seed,arrange({stem,leaf,ribbon,fruit,rand}){
   const draw=kind=>(g,a,b)=>{
     counts[kind]++;samples.push(rand(0,1));
     g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=4;g.stroke();
   };
   twig=stem([0,0],[102,0],draw('stem'));
   leafId=leaf(twig,[12,0],[12,24],g=>g.fillRect(10,0,4,24));
   ribbon(0,[[0,0],[-38,80]],draw('tail'));
   samples.push(rand(0,1));
   fruit(34,40,0,[[0,0]],6,twig);
 }}});
 const rig=M.runtime.mountRig({...structure,root,host:root,O,k:1,box:[0,0,390,260],manual:true,
   berryCol:{cream:c.berry,mis:c.mis},pair:{step(){},poseLeaves(B,ap){bones=B;apply=ap},draw(){}}});
 let gap,localGap;
 try{
   const step=()=>rig.frame(1/60,{W:0,tilt:0,t:1},1000);
   step();rig.kick(bones[leafId].par,0,800);step();
   const [x,y]=apply(bones[leafId].M,O[0]+12,O[1]);
   const p=M.runtime.localPoint(bones,O,true,structure.resolvePoint)(twig,[12,0]);
   const q=M.runtime.localPoint(bones,O,false,structure.resolvePoint)(twig,[12,0]);
   const rest=apply(bones[0].M,O[0]+q[0],O[1]+q[1]);
   gap=Math.hypot(p[0]+O[0]-x,p[1]+O[1]-y);
   localGap=Math.hypot(rest[0]-x,rest[1]-y);
 }finally{rig.destroy()}
 // Each input segment is drawn once, then the same seeded stream resumes.
 const rand=M.brush.rng(seed),expected=Array.from({length:3},()=>rand(0,1));
 check(gap<=.5&&localGap<=.5,`C1 枝根世界/局部误差 ${gap.toFixed(3)} / ${localGap.toFixed(3)}`);
 check(counts.stem===1&&counts.tail===1&&samples.join()===expected.join(),
   `C2 主枝=${counts.stem}、飘带=${counts.tail}，随机序列 ${samples.join()}`);
 check(bones.filter(b=>/^stem/.test(b.kind)).length===4&&bones.filter(b=>b.kind==='tail').length===4,
   'C2 三节主枝加一根果梗、四节飘带');
}

function checkPairScale(M,check){
 const ctx=document.createElement('canvas').getContext('2d');
 const stamp=M.mini(Array(20).fill('A'.repeat(24)),{A:'#ABCDEF'});
 check(typeof stamp==='function','24×20 小图可用');
 for(const [w,h] of [[25,20],[24,21]]){
   let rejected=false;
   try{M.mini(Array(h).fill('A'.repeat(w)),{A:'#ABCDEF'})}catch{rejected=true}
   check(rejected,'小图拒绝 '+w+'×'+h);
 }
 for(const pairScale of [0,0.99,2.01,Infinity,NaN,'1.5',null]){
   let rejected=false;
   try{M.gather({pairScale})}catch(e){rejected=e.message.includes('pairScale')}
   check(rejected,'拒绝非法 pairScale '+pairScale);
 }
 const near=(a,b)=>Math.abs(a-b)<1e-8;
 for(const shape of ['pin','spray','bunch','bough','ring','crescent','heart','ball','letter']){
   const base=M.gather({shape}),explicit=M.gather({shape,pairScale:1});
   check(JSON.stringify(base.layout)===JSON.stringify(explicit.layout),shape+' 省略与显式 1 布局一致');
   const large=M.gather({shape,pairScale:2}).layout;
   check(large.berries.length>=(shape==='pin'?1:2)&&large.flowers.length>=base.layout.flowers.filter((_,i)=>i<3).length,
     shape+' 两倍伙伴仍保留指定花材和最低果量');
 }
 check(JSON.stringify(M.gather({pair:false}).layout)===JSON.stringify(M.gather({pair:false,pairScale:2}).layout),
   '无伙伴时 pairScale 不改变构图');
 for(const style of ['print','pixel'])for(const [shape,motion] of [['bunch','flight'],['ring','bend'],['bough','swing'],['letter','peek']]){
   const opts={shape,motion,style,tie:false,flowers:[],heart:false,tips:[7,8]};
   const capture=pairScale=>{
     let marks=[],under=[],over=[];
     const spy=list=>(g,s)=>list.push({side:s.side,m:g.getTransform()});
     const d=M.gather({...opts,pairScale,pair:spy(marks),under:spy(under),over:spy(over)});
     const draw=d.makeAccent(),pose=t=>{
       marks=[];under=[];over=[];
       draw(ctx,{t});
       check(JSON.stringify(marks)===JSON.stringify(under)&&JSON.stringify(marks)===JSON.stringify(over),
         shape+' '+style+' '+pairScale+' 三层共用变换');
       return marks.map(p=>p.m);
     };
     return {d,rest:pose(Infinity),kiss:pose(d.kissAt),end:pose(3)};
   };
   const base=capture(1);
   for(const scale of [1.5,2]){
     const {d,rest,kiss,end}=capture(scale);
     check(rest.every((m,i)=>near(Math.hypot(m.a,m.b),4*scale)&&
       near(m.transformPoint({x:0,y:5}).y,base.rest[i].transformPoint({x:0,y:5}).y)),
       shape+' '+style+' '+scale+' 以脚为锚等比放大');
     check(kiss.every((m,i)=>{
       const p=m.transformPoint({x:opts.tips[i],y:0});
       return near(p.x,d.layout.meet[0]*4)&&near(p.y,d.layout.meet[1]*4);
     }),shape+' '+style+' '+scale+' 鼻尖在 meet 相遇');
     check(JSON.stringify(rest)===JSON.stringify(end),shape+' '+style+' '+scale+' 动作复位');
   }
 }
 const custom=[];
 const d=M.gather({pairScale:1.5,flowers:[],pair(){},tips:[6,7],motion(s){
   custom.push(s);return {x:s.meet[0]+s.side*s.tip,y:s.meet[1]};
 }});
 d.makeAccent()(ctx,{t:d.kissAt});
 check(custom[0].tip===9&&custom[1].tip===10.5,'自定义动作收到放大后的 tip');
 function bodySize(pair,pairScale,style='print'){
   const design=M.gather({pair,pairScale,style,flowers:[],heart:false});
   const tile=document.createElement('canvas');tile.width=tile.height=256;
   const pen=tile.getContext('2d');
   const sizes=[];
   design.makeAccent()(pen,{t:Infinity,part(name,paint){
     const c=document.createElement('canvas');c.width=c.height=256;
     const [x,y]=design.layout.seats[name==='左侧伙伴'?0:1];
     const p=c.getContext('2d');p.translate(128-4*x,128-4*y);p.scale(4,4);
     paint(p);
     const pixels=p.getImageData(0,0,256,256).data;
     let l=256,r=-1,u=256,b=-1;
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
       const x=(i>>2)%256,y=Math.floor((i>>2)/256);
       l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y);
     }
     sizes.push([r-l+1,b-u+1,b]);
   }});
   return sizes;
 }
 for(const style of ['pixel','print'])for(const pair of ['bees','birds','penguins','cats','rabbits']){
   const small=bodySize(pair,1,style),large=bodySize(pair,2,style);
   check(large.every(([w,h,b],i)=>Math.abs(w-2*small[i][0])<=3&&Math.abs(h-2*small[i][1])<=3&&Math.abs(b-small[i][2])<=2),
     style+' '+pair+' 伙伴像素尺寸翻倍，脚线保持');
 }
 const size=bodySize(stamp,2);
 check(size.every(([w,h])=>Math.abs(w-115.2)<=1&&h===96),'24×20 mini 放大后完整显示（裁剪框同步放大）');
 const clipped=bodySize(g=>g.fillRect(-100,-100,200,200),2);
 check(clipped.every(([w,h])=>w===128&&h===120),'自画画笔裁剪边界放大且仍生效');
 const transforms=[];
 const overlay=M.withPartners({form:'sprig'},{seats:[[-23,40],[23,40]],meet:[0,38],pairScale:2,
   pair(g){transforms.push(g.getTransform())}});
 transforms.length=0; // The resting foot probe is separate from the actual draw.
 overlay.makeAccent()(ctx,{t:Infinity});
 check(transforms.length===2&&transforms.every((m,i)=>near(m.transformPoint({x:0,y:5}).x,(i?23:-23)*4)&&
   near(m.transformPoint({x:0,y:5}).y,45*4)&&near(Math.abs(m.a),8)),'withPartners 放大并保留自选落脚点');
}

// Isolate the named ink layers in the same coordinate system as the actual
// accent. A geometric distance between two origins cannot measure occlusion.
function checkScaledDecorations(M,check){
 const tile=document.createElement('canvas');tile.width=400;tile.height=360;
 const g=tile.getContext('2d');
 const layer=()=>{
   const c=tile.cloneNode();return c.getContext('2d',{willReadFrequently:true});
 };
 function parts(design,t){
   const result={};
   g.setTransform(1,0,0,1,200,56);
   design.makeAccent()(g,{t,part(name,paint){
     const pen=layer();pen.setTransform(g.getTransform());paint(pen);
     result[name]=pen.getImageData(0,0,tile.width,tile.height).data;
   }});
   return result
 }
 const shapes=['bunch','bough','ring','heart'];
 // The same acorn body and cap as examples/one-ring.js, including its y=6 foot.
 const hat=M.mini(['......K....','.....KTK...','..KKKKKKK..','.KTTTTTTTK.',
   'KTYTYTYTYTK','KKKKKKKKKKK'],{K:'#442644',T:'#A65B33',Y:'#FFC156'});
 function acorn(g,{contact,side}){
   const paint=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const ink='#442644';
   paint(-3,-2,11,6,ink);paint(-2,4,9,1,ink);paint(0,5,5,1,ink);
   paint(-2,-2,9,6,side<0?'#FFAC45':'#E97549');
   paint(-1,4,7,1,'#FFCA6D');paint(4,1,2,1,'#F26556');
   for(const x of [2,5]){
     if(contact)paint(x-1,0,2,1,ink);
     else paint(x,-1,1,2,ink)
   }
   g.translate(2.5,-4.5);hat(g,{size:11});
 }
 const footLine=ink=>{
   for(let i=ink.length-1;i>=3;i-=4)if(ink[i]>=80)return Math.floor((i>>2)/tile.width);
   return -1
 };
 for(const style of ['pixel','print']){
   const feet=[1,1.5,2].map(pairScale=>{
     const d=M.gather({shape:'bunch',style,pair:acorn,pairScale,flowers:[],heart:false});
     const inks=parts(d,Infinity);
     return ['左侧伙伴','右侧伙伴'].map(name=>footLine(inks[name]));
   });
   check(feet[0].every((y,i)=>y>=0&&feet.every(v=>v[i]===y)),
     style+' 橡果真实脚线三档一致 '+JSON.stringify(feet));
 }
 function obstruction(options){
   const d=M.gather(options);
   let worst=0;
   for(const t of [Infinity,.34,d.kissAt,1.5]){
     const inks=parts(d,t),left=inks['左侧伙伴'],right=inks['右侧伙伴'];
     const hangs=Object.entries(inks).filter(([name])=>/^(铃铛|吊饰)/.test(name));
     if(hangs.length!==(options.bells??0)+(options.charms?.length??0))worst=1;
     for(const [name,ink] of hangs){
       let area=0,covered=0;
       for(let i=3;i<ink.length;i+=4)if(ink[i]>=80){
         area++;if(left[i]>=80||right[i]>=80)covered++
       }
       worst=Math.max(worst,area?covered/area:1);
     }
   }
   check(worst<.1,JSON.stringify({...options,pair:typeof options.pair==='function'?'acorn':options.pair})+
     ' 吊饰被伙伴遮挡 '+(100*worst).toFixed(1)+'%');
 }
 for(const shape of shapes)for(const style of ['pixel','print'])for(const pairScale of [1.5,2]){
   for(const pair of ['bees','birds','penguins','cats','rabbits',acorn])
     for(const bells of [1,2])obstruction({shape,style,pairScale,pair,bells});
   obstruction({shape,style,pairScale,pair:'rabbits',charms:['star','drop']});
   obstruction({shape,style,pairScale,pair:'birds',bells:1,charms:[hat]});
   if(shape!=='bunch')obstruction({shape,style,pairScale,pair:'rabbits',bells:2,
     motion:shape==='bough'?'swing':'bend'});
 }
 for(const pairScale of [1.5,2]){
   const flowers=['star','lemon','plum','daisy'];
   let placed=0,error='';
   try{placed=M.gather({shape:'bunch',pair:'birds',flowers,pairScale}).layout.flowers.length}
   catch(e){error=e.message}
   check(placed>=flowers.length,'垂束四花 '+pairScale+' 倍：'+(error||placed+' 花位'));
 }
 let rejected='';
 try{M.gather({shape:'pin',pairScale:2,flowers:Array(10).fill('lemon')})}
 catch(e){rejected=e.message}
 check(rejected.includes('pairScale')&&rejected.includes('少指定几朵花'),'拥挤的胸针给出倍率和花数调整提示');
}

function checkOwnBells(M,check,mount){
 // The custom plant from reference/API.md, without the recipe's branches.
 const base={form:{},bow:false,seed:17,plant({stem,leaf,berries}){
   const main=stem([0,0],[0,68],6);
   for(const side of [-1,1]){
     const b=stem([0,68],[side*62,106],4,main);
     leaf(b,side<0?175:5,58,25);
     leaf(b,side<0?136:44,52,21);
     berries(b,3,1);
   }
 }};
 const origin=[200,56],w=400,h=360,host=document.createElement('div');
 function baseRig(design){
   const {rig:structure,c}=M.compose(origin,design),pose={};
   const rig=M.runtime.mountRig({...structure,ops:structure.ops.filter(op=>op.t!=='berries'),
     berries:[],root:host,host,O:origin,k:1,box:[0,0,w,h],manual:true,resolution:1,
     berryCol:{cream:c.berry,mis:c.mis},pair:{step(){},draw(){},poseLeaves(B){
       pose.matrix=B[0].M;pose.point=M.runtime.localPoint(B,origin,false,structure.resolvePoint)
     }}});
   const pixels=()=>rig.el.getContext('2d').getImageData(0,0,w,h).data;
   return {rig,pixels,pose,structure}
 }
 const resting=baseRig(base);
 let ink;
 try{ink=resting.pixels()}finally{resting.rig.destroy()}
 const layer=()=>{
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   return tile.getContext('2d',{willReadFrequently:true})
 };
 const onInk=({x,y},ink)=>{
   for(let j=Math.round(y)-2;j<=Math.round(y)+2;j++)
     for(let i=Math.round(x)-2;i<=Math.round(x)+2;i++)
       if(i>=0&&i<w&&j>=0&&j<h&&ink[(j*w+i)*4+3]>=80)return true;
   return false
 };
 function capture(draw,t,pixel=false,pose={}){
   const g=layer(),parts={},starts=[];
   let first=null;
   if(pixel){
     const fillRect=g.fillRect.bind(g);
     g.fillRect=(x,y,w,h)=>{
       first??=g.getTransform().transformPoint({x:x+.5,y:y+.5});
       fillRect(x,y,w,h)
     };
   }else{
     const moveTo=g.moveTo.bind(g);
     g.moveTo=(x,y)=>{
       first??=g.getTransform().transformPoint({x,y});
       moveTo(x,y)
     };
   }
   if(pose.matrix)g.setTransform(...pose.matrix);
   g.translate(...origin);
   draw(g,{t,ringT:t,point:pose.point,part(name,paint){
     if(name.startsWith('铃铛')){
       starts.push(first);first=null
     }
     const pen=layer();pen.setTransform(g.getTransform());paint(pen);
     parts[name]=pen.getImageData(0,0,w,h).data;
   }});
   return {parts,starts}
 }
 const opts={seats:[[-15,23],[15,23]],meet:[0,21],pair:'birds'};
 const added=M.withPartners(base,{...opts,bells:1});
 check(added.hasBells===true,'自画枝新增单铃后 hasBells 为真');
 check(M.withPartners({...base,hasBells:true},opts).hasBells===true,'叠加伙伴保留已有 hasBells');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const {parts:idle}=capture(added.makeAccent(),Infinity);
   const draw=added.makeAccent();
   const {parts:movingBell}=capture((g,s)=>draw(g,{...s,ringT:.15}),Infinity);
   check(Object.keys(idle).filter(name=>name.startsWith('铃铛')).some(name=>
     idle[name].some((v,i)=>v!==movingBell[name][i])),'单独 ringT 推动自画枝新增铃铛')
 }
 const reasons=[],gift=mount({...added,onRing:({reason})=>reasons.push(reason)});
 try{
   check(gift.ring()&&gift.count===0&&gift.kiss({id:'plain'})&&
     gift.kiss({id:'heavy',heavy:true})&&gift.count===2&&reasons.join()==='ring,kiss,heavy',
     '自画枝新增铃铛接受单摇、普通吻、重吻并回调原因')
 }finally{gift.destroy()}
 const results=[];
 for(const bells of [1,2])for(const pairScale of [1,1.5,2]){
   const design=M.withPartners(base,{...opts,bells,pairScale});
   const draw=design.makeAccent();
   let unattached=[],worst=0;
   for(const t of [Infinity,.34,design.kissAt,1.5]){
     const {parts,starts}=capture(draw,t);
     if(starts.length!==bells)worst=1;
     for(const p of starts)if(!p||!onInk(p,ink))
       unattached.push(p?[p.x-origin[0],p.y-origin[1]]:null);
     const left=parts['左侧伙伴'],right=parts['右侧伙伴'];
     for(const [name,stamp] of Object.entries(parts))if(name.startsWith('铃铛')){
       let area=0,covered=0;
       for(let i=3;i<stamp.length;i+=4)if(stamp[i]>=80){
         area++;if(left[i]>=80||right[i]>=80)covered++
       }
       worst=Math.max(worst,area?covered/area:1)
     }
   }
   results.push({bells,pairScale,unattached:unattached.slice(0,bells),covered:(worst*100).toFixed(1)+'%',
     ok:unattached.length===0&&worst<.1});
 }
 for(const {ok,...result} of results)check(ok,'自画枝吊铃 '+JSON.stringify(result));

 // Moving branches retain the connection to the chosen ink via its bone.
 const moving=baseRig(base),draw=M.withPartners(base,{...opts,bells:2,pairScale:2}).makeAccent();
 try{
   const before=capture(draw,Infinity,false,moving.pose).starts;
   moving.rig.frame(1/60,{W:0,tilt:0,t:1},1000);
   moving.structure.bones.forEach((b,i)=>{
     if(b.kind==='leaf'||b.kind.startsWith('stem'))moving.rig.kick(i,900,-500)
   });
   moving.rig.frame(1/60,{W:0,tilt:0,t:1.02},1020);
   const after=capture(draw,Infinity,false,moving.pose).starts;
   ink=moving.pixels();
   check(after.length===2&&after.every(p=>p&&onInk(p,ink))&&
     after.some((p,i)=>Math.hypot(p.x-before[i].x,p.y-before[i].y)>2),
     '自画枝运动后吊绳仍随实绘枝叶挂点');
 }finally{moving.rig.destroy()}

 // An arrange sheet can contain ink away from the recipe's branch positions.
 const sheet={form:{arrange({sheet,fruit}){
   sheet(g=>{g.fillRect(-160,104,65,12);g.fillRect(95,104,65,12)});
   fruit(0,96,0,[[0,0]]);
 }},pixel:true};
 const arranged=baseRig(sheet);
 try{
   const draw=M.withPartners(sheet,{...opts,bells:2,pairScale:2}).makeAccent();
   const {starts}=capture(draw,Infinity,true,arranged.pose),ink=arranged.pixels();
   check(starts.length===2&&starts.every(p=>p&&onInk(p,ink)),'自画像素底图两根吊绳有实绘挂点');
 }finally{arranged.rig.destroy()}

 let message='';
 try{
   const empty={form:{arrange({fruit}){fruit(0,270,0,[[0,0]])}}};
   M.withPartners(empty,{...opts,bells:1,pairScale:2})
 }catch(e){message=e.message}
 check(message.includes('withPartners')&&message.includes('bells')&&message.includes('seats'),
   '自画枝无可用挂点时提示调整 bells 或 seats');
}

// This function runs with the gallery source inside the ordinary drawing frame.
function checkGalleryAccent(label,disabled){
 const M=window.Mistletoe,design=window.myDesign,original=design.form.accent;
 const c=M.resolvePalette(design.form,design.colors),calls=[];
 const base={...design,...(disabled?{bell:false}:{}),form:{...design.form,accent(g,state){
   calls.push(state.t);original(g,state)
 }}};
 const opts=label==='withPartners'?{seats:[[-15,23],[15,23]],meet:[0,21]}:{};
 const draw=M[label](base,opts).makeAccent();
 const ctx=document.createElement('canvas').getContext('2d');
 for(const t of [Infinity,design.kissAt])draw(ctx,{t,ringT:t,c});
 const contact=label==='perform'&&matchMedia('(prefers-reduced-motion: reduce)').matches?design.stillAt:design.kissAt;
 const expected=disabled?[]:[Infinity,contact];
 if(calls.join()!==expected.join())
   throw Error('原画笔调用预期 ['+expected.join()+']，实际 ['+calls.join()+']');
}

async function checkWrappedGallery(M,root,composer,check){
 for(const name of ['fox','noel']){
   const source=await Preview.read(name);
   for(const label of ['perform','withPartners'])for(const disabled of name==='noel'?[false,true]:[false]){
     const message=name+' '+label+(disabled?' 尊重 bell:false':' 保留原画笔的休息帧和亲吻帧');
     const design=source+'\n;('+checkGalleryAccent.toString()+')('+JSON.stringify(label)+','+disabled+');';
     let error='';
     const gift=await M.frame({root,composer,design,top:40,snow:0,snowFill:0,touch:false,onError:m=>{error=m}});
     try{check(!!gift,message+(error?' · '+error:''))}
     finally{await gift?.destroy()}
   }
 }
}

window.runEngineChecks=async ({M,root,composer,check,log})=>{
 const mount=opts=>M.mount({root,composer,scale:.82,snow:0,...opts});
 await checkWrappedGallery(M,root,composer,check);
 checkSplitBrush(M,root,check);
 checkPairScale(M,check);
 checkScaledDecorations(M,check);
 checkOwnBells(M,check,mount);
 const S=M.studies;
 const plate=mount({form:{arrange({sheet,fruit}){
   sheet(g=>g.fillRect(-52,20,104,50));fruit(0,96,0,[[0,0],[15,5]])
 }}});
 check(plate.inspect().foliage===false,'一张固定底图加果梗仍会提示枝叶不能分开晃动');plate.destroy();
 const free=mount({form:{arrange({stem,leaf,ribbon,charm,fruit}){
   const b=stem([0,0],[35,56]);
   leaf(b,[35,56],[65,56],g=>g.fillRect(35,51,30,10));
   ribbon(0,[[0,0],[-15,30],[-5,44]],(g,a,b)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()});
   charm(b,[35,56],[35,80],g=>g.fillRect(30,66,10,14));
   fruit(32,40,0,[[0,0]],6,b)
 }},ground(g,{part,t}){
   part('小件',p=>p.fillRect(-25,212,10,12));
   if(t===1)g.fillRect(169,261,12,12)
 }});
 const actual=free.inspect(),box=actual.size;
 check(actual.moving===8&&actual.stems===1&&actual.leaves===1&&actual.foliage&&
   free.rig.state.filter(b=>b.k==='tail').length===4,'一笔枝分两节，两段飘带分四节，叶和挂件各有挂点');
 check(box.shrunk&&box.height<=118&&box.width<=148&&box.scale<=118/273&&box.parts.some(p=>p.name==='小件'&&p.w<12),'伙伴与亲吻动作都纳入外框，按缩放后的小件尺寸检查');
 check(free.rig.touch(195,40)&&free.count===1,'真尺寸点击落果');free.destroy();
 const thin=mount({form:{},bow:false,leafShape:'pointed',plant({stem,leaf,berries}){
   const main=stem([0,0],[0,26],5);
   for(const s of [-1,1]){
     const b=stem([0,26],[50*s,70],4,main);
     for(const deg of [-32,12,72])leaf(b,s<0?180-deg:deg,36,10);
     berries(b,3)
   }
 }});
 check(!thin.inspect().warnings.length,'细枝和刻意留白可以独立成立');thin.destroy();
 for(const shape of ['bunch','spray','pin','ring']){
   const counts=[.4,1,1.3].map(density=>M.gather({shape,density}).layout.leaves.length);
   check(counts[0]<counts[1]&&counts[1]<counts[2],shape+' · 疏、中、密的叶片数 '+counts.join(' / '));
 }
 const pin=M.gather({shape:'pin'});
 check(pin.layout.berries.length===1,'胸针留一颗可落的果');
 const scene=M.perform(pin,{kissAt:1.2,stillAt:1.5,duration:4.8});
 check(scene.kissAt===1.2&&scene.stillAt===1.5&&scene.duration===4.8,'碰面、留影、收尾可分开设置');
 const winter={palette:'ice',leafShape:'pointed',berry:'frost',bells:2,bellColor:'#A3DFFF',pair:'penguins'};
 let chimes=0;
 const blue=mount({...M.gather(winter),onRing(){chimes++}});
 check(!blue.inspect().warnings.length&&blue.invite()&&blue.ring()&&chimes===2&&blue.count===1,'双铃只响一次，单独摇铃不落果');
 blue.destroy();
 const reasons=[], dotPart=g=>g.fillRect(0,0,1,1);
 const measured=mount({...M.gather({bells:1,charms:[dotPart],pair:['cats',dotPart]}),
   onRing:({reason})=>reasons.push(reason)});
 const sizes=Object.fromEntries(measured.inspect().size.parts.map(({name,w,h})=>[name,Math.min(w,h)]));
 check(Object.keys(sizes).length===4&&sizes['左侧伙伴']>sizes['右侧伙伴']&&sizes['右侧伙伴']<12&&
   sizes['吊饰 2']<12&&sizes['铃铛 1']>sizes['吊饰 2'],'配方逐件量左右伙伴、铃与小吊饰');
 check(measured.kiss({id:'heavy',heavy:true})&&measured.kiss({id:'kiss'})&&measured.invite()&&
   measured.ring()&&reasons.join()==='heavy,kiss,touch,ring'&&measured.count===3,'重吻、普通吻、碰枝和单独摇铃带原因');
 measured.destroy();
 check(M.withPartners({form:'sprig',pair:true},{seats:[[-12,26],[12,26]]}).pair===true,'叠加配方伙伴时保留双兔款（examples/sea-pair.js）');
 const single=mount(M.gather({...winter,pair:false,tie:false}));
 check(single.ring()&&single.count===0,'没有伙伴和蝴蝶结也能挂铃');single.destroy();
 const stamp=M.mini(['.X.','XXX','.X.'],{X:'#F67E42'});
 const other=mount(M.gather({charms:[stamp,'drop'],pair:['rabbits',stamp],leafShape:'round'}));
 check(other.invite()&&!other.ring(),'自画吊饰和混搭伙伴独立于铃铛');other.destroy();
 const openRing=mount(M.gather({shape:'ring',leafShape:'slim',flowers:[],pair:false}));
 check(!openRing.inspect().warnings.length,'花环的留白不触发补枝提示');openRing.destroy();
 for(const [name,fn] of Object.entries(S)){
   const sample=()=>{const d=fn({seed:87});
     if(name==='texture'){let buf=new Uint8ClampedArray(256);for(let i=0;i<256;i+=4)d.light(buf,i);return JSON.stringify([...buf])}
     if(name==='layout')return JSON.stringify(d.rig.bones);
     return d.svg||JSON.stringify(d)};
   const one=sample();check(one===sample()&&!one.includes('NaN')&&one.length>8,name+' 可重复');
 }
 const list=[...Object.keys(M.forms).map(form=>({form,pair:form==='sprig'})),paperBoat,M.kittens,M.gather(),M.gather({shape:'ring',pair:'birds',style:'pixel'}),...Object.values(variations),...Object.values(M.rings),
    ...Object.values(seven).flatMap(o=>['print','pixel'].map(style=>M.gather({...o,style})))];
 for(const [i,opts] of list.entries()){
    const drops=[];const d=mount({...opts,onDrop:e=>drops.push(e)}),N=d.onBranch;
    check((!opts.layout||N===opts.layout.berries.length*3)&&N>0&&d.kiss({id:12})&&!d.kiss({id:'12'})&&!d.kiss({id:13,history:true})&&!d.kiss({})&&
      d.onBranch===N-1&&d.count===1&&drops.length===1,'造型 '+(i+1)+' 落果、计数、去重与回放');
    d.destroy();
 }
 const a1=M.gather(),a2=M.gather({style:'pixel',palette:'fig',berry:'ruby'});
 check(JSON.stringify(a1.layout)===JSON.stringify(a2.layout),'改颜色和画法都保留花位、果位和落脚点');
 check(Object.keys(M.cards).length===29&&Object.keys(M.cards).every(palette=>M.gather({palette}).layout.berries.length>0),'29 张色卡可用');
 const padded=M.mini(['.A.','..A.','A..'],{A:'#ABCDEF'});
 check(typeof padded==='function','仅修正多出的一格末尾透明点');
 const sketch=M.mini(['.AA..','ABBAA','.AAA.'],{A:'#285574',B:'#FF8855'});
 const tiny=mount(M.gather({pair:sketch,flowers:[sketch],tie:false}));
 check(tiny.invite()&&tiny.count===1,'自画小图可用于花材与双人挂件');tiny.destroy();
 for(const style of ['pixel','print']){
   const z=mount(M.gather({style,shape:'ring',pair:'birds'}));
   check(!z.rig.touch(195,40+124*z.inspect().size.scale)&&z.rig.touch(195,40),style+' 环心空处穿透，结心可触');
   z.destroy()
 }
 for(const [shape,recipe] of Object.entries(seven)){
   const stroke=M.gather({...recipe,style:'print'}),same=M.gather({...recipe,style:'pixel',colors:{shine:'#FAF2D5'}});
   check(JSON.stringify(stroke.layout)===JSON.stringify(same.layout),shape+' 两种画法的结构一致');
   const marks=[],bottoms=[],tops=[],test=M.gather({...recipe,flowers:[sketch],repeat:false,heart:false,
     pair(g,state){marks.push([state.side,state.contact,...g.getTransform().toFloat64Array()])},
     under(g,state){bottoms.push([state.side,state.contact,...g.getTransform().toFloat64Array()])},
     over(g,state){tops.push([state.side,state.contact,...g.getTransform().toFloat64Array()])}});
   const ctx=document.createElement('canvas').getContext('2d'),draw=test.makeAccent();
   for(const t of [Infinity,0,.23,.67,.92,1.3,1.96]){
    ctx.save();draw(ctx,{t});ctx.restore()
   }
   check(test.layout.flowers.length===1&&marks.length===14&&marks.some(x=>x[1])&&
     JSON.stringify(marks)===JSON.stringify(bottoms)&&JSON.stringify(marks)===JSON.stringify(tops)&&JSON.stringify(marks.slice(0,2))===JSON.stringify(marks.slice(-2)),
     shape+' 角色与配饰共用坐标、动作复位、花材不自动补齐')
 }
 for(const shape of ['ring','bough','letter','heart']){
  const sample=M.gather({...seven[shape],style:'print',pair(g,st){poses.push([st.side,g.getTransform().e,g.getTransform().f])}});
  const draw=sample.makeAccent(),ctx=document.createElement('canvas').getContext('2d');
  let poses=[];
  const pose=t=>{poses=[];ctx.save();draw(ctx,{t});ctx.restore();return poses};
  const rest=pose(Infinity),near=pose(.34),again=pose(0),kiss=pose(.66),end=pose(2.2);
  check(Math.abs(kiss[1][1]-kiss[0][1]-64)<.01&&Math.abs(kiss[0][2]-kiss[1][2])<.01&&
    JSON.stringify(rest)===JSON.stringify(end)&&JSON.stringify(near)===JSON.stringify(again),shape+' 接点、复点与回位');
 }
 let caught=0;
 for(const f of [()=>M.gather({density:0}),()=>M.perform(pin,{duration:.1}),()=>M.gather({shape:'??'}),()=>M.gather({motion:'peek'}),()=>M.gather({tips:[NaN,8]}),()=>M.mini(['AA','AAA','AA'],{A:'#AAAAAA'}),()=>M.gather({pair:false,under(){}}),()=>M.gather({flowers:['missing']}),()=>M.mini(['XX','X'],{}),()=>M.mini(['X'],{}),()=>M.gather({seed:NaN}),()=>M.gather({flowres:[]}),()=>M.gather({colors:{ink:'red'}}),()=>M.gather({perch:'wrong'}),()=>M.gather({over:()=>{},pair:false}),()=>M.gather({repeat:1})]){
   try{f()}catch{caught++}
 }
 check(caught===16,'配方拼错、缺色与不齐的格子在绘制前报错');
 const wreath=mount({form:'citrus'});
 const sky=root.querySelector('.mt-sky');
 check(sky.clientWidth===root.clientWidth&&sky.clientHeight===root.clientHeight,'落果画布与可见区域等大');
 check(!wreath.rig.touch(195,40+109*wreath.inspect().size.scale)&&wreath.count===0&&wreath.rig.touch(195,40)&&wreath.count===1,'花环中心穿透，枝叶命中');
 wreath.destroy();
 let rings=0;
 const bunch=mount({form:'bouquet',onRing(){rings++}});
 check(bunch.invite()&&rings===1&&bunch.ring()&&rings===2&&bunch.count===1,'花束亲吻摇铃，单摇不计数');
 bunch.destroy();
 const bare=mount({form:'bouquet',bell:false});
 check(!bare.ring()&&bare.invite()&&bare.count===1,'无铃花束仍可落果');
 bare.destroy();
 const a=mount({form:'globe'}),d=mount({form:'sprig',pair:true});
 check(d.rig.touch(195,40)&&d.count===1&&!d.rig.touch(2,380)&&a.count===0,'触碰命中、留白和双实例隔离');
 a.destroy();d.destroy();
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 // Start the animation on a fresh frame after the synchronous drawing checks.
 await new Promise(resolve=>requestAnimationFrame(resolve));
 const key='winter-test-'+Date.now();
 let v=mount({...variations.stars,storeKey:key});
 v.kiss({id:'trial'});
 // The physics loop caps each step at 33 ms. Count simulated time on slow screens.
 async function until(predicate,seconds){
   let last=performance.now(),elapsed=0;
   while(!predicate() && elapsed<seconds){
     const now=await new Promise(resolve=>requestAnimationFrame(resolve));
     elapsed+=Math.min(.033,Math.max(0,(now-last)/1000));
     last=now;
   }
 }
 await until(()=>v.motion.debug.settled===1,10);
 check(v.motion.debug.settled===1,'星果到达雪面');
 v.destroy();
 let storage=false;
 try{storage=!!localStorage.getItem(key+'.package.star-1')}catch{}
 if(storage){
   const next=mount({...variations.stars,storeKey:key});
   check(next.count===1&&next.motion.debug.settled===1&&!next.kiss({id:'trial'}),'存储恢复与跨加载去重');
   next.destroy();
   for(const k of Object.keys(localStorage))if(k.startsWith(key+'.'))localStorage.removeItem(k);
 }else log('跳过存储检查，当前环境未写入');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const width=composer.clientWidth;
   let saved=JSON.stringify({w:width,b:[[width/2,0,6,0,'pushed'],[width/2+14,0,6,0,'neighbor']],c:2});
   const storage={getItem:()=>saved,setItem(key,value){if(key==='nudge-test')saved=value}};
   const openPile=()=>mount({form:'sprig',storeKey:'nudge-test',storage});
   let pile=openPile();
   const center=id=>pile.motion.nudgeCircles().find(circle=>circle[0]===id)?.slice(1,3);
   const before=center('neighbor'),[x,y]=center('pushed');
   pile.motion.setParam('nudgeRoll',14);
   check(pile.motion.nudgeAt(x-4,y),'摸雪果命中');
   await until(()=>Math.abs(center('neighbor')[0]-before[0])>1,1);
   pile.motion.save();
   const [savedX,savedY]=JSON.parse(saved).b.find(row=>row[4]==='neighbor');
   const target=[savedX+composer.offsetLeft,savedY+composer.offsetTop];
   check(Math.abs(target[0]-before[0])>1,'雪果重排保存被挤动的邻果');
   pile.destroy();pile=openPile();
   const after=center('neighbor');
   check(pile.count===2&&Math.hypot(after[0]-target[0],after[1]-target[1])<1e-8,'重开后邻果保持新位置');
   pile.destroy();
 }
 const g=mount({form:'globe',regrow:.35});
 for(let i=0;i<6;i++)g.invite();
 await until(()=>g.onBranch>3,3);
 check(g.onBranch>3&&g.count===6,'少于或等于三分之一时回长');
 g.destroy();check(root.querySelectorAll('canvas').length===0,'卸载后无残留画布');
 if(new URLSearchParams(location.search).has('full')){
   const mayReduce=(e,pair,pairScale,flowers)=>pairScale>1&&pair&&flowers.length&&
     /^(第 \d+ 件花材超出这款轮廓的可用位置|这款轮廓和花材组合没有足够的空果位)，放大的伙伴占了花(?:果)?位，可以调小 pairScale 或少指定几朵花$/.test(e.message);
   let total=0,scaled=0,crowded=0;
   for(const shape of Object.keys(seven))for(const pair of ['bees','birds',false])
   for(const tie of ['velvet','check','cord','tails',false]){
     await delay(0);
     for(const berry of ['pearl','ruby','blueberry'])
     for(const flowers of [[],['daisy'],['star'],['plum'],['lemon'],['lemon','daisy','daisy'],['star','plum','daisy'],['star','lemon','plum','daisy']])
     for(const seed of [1,24,834612])for(const pairScale of [1,1.5,2]){
       const opt={shape,pair,tie,flowers,seed,berry,style:seed===24?"pixel":"print",...(pairScale===1?{}:{pairScale})};
       let layout;
       try{layout=M.gather(opt).layout}catch(e){
         if(mayReduce(e,pair,pairScale,flowers)){
           crowded++;continue
         }
         throw e
       }
       const {flowers:placed,berries,leaves,seats,meet,lift}=layout;
       const circles=[...placed,...berries.map(([x,y])=>[x,y,5])];
       function verify(ok){if(!ok)throw Error('花材排布异常 '+JSON.stringify(opt))}
       verify(placed.length>=flowers.length&&berries.length>=2&&leaves.length>0);
       for(const [i,[x,y,r]] of circles.entries()){
         verify(Math.abs(x)+r<46&&y+r<71&&y-r>-13);
         if(shape==='ring')verify(Math.hypot(x,y-31)>=17+r);
         if(shape==='letter')verify(y+r<=33);
         if(pair)for(const [u,v] of seats)verify(Math.hypot(x-u,y-v)>=8.6+r);
         if(pair)verify(Math.hypot(x-meet[0],y-meet[1]+10)>=4.3+r);
         for(const [a,b,k] of circles.slice(0,i))verify(Math.hypot(x-a,y-b)>=r+k);
       }
       if(pairScale===1)total++;else scaled++;
     }
   }
   check(total===7560,total+' 组配方的边界、留白、花果间距和最低果量');
   check(scaled+crowded===15120,scaled+' 组放大配方通过，'+crowded+' 组拥挤配方有明确调整提示');
   let custom=0,scaledCharms=0,crowdedCharms=0;
   for(const shape of Object.keys(seven))for(const pair of ['penguins',false])for(const tie of ['velvet','check','cord','tails',false]){
     await delay(0);
     for(const bells of [1,2])
     for(const flowers of [[],['daisy'],['star'],['plum'],['lemon'],['lemon','daisy','daisy'],['star','plum','daisy'],['star','lemon','plum','daisy']])
     for(const seed of [1,24,834612])for(const pairScale of [1,1.5,2]){
       const opt={...winter,shape,pair,tie,flowers,seed,bells,...(pairScale===1?{}:{pairScale}),leafShape:({1:'pointed',24:'slim',834612:'round'})[seed]};
       let L;
       try{L=M.gather(opt).layout}catch(e){
         if(mayReduce(e,pair,pairScale,flowers)){
           crowdedCharms++;continue
         }
         throw e
       }
       const marks=[...L.flowers,...L.berries.map(([x,y])=>[x,y,5])];
       if(L.charms.length!==bells||L.berries.length<2||L.flowers.length<flowers.length||
          L.charms.some(([x,y])=>marks.some(([a,b,r])=>Math.hypot(x-a,y-b)<7.2+r)||
           pair&&L.seats.some(([u,v])=>Math.hypot(x-u,y-v)<14)))
         throw Error('吊饰与花果或伙伴冲突 '+JSON.stringify(opt));
       if(pairScale===1)custom++;else scaledCharms++
     }
   }
   check(custom===3360,custom+' 组单铃与双铃的花果、落脚点和数量');
   check(scaledCharms+crowdedCharms===6720,scaledCharms+' 组放大单铃与双铃通过，'+crowdedCharms+' 组拥挤配方有明确调整提示');
 }
 const book=M.season({start:'2026-12-14'});
 const design={form:'sprig',pair:true};
 const gift=mount({...design,onDrop:book.onDrop,onRing:book.onRing});
 gift.invite();gift.kiss({id:'new',heavy:true});gift.kiss({id:'new'});gift.kiss({id:'old',history:true});gift.ring();
 const record=book.snapshot('2027-01-06');
 check(record.mine===1&&record.theirs===1&&record.bells===2&&gift.count===2,'双方来源、铃、回声去重');
 const clock=[];
 const card=M.openCard({design:{...design,accent(g,{t,ringT}){if(Number.isFinite(t))clock.push(ringT)}},record});
 check(await card.ready,'印制正反面');
 check(clock.at(-1)===.72,'纪念卡留影帧传递 ringT');
 const face=id=>card.host.shadowRoot.getElementById(id);
 face('replay').click();face('flip').click();
 check(face('verso').getAttribute('aria-label').includes('24 天')&&face('verso').width===1350&&face('verso').height===1992,'跨年含首尾、背面尺寸');
 face('close').click();
 check(!card.host.isConnected&&gift.count===2&&JSON.stringify(book.snapshot('2027-01-06'))===JSON.stringify(record),'重播、翻面、关闭不改变记录');
 gift.destroy();

};
