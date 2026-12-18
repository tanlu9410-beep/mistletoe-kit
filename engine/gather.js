// Nine evergreen structures. Units in the drawing are cells, four drawing units each.
// All decorations are made here. No external images, fonts or dependencies.
((M)=>{
'use strict';
const U=4, TAU=2*Math.PI, {cos,sin,hypot,round}=Math;
const inks={
  ice:['#132D55','#164778','#2478A6','#63B5D7','#D6F7FF','#2852A3','#86C7FA','#F1FCFF'],
  lake:['#243854','#175652','#20806A','#4DAF79','#B9DC78','#244390','#4576CC','#95CAFF'],
  wine:['#362C47','#194547','#236358','#589469','#B3D57E','#922348','#DC3650','#FF9476'],
  fig:['#36264B','#313A57','#396675','#629A8E','#B8D593','#65376E','#AB5688','#F7ADA7']
};
// Screen values of the printed ink pairs. See guide/6-color.md.
const cards={
 redblue:{label:'红蓝',bg:'#90C1D3',paper:'#F3EBDC',gold:'#E6A82C',paint:["#103254","#065886","#2879B5","#45ABD9","#99CADA","#960026","#E64A53","#ED9C99"]},
 navyorange:{label:'藏青橙',bg:'#AEB3BD',paper:'#F3EBDC',gold:'#E6A82C',paint:["#1B1F3A","#334261","#4C618E","#7C8CAC","#B5BAC3","#9B3500","#F36429","#F3A984"]},
 tealorange:{label:'青橙',bg:'#90C6BD',paper:'#F3EBDC',gold:'#E4916A',paint:["#113743","#06605F","#2B8288","#44B4AE","#98CEC4","#9B3500","#F36429","#F3A984"]},
 greenred:{label:'松绿红',bg:'#AEBDAB',paper:'#F3EBDC',gold:'#AA8146',paint:["#1F2C31","#335343","#4D7567","#7CA089","#B5C4B1","#960026","#E64A53","#ED9C99"]},
 tealpink:{label:'青粉',bg:'#92CDCA',paper:'#F6F3EC',gold:'#EEDA27',paint:["#133948","#056366","#2F868B","#3FB7B7","#97D4D0","#A10069","#F645A3","#F69EC8"]},
 bluecoral:{label:'中蓝珊瑚',bg:'#A9B3C9',paper:'#F3EBDC',gold:'#E6A82C',paint:["#171E42","#2A4072","#3F5FA3","#728BC2","#B0B9CE","#A6494E","#F3837D","#F3B8AD"]},
 purpleyellow:{label:'紫黄',bg:'#C5B3C7',paper:'#F3EBDC',gold:'#EABC61',paint:["#34284C","#5C4677","#7B64A6","#AE90C4","#CFBCD0","#8E6200","#F3A70F","#F3CA78"]},
 cornflowercrimson:{label:'浅蓝绯红',bg:'#B9D7EC',paper:'#F6F3EC',gold:'#E9AD2F',paint:["#21385A","#4B82B2","#6BA6DA","#8FCCFA","#C0DFF3","#901A16","#DC594A","#E9A89D"]},
 skyorange:{label:'天空蓝·暖橘',bg:'#B4D2DB',paper:'#F3EBDC',gold:'#ECCE6C',paint:["#213956","#4A85A7","#66A8D5","#8FCFEB","#BFDCE4","#915226","#DA8C58","#E7BC9B"]},
 jaderose:{label:'翠绿·玫红',bg:'#9FE1AC',paper:'#F3EBDC',gold:'#E2768F',paint:["#09432D","#119647","#40BB6E","#5CE38B","#A4E7B2","#980042","#F3386E","#F393A6"]},
 indigoyellow:{label:'靛蓝紫·鹅黄',bg:'#C0B3E1',paper:'#F3EBDC',gold:'#EED68E',paint:["#352D68","#5647AB","#7168DD","#A895FB","#CCBEEC","#806A00","#F3CE58","#F3DD9B"]},
 cyanstrawberry:{label:'青蓝·草莓红',bg:'#8BDBD7',paper:'#F3EBDC',gold:'#ECCE6C',paint:["#003F4F","#008E98","#35B2C6","#36DDE2","#91E4DF","#A10018","#F34C47","#F39D93"]},
 lakesunset:{label:'湖蓝·落日橙',bg:'#96DBD7',paper:'#F3EBDC',gold:'#E7A476',paint:["#013F4F","#008E97","#39B2C5","#4CDCDF","#9CE3DE","#A24B00","#F38139","#F3B78C"]},
 lavenderhoney:{label:'薰衣草·蜂蜜黄',bg:'#DDBDD8',paper:'#F3EBDC',gold:'#EDCE79',paint:["#442B56","#9866A9","#B789D9","#E4AEEE","#EBCBE5","#836800","#F3C236","#F3D78B"]},
 peacockpeach:{label:'孔雀蓝·桃桃橙',bg:'#8CD8D9',paper:'#F3EBDC',gold:'#EAC14F',paint:["#003E53","#008DA0","#3AB0CF","#3DDCEA","#94E3E3","#955A4B","#F3A68C","#F3C9B5"]},
 pinepumpkin:{label:'青松绿·南瓜橙',bg:'#8DD4C6',paper:'#F3EBDC',gold:'#EAC14F',paint:["#083F48","#038179","#36A5A4","#48D9CA","#9AE2D3","#A13000","#F3673A","#F3AA8D"]},
 magentalime:{label:'品红·嫩黄绿',bg:'#F8A5B4',paper:'#F3EBDC',gold:'#CDD874',paint:["#5D1C3B","#BF345A","#E65987","#FF9FB5","#F9C3C8","#627600","#BCD62E","#D8E187"]},
 baycream:{label:'海湾蓝·奶油黄纸',bg:'#FFFCB9',paper:'#F6F3EC',gold:'#59A6C8',paint:["#0B3A62","#0472AE","#3695D6","#54C8FF","#A2DDF6","#004D77","#008BCD","#7DC0DD"]},
 citrusvanilla:{label:'柑橘橙·香草黄纸',bg:'#FFF3BF',paper:'#F6F3EC',gold:'#E68D6F',paint:["#601F1D","#D4461F","#F97048","#FFAD91","#FBCFBD","#9D2C00","#F65A28","#F6A88C"]},
 peacocksakura:{label:'孔雀绿·樱花粉',bg:'#8ED4BA',paper:'#F3EBDC',gold:'#EBB7BB',paint:["#0B4040","#038063","#35A48A","#47D8B2","#9AE1C6","#97536D","#F29CAD","#F3C4C5"]},
 leafivory:{label:'新叶绿·米白纸',bg:'#FCFFE7',paper:'#F6F3EC',gold:'#96C095',paint:["#233F2F","#4D8F50","#6EB375","#92D994","#C2E5BE","#277033","#63B068","#AED2AB"]},
 pomelocandy:{label:'青柚绿·棉花糖粉',bg:'#FCD8E1',paper:'#F6F3EC',gold:'#D6EFAE',paint:["#4A2C43","#A7677F","#C58CA8","#EEAFC6","#F2D0D8","#527A0E","#C4F384","#DEF3B9"]},
 glaciercoral:{label:'冰川蓝·珊瑚红',bg:'#C9E7F2',paper:'#F6F3EC',gold:'#DB868E',paint:["#213A53","#4A86A3","#6EA8C9","#92CEE7","#C2E0E9","#96022E","#E44E60","#EDA2A7"]},
 azuresprout:{label:'碧空蓝·嫩芽绿',bg:'#91D8F8',paper:'#F6F3EC',gold:'#DCF0C0',paint:["#023966","#0884CA","#3FA8F1","#78D0FF","#B4E1F6","#567836","#CDF3A2","#E2F3C8"]},
 emeraldsun:{label:'翡翠绿·向日葵黄',bg:'#94C5A9',paper:'#F3EBDC',gold:'#EDCF75',paint:["#0F3131","#095B3E","#2B7E5F","#47AE86","#9ACBAF","#816900","#F3C42E","#F3D887"]},
 cornflowerpomelo:{label:'矢车菊蓝·青柚绿',bg:'#CDE0F4',paper:'#F6F3EC',gold:'#D6EFAE',paint:["#283758","#5B7FAE","#7CA3D4","#A2C8F2","#CADDEF","#527A0E","#C4F384","#DEF3B9"]},
 plumoat:{label:'梅子紫·燕麦灰纸',bg:'#D5D0C4',paper:'#F6F3EC',gold:'#8D6474',paint:["#30172F","#632E45","#8B4967","#B97391","#D6B0BD","#4B0A2D","#692143","#B18C99"]},
 terracottamustard:{label:'赤陶红·芥末黄',bg:'#D4A395',paper:'#F3EBDC',gold:'#D9BD74',paint:["#36151F","#6E2921","#97463C","#C87062","#DDAB9D","#846800","#D6AA31","#E5CB88"]},
 bricklinen:{label:'砖红·亚麻米纸',bg:'#D7C8A2',paper:'#F6F3EC',gold:'#AE7471',paint:["#421D29","#7E2F2D","#A74D4A","#D87875","#E6B3AE","#540009","#9D3836","#CA9793"]},
};
for(const [key,c] of Object.entries(cards)){inks[key]=Object.freeze(c.paint);Object.freeze(c)}
M.cards=Object.freeze(cards);
const fruitInk={
  frost:['#29597F','#A7D8EC','#F0FBFF','#FFFFFF'],
  blueberry:['#202B5D','#394997','#6878D7','#A4D5FF'],
  ruby:['#781A3E','#C62448','#FF5144','#FFD893'],
  pearl:['#916173','#E6AF99','#FFF2C8','#FFFFFF']
};
function cell(pal,ctx,rows,x,y){
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const k=rows[j][i];if(k==='.')continue;
   ctx.fillStyle=pal[k];ctx.fillRect(x+i,y+j,1,1)
 }
}
// A tiny custom stamp can be the only art the author supplies.
function mini(rows,colors){
 if(!Array.isArray(rows)||!rows.length||rows.length>20||Array.from(rows).some(s=>typeof s!=='string'))
   throw Error('小图需要等宽的字符行，最多 24 列、20 行');
 // Only repair one extra transparent cell when the other rows agree.
 const w=Math.min(...rows.map(s=>s.length));
 if(rows.length>2&&rows.filter(s=>s.length!==w).length===1)
   rows=rows.map(s=>s.length===w+1&&s.endsWith('.')?s.slice(0,w):s);
 const bad=rows.findIndex(s=>s.length!==w||s.length>24);
 if(bad>=0)throw Error('小图第 '+(bad+1)+' 行有 '+rows[bad].length+' 格，预期 '+Math.min(w,24)+' 格');
 const keys=new Set(rows.join('').replaceAll('.',''));
 if(!keys.size)throw Error('小图至少需要一格不透明的图案');
 for(const k of keys)if(!/^#[a-f0-9]{6}$/i.test(colors?.[k]))throw Error('字符 '+k+' 缺少有效的六位色值');
 const copy=rows.slice(),pal={...colors};
 const right=Math.max(...copy.map(s=>s.replace(/\.+$/,'').length));
 const foot=copy.findLastIndex(s=>/[^.]/.test(s))+1;
 return (g,{size})=>{
   const w=copy[0].length,h=copy.length;
   const k=size?Math.min(size/w,size/h):Math.min(16/w,12/h);
   g.scale(k,k);cell(pal,g,copy,size?-w/2:8/k-right,size?-h/2:5/k-foot)
 }
}
const animals=['bees','birds','penguins','cats','rabbits'];
const isAnimal=x=>animals.includes(x)||typeof x==='function';
const hex=x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x);
function clean(raw={}){
 const defaults={shape:'bunch',style:'print',palette:'lake',berry:'blueberry',tie:'check',pair:'bees',
   density:1,leafShape:'classic',charms:[],bells:0,bellColor:'#FFBF41',
   flowers:['lemon','daisy','daisy'],seed:714,repeat:true,perch:'leaf',colors:{},heart:true,over:null,under:null,motion:'flight',kissAt:.72,tips:[8,8],pairScale:1};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw TypeError('gather 需要一个配方对象');
 const f={...defaults,...raw};
 if(!Number.isFinite(f.density)||f.density<.15||f.density>1.5)throw Error('density 范围为 0.15 至 1.5');
 if(!Number.isFinite(f.pairScale)||f.pairScale<1||f.pairScale>2)throw Error('pairScale 范围为 1 至 2');
 if(['pin','spray'].includes(f.shape)){
   f.flowers=raw.flowers??[];f.tie=raw.tie??false;f.berry=raw.berry??'pearl';
   f.pair=raw.pair??(f.shape==='pin'?'cats':'birds')
 }
 if(typeof f.motion==='function'&&raw.heart===undefined)f.heart=false;
 for(const key of Object.keys(raw))if(!Object.hasOwn(defaults,key))throw Error('未知选项 '+key+'，可用 '+Object.keys(defaults).join(' / '));
 for(const [key,allowed] of Object.entries({shape:Object.keys(silhouettes),style:['pixel','print'],palette:Object.keys(inks),
  berry:Object.keys(fruitInk),tie:['check','velvet','cord','tails',false],perch:['leaf','daisy','plum','star',false],repeat:[true,false],heart:[true,false],leafShape:['classic','pointed','round','slim']})){
  if(['leafShape','tie','perch'].includes(key)&&typeof f[key]==='function')continue;
  if(!allowed.includes(f[key]))throw Error(key+' 可选 '+allowed.join(' / '))
 }
 if(Array.isArray(f.pair)){
   if(f.pair.length!==2||!Array.from(f.pair).every(isAnimal))throw Error('pair 数组需要左右各一位伙伴，可用 '+animals.join(' / ')+' 或 mini 小图');
   f.pair=f.pair.slice()
 }else if(f.pair!==false&&!isAnimal(f.pair))throw Error('pair 可选 '+animals.join(' / ')+' / false，其他角色用 Mistletoe.mini 或绘图函数');
 if(!Number.isInteger(f.bells)||f.bells<0||f.bells>2||!hex(f.bellColor))throw Error('bells 可用 0、1 或 2，bellColor 需要六位色值');
 if(!Array.isArray(f.charms)||f.charms.length+f.bells>2)throw Error('charms 和 bells 共留两处吊位，其余小图可放进 flowers');
 f.charms=[...Array(f.bells).fill('bell'),...f.charms];
 if(!f.charms.every(k=>['bell','star','drop'].includes(k)||typeof k==='function'))
   throw Error('charms 可用 bell / star / drop 或 Mistletoe.mini 小图');
 if(!Number.isFinite(f.kissAt)||f.kissAt<.1||f.kissAt>10)throw Error('kissAt 范围为 0.1 到 10 秒');
 if(typeof f.motion!=='function'&&!['flight','bend','swing','peek'].includes(f.motion))throw Error('motion 可选 flight / bend / swing / peek');
 if(f.motion!=='flight'&&!f.pair)throw Error('动作需要两位伙伴');
 if(f.motion==='swing'&&f.shape!=='bough'||f.motion==='peek'&&f.shape!=='letter'||f.motion==='bend'&&!['ring','heart'].includes(f.shape))
   throw Error('bend 搭配 ring 或 heart，swing 搭配 bough，peek 搭配 letter');
 if(!Array.isArray(f.tips)||f.tips.length!==2||Array.from(f.tips).some(x=>!Number.isFinite(x)||x<2||x>8))
   throw Error('tips 是左右伙伴朝右画时鼻尖的横坐标，范围 2 到 8');
 f.tips=f.tips.slice();
 if(f.under!==null&&(typeof f.under!=='function'||!f.pair))throw Error('under 需要一个绘图函数和一对伙伴');
 if(f.over!==null&&(typeof f.over!=='function'||!f.pair))throw Error('over 需要一个绘图函数和一对伙伴');
 if(!f.colors||typeof f.colors!=='object'||Array.isArray(f.colors))throw Error('colors 应为颜色对象');
 const roles=['ink','deep','green','jade','lime','dark','ribbon','shine'];
 for(const [k,v] of Object.entries(f.colors)){
   if(!roles.includes(k)||typeof v!=='string'||!/^#[a-f0-9]{6}$/i.test(v))throw Error('颜色 '+k+' 需要使用 '+roles.join(' / ')+' 中的字段和六位色值')
 }
 f.paint=roles.map((k,i)=>f.colors[k]??inks[f.palette][i]);
 if(!Array.isArray(f.flowers))throw Error('flowers 是数组，可填 daisy、lemon、star、plum 或绘图函数');
 if(f.flowers.length>10)throw Error('flowers 超过十个指定花位');
 for(const flower of f.flowers)if(!['daisy','lemon','star','plum'].includes(flower)&&typeof flower!=='function')
    throw Error('未识别的花材 '+String(flower)+'，可用 daisy、lemon、star、plum 或绘图函数');
 if(!Number.isSafeInteger(f.seed)||f.seed<1||f.seed>2147483646)throw Error('seed 取 1 至 2147483646 的整数');
 f.flowers=Array.from(f.flowers);
 return f
}
// One coordinate system for the stems, the two resting places and the kiss.
// A branch may run behind a character. Foreground flowers and fruit may not.
const silhouettes={
 pin:     {seats:[[-12,8],[12,8]],meet:[0,5],lift:1},
 spray:   {seats:[[-16,21],[18,36]],meet:[1,26],lift:4},
 bunch:   {seats:[[-15,41],[15,41]],meet:[0,39],lift:3},
 bough:   {seats:[[-17,29],[17,29]],meet:[0,29],lift:2},
 ring:    {seats:[[-16,32],[16,32]],meet:[0,32],lift:3},
 crescent:{seats:[[-6,37],[22,37]],meet:[8,37],lift:2},
 heart:   {seats:[[-13,30],[13,30]],meet:[0,30],lift:2},
 ball:    {seats:[[-15,37],[15,37]],meet:[0,37],lift:3},
 letter:  {seats:[[-14,46],[14,46]],meet:[0,46],lift:3}
};
function partnerFoot(f,i){
 const kind=Array.isArray(f.pair)?f.pair[i]:f.pair,px=f.style==='pixel';
 if(typeof kind==='function'){
   if(f.pairScale===1)return 5;
   // One resting sample, at sub-cell resolution, with the same clip as the artwork.
   const resolution=16,tile=document.createElement('canvas');
   tile.width=16*resolution;tile.height=15*resolution;
   const g=tile.getContext('2d',{willReadFrequently:true});
   g.scale(resolution,resolution);g.translate(8,8);
   companion(g,px,f.paint,kind,0,false,i?1:-1,Infinity);
   const ink=g.getImageData(0,0,tile.width,tile.height).data;
   for(let j=ink.length-1;j>=3;j-=4)if(ink[j]>=80)
     return (Math.floor((j>>2)/tile.width)+1)/resolution-8;
   return 5
 }
 if(px)return kind==='penguins'?7:6;
 return kind==='penguins'?5.92:['cats','rabbits'].includes(kind)?5.85:5.01
}
// All standard hanging anchors use integer grid coordinates. The search order
// is independent of palette, seed and recipe, so it only needs sorting once.
let hangingOffsets;
const ownHangerError='自画枝没有合适的吊件挂点，可以调整 withPartners 的 bells、charms 或 seats / meet';
function hangingSites(){
 if(!hangingOffsets){
   hangingOffsets=[];
   for(let dy=-68;dy<=68;dy++)for(let dx=-86;dx<=86;dx++)hangingOffsets.push([dx,dy]);
   const distance=([dx,dy])=>dx*dx+2*dy*dy;
   hangingOffsets.sort((a,b)=>distance(a)-distance(b))
 }
 return hangingOffsets
}
function plan(f,feet,customSeats,customMeet,ownHanger,ownHangers){
 const shape=f.shape,ring=shape==='ring',pair=!!f.pair,rand=M.brush.rng(f.seed);
 const base=silhouettes[shape],seats=base.seats.map(v=>v.slice()),meet=base.meet.slice(),lift=base.lift;
 if(f.motion==="bend")meet[0]+=2;
 if(pair&&f.pairScale>1){
   const spread=Math.max(0,(16*f.pairScale+2-(seats[1][0]-seats[0][0]))/2);
   seats[0][0]-=spread;seats[1][0]+=spread;
   // Larger ball companions sit below the crowded centre of the foliage.
   if(shape==='ball'){
     const down=20*Math.max(0,f.pairScale-1.5);
     for(const seat of seats)seat[1]+=down;
     meet[1]+=down;
   }
 }
 const branches=[],leaves=[],spots=[],flowers=[],berries=[];
 const edge=(x,y,r)=>Math.abs(x)+r<46&&y+r<71&&y-r>-13;
 const hole=(x,y,r)=>ring?hypot(x,y-31)<17+r:
    shape==='heart'?hypot(x,(y-27)*1.2)<12+r:
    shape==='crescent'?hypot(x-14,y-24)<21+r:false;
 const leaf=(x,y,a,l,w,k)=>{
   const X=x+l*cos(a),Y=y+l*sin(a);
   if(edge(X,Y,w)&&!hole(X,Y,w)&&!hole((x+X)/2,(y+Y)/2,w))leaves.push([x,y,a,l,w,k])
 };
 // Grow paired leaves along a curved spine. Short inner leaves keep outlines legible.
 function spray(path,len=12,width=2.7,step=5,twist=0){
   for(let i=1;i<path.length;i++){
     const [x,y]=path[i-1],[X,Y]=path[i],a=Math.atan2(Y-y,X-x);
     const n=Math.max(1,Math.ceil(hypot(X-x,Y-y)/step));
     branches.push([x,y,X,Y]);
     for(let j=0;j<n;j++){
       const u=j/n,b=x+(X-x)*u,c=y+(Y-y)*u;
       spots.push([b,c]);
       for(const sign of [-1,1]){
         const k=rand(.78,1.16);
         leaf(b,c,a+twist+sign*rand(.4,1.08),len*k,width*k,Math.floor(rand(0,3)))
       }
     }
   }
   spots.push(path.at(-1));
 }
 let targets,pref;
 switch(shape){
 case 'pin': {
   // A single pearl, with three long leaves instead of a miniature bouquet.
   branches.push([0,0,0,16]);
   leaf(0,16,2.99,23,3.9,1);leaf(0,16,.15,23,3.9,2);
   if(f.density>=.6)leaf(0,16,1.83,12,3.3,0);
   if(f.density>1.1){leaf(0,16,2.52,16,3,2);leaf(0,16,.69,16,3,1)}
   targets=[[-14,20],[14,20]];pref=[[0,16]];break
 }
 case 'spray':
   spray([[0,0],[-9,8],[-20,13],[-34,12]],10,2.6,7);
   spray([[0,0],[11,9],[20,19],[28,30],[31,43],[28,52]],12,3,6);
   spray([[8,7],[10,14],[7,22]],10,2.4,6);
   spray([[21,20],[30,20],[37,23]],8,2.3,6);
   targets=[[16,13],[-25,10],[28,45],[30,24]];
   pref=[[-29,14],[12,11],[29,23],[29,49],[4,17]];break;
 case 'bunch':
   // Taper the silhouette all the way down, including with two companions.
   for(const s of [-1,1]){
     spray([[0,1],[19*s,9],[30*s,17]],11,2.8);
     spray([[0,1],[14*s,13],[25*s,29]],12,3);
     spray([[0,1],[9*s,19],[16*s,36],[12*s,48]],12,2.85);
     spray([[0,1],[5*s,19],[6*s,35],[2*s,52]],12,2.6);
   }
   spray([[0,12],[0,36],[-1,58]],10,2.5);
   leaf(-1,55,1.68,12,2.9,2);
   targets=[[-21,16],[20,16],[0,22],[-29,28],[29,26],[1,56],[-13,54],[14,53]];
   pref=[[-32,14],[31,14],[-11,21],[11,20],[-25,40],[26,37],[0,64]];
   break;
 case 'bough':
   for(const s of [-1,1]){
     spray([[0,0],[12*s,10],[27*s,13],[38*s,9]],11,2.5,4);
     spray([[0,5],[14*s,16],[30*s,19],[37*s,26]],10,2.4);
     spray([[5*s,10],[19*s,13],[28*s,18],[37*s,17]],8.8,2.1,5);
   }
   spray([[-38,15],[-17,17],[0,17],[18,16],[38,13]],8,2.2,5);
   targets=[[-24,9],[25,8],[0,18],[-35,20],[35,20],[-13,13],[13,13]];
   pref=[[-34,6],[35,6],[34,32],[-34,31],[-16,15],[16,15]];
   break;
 case 'ring': {
   const circle=[];
   for(let i=0;i<=40;i++){const a=i*TAU/40;circle.push([30*sin(a),31-30*cos(a)])}
   spray(circle,12.3,2.85,5);
   targets=[[-24,11],[23,10],[30,35],[-27,44],[12,59],[-7,60],[-32,26],[24,51],[5,4]];
   pref=[[-15,6],[16,6],[30,22],[-28,34],[3,61],[-18,54],[24,45]];
   break
 }
 case 'crescent':
   spray([[0,0],[-15,5],[-25,15],[-28,30],[-25,44],[-14,54],[1,59],[17,56],[31,47],[35,35]],12.7,2.9,4);
   spray([[-16,6],[-21,21],[-19,36],[-10,47],[1,53],[19,51],[30,47]],10,2.7);
   spray([[-12,5],[-29,14],[-35,30],[-29,44],[-18,55]],10,2.5,5);
   targets=[[-26,41],[-25,16],[2,57],[-16,53],[25,52],[-33,29],[-11,6]];
   pref=[[-17,9],[-35,19],[-22,27],[-34,43],[-7,56],[16,56],[34,44]];
   break;
 case 'heart':
   branches.push([0,0,0,12]);
   for(const s of [-1,1]){
     const p=[[0,12],[12,1],[22,-4],[30,1],[35,10],[34,20],[27,32],[17,44],[0,64]];
     spray(p.map(([x,y])=>[s*x,y]),9,2.3,4);
     spray([[0,12],[16*s,5],[25*s,7],[29*s,19],[22*s,33],[0,58]],8,2.2,5);
   }
   targets=[[-27,7],[27,7],[0,57],[-32,23],[32,23],[-17,45],[17,45],[0,9]];
   pref=[[-20,1],[20,1],[-34,13],[34,13],[-26,35],[26,35],[-9,54],[9,54]];
   break;
 case 'ball':
   branches.push([0,0,0,30]);
   for(let j=0;j<24;j++){
     const a=j*2.4,rad=rand(20,24),x=cos(a),y=sin(a);
     spray([[0,30],[x*rad,30+y*rad]],11.4,3.35,6);
     leaf(x*rad,30+y*rad,a,rand(9,12),3.6,j%3)
   }
   targets=[[0,19],[19,14],[-20,15],[27,31],[-27,31],[0,53],[-17,52],[17,51]];
   pref=[[-11,15],[10,15],[27,21],[-29,21],[27,41],[-27,42],[10,59],[-9,59]];
   break;
 case 'letter':
   for(const s of [-1,1]){
     spray([[0,34],[14*s,25],[30*s,12]],12,3.25);
     spray([[4*s,34],[21*s,26],[33*s,21]],10,2.6);
     spray([[2*s,33],[8*s,20],[5*s,6]],12,2.5);
     branches.push([0,0,33*s,32])
   }
   targets=[[-20,15],[18,15],[0,23],[-33,22],[32,24],[-12,26],[11,26]];
   pref=[[-32,10],[32,9],[-24,25],[24,26],[-10,18],[11,17]];
 }
 // Thin evenly along each stroke. Keep the backbone and all requested stamps.
 if(shape!=='pin'&&f.density<1){
   let carry=.5,kept=0;
   for(const v of leaves){carry+=f.density;if(carry>=1){leaves[kept++]=v;carry--}}
   leaves.length=kept
 }else if(shape!=='pin'&&f.density>1){
   let carry=0;
   for(const [x,y,a,l,w,k] of leaves.slice()){
     carry+=f.density-1;
     if(carry>=1){leaf(x,y,a+.38,l*.78,w*.9,(k+1)%3);carry--}
   }
 }
 // Reserve a clear path between the two resting places. Keep fruit out of folds.
 const used=[];
 if(f.tie){
   used.push([0,1,f.tie==='cord'?5:10]);
   if(f.tie!=='cord')for(const s of [-1,1]){
     used.push([14*s,-2,6],[s*7,9,3.5]);
     if(f.tie==='tails')used.push([s*9,17,3.5]);
   }
 }
 if(pair){
   const scale=f.pairScale;
   for(const [x,y] of seats)used.push([x,y-5*(scale-1),8.6*scale]);
   for(let x=seats[0][0];x<=seats[1][0];x+=3)used.push([x,meet[1]-lift-2*(scale-1),8.3*scale]);
   used.push([meet[0],meet[1]-10,4.3]);
 }
 // The cords are short. Reserve the swept area before placing flowers or fruit.
 const anchors={
   pin:[[-14,26],[14,26]],spray:[[-30,24],[29,58]],
   bunch:[[-26,23],[26,21]], bough:[[-34,20],[34,19]],
   ring:[[-31,24],[31,22]], heart:[[-32,19],[32,17]],
   crescent:[[-29,26],[-17,49]], ball:[[-24,23],[24,21]],
   letter:[[-26,22],[26,21]]
 };
 const enlarged=pair&&f.pairScale>1,scale=f.pairScale;
 // A hanging stamp is painted before the partners. Its centre must clear
 // their swept body envelope as well as the flower/fruit reservations.
 const hangMeet=customMeet??meet;
 const swept=pair&&(enlarged||ownHanger)?(customSeats??seats).map(([x,y],i)=>{
   const target=hangMeet[0]+(i?1:-1)*f.tips[i]*scale;
   const peek=f.motion==='peek',swing=f.motion==='swing',bend=f.motion==='bend';
   const startX=peek?target+(i?2:-4):x,startY=peek?hangMeet[1]+(i?0:8):y;
   const margin=bend||peek?4:swing?3:1;
   const rest=startY-feet[i]*(scale-1);
   const dip=swing?21-Math.sqrt(Math.max(0,21**2-(Math.abs(target-x)+margin)**2)):lift;
   // Custom ink can change during the kiss, within its local clip.
   const bottom=typeof (Array.isArray(f.pair)?f.pair[i]:f.pair)==='function'?7:feet[i];
   return [Math.min(startX,target)-8.5*scale-margin,
     Math.min(rest,hangMeet[1])-dip-8.5*scale-margin,
     Math.max(startX,target)+8.5*scale+margin,
     Math.max(rest+bottom*scale,hangMeet[1]+bottom*scale)+(bend?4:1)]
 }):[];
 const clearOfPair=(x,y,r)=>swept.every(([left,top,right,bottom])=>
   hypot(Math.max(left-x,0,x-right),Math.max(top-y,0,y-bottom))>=r);
 const ownUsed=[];
 const book=(x,y,r,hang=false)=>{
   // Hanging ink is on the accent layer, which extends beyond the foliage plate.
   const within=hang?Math.abs(x)+r<51&&y+r<71&&y-r>-13:edge(x,y,r);
   // A custom base has its own foliage and does not use the recipe's flower sites.
   const occupied=hang&&ownHanger?ownUsed:used;
   if(!within||(!hang&&(hole(x,y,r)||shape==='letter'&&y+r>33))||
     hang&&!clearOfPair(x,y,r)||
     occupied.some(([a,b,k])=>hypot(a-x,b-y)<r+k+.4))return false;
   occupied.push([x,y,r]);return true
 };
 const options=spots.map(([x,y])=>[round(x),round(y)]);
 function place(X,Y,r,flex=true){
   for(let i=0;i<100;i++){
     const d=Math.sqrt(i)*.84,x=round(X+d*cos(i*2.4)),y=round(Y+d*sin(i*2.4));
     if(book(x,y,r))return [x,y]
   }
   if(flex){
     const byDistance=([x,y])=>(x-X)**2+(y-Y)**2;
     for(const q of options.slice().sort((a,b)=>byDistance(a)-byDistance(b)))
       if(book(...q,r))return q;
     // A bell can take the last integer site on a narrow arch. Search its edges.
     if(f.charms.length||enlarged)for(const q of options.slice().sort((a,b)=>byDistance(a)-byDistance(b))){
       for(const [dx,dy] of [[0,-5],[-4,-3],[4,-3],[-5,0],[5,0],[0,5]]){
         const point=[q[0]+dx,q[1]+dy];
         if(book(...point,r))return point
       }
     }
     if(enlarged){
       // Search a little farther from stems when a larger body uses the usual sites.
       const extra=[];
       for(const [x,y] of options)for(const dx of [-9,0,9])for(const dy of [-9,0,9])
         extra.push([x+dx,y+dy]);
       for(const point of extra.sort((a,b)=>byDistance(a)-byDistance(b)))
         if(book(...point,r))return point
     }
   }
 }
 const charms=f.charms.map((kind,i)=>{
   const [x,y]=anchors[shape][i];
   if(enlarged||ownHanger){
     // A lateral move keeps the charm at roughly the height of its original cord.
     for(const [dx,dy] of hangingSites()){
       const X=x+dx,Y=y+dy;
       const anchor=ownHanger?.(X,Y-9);
       if((!ownHanger||anchor)&&book(X,Y,7.2,true)){
         if(ownHanger)ownHangers.push(anchor);
         return [X,Y,kind]
       }
     }
     if(ownHanger)throw Error(ownHangerError);
     throw Error('放大伙伴占用了吊位，可以调小 pairScale 或少挂一件吊饰')
   }
   used.push([x,y,7.2]);return [x,y,kind]
 });
 // Honor each requested stamp before repeating small flowers.
 const put=(name,i,required)=>{
    const [x,y]=targets[i%targets.length];
    for(const r of (name==='lemon'||typeof name==='function'?[7.5,6,5]:i<3?[5.4,4.6]:[4.6])){
      const q=place(x,y,r,required);
      if(q){flowers.push([...q,r,name,rand(-.55,.55)]);return true}
    }
    return false
 };
 f.flowers.forEach((name,i)=>{
   if(!put(name,i,true))throw Error('第 '+(i+1)+' 件花材超出这款轮廓的可用位置'+
     (enlarged?'，放大的伙伴占了花位，可以调小 pairScale 或少指定几朵花':''))
 });
 const limit=shape==='pin'?1:Math.max(2,Math.round((shape==='spray'?5:8)*f.density));
 function fruitAt(x,y,flex=false){
   const q=place(x,y,5,flex);
   if(q)berries.push(q);
   return !!q
 }
 for(const [x,y] of [...pref,...options]){
    if(berries.length>=Math.min(3,limit))break;
    fruitAt(x,y)
 }
 if(enlarged&&berries.length<Math.min(2,limit)){
   for(const [x,y] of [...pref,...options]){
     if(!fruitAt(x,y,true)||berries.length>=Math.min(2,limit))break
   }
 }
 if(berries.length<Math.min(2,limit))throw Error('这款轮廓和花材组合没有足够的空果位'+
   (enlarged?'，放大的伙伴占了花果位，可以调小 pairScale 或少指定几朵花':''));
 const fill=f.flowers.filter(v=>typeof v==='string'&&v!=='lemon');
 if(fill.length&&f.repeat)for(let i=f.flowers.length;i<Math.round(targets.length*Math.min(1,f.density));i++)put(fill[i%fill.length],i,false);
 for(const [x,y] of [...pref,...options]){
   if(berries.length>=limit)break;
   fruitAt(x,y)
 }
 return {shape,branches,leaves,seats,meet,lift,flowers,berries,ring,charms}
}
// Draw low-resolution shapes directly on an integer grid. Stamps use a dot
// for clear cells. The print version uses curves with continuous edges.
function painter(g,px,p,shape='classic'){
 const [ink,deep,green,jade,lime,dark,ribbon,shine]=p;
 const paper='#FFF9DF',honey='#FFAA29',yellow='#FFDE4D',rust='#B75436',rose='#F95358';
 const pal={K:ink,D:dark,B:ribbon,L:shine,W:paper,Y:yellow,O:honey,R:rose,T:rust,H:'#A1D9EC',C:'#EBFEFA'};
 function dot(x,y,c){g.fillStyle=c;g.fillRect(round(x),round(y),1,1)}
 function line(x,y,X,Y,c,w=.8){
   if(px){const n=Math.ceil(hypot(X-x,Y-y))||1;for(let i=0;i<=n;i++)dot(x+(X-x)*i/n,y+(Y-y)*i/n,c)}
   else{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 }
 function oval(x,y,a,b,c,angle=0){
   if(px){const m=Math.ceil(Math.max(a,b));for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++)
      if(((i*cos(angle)+j*sin(angle))/a)**2+((j*cos(angle)-i*sin(angle))/b)**2<=1)dot(x+i,y+j,c)}
   else{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);g.fill()}
 }
 function path(d,c,s,w=.6){const a=new Path2D(d);g.fillStyle=c;g.fill(a);if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(a)}}
 function at(x,y,angle,k,fn){g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);fn();g.restore()}
 function leaf(x,y,a,l,w,k){
   if(typeof shape==='function'){
     at(x,y,a,1,()=>{
       g.beginPath();g.rect(0,-w*1.45,l,w*2.9);g.clip();
       shape(g,{len:l,width:2*w,pixel:px,palette:p.slice(),shade:k})
     });return
   }
   const sharp=shape==='pointed'||shape==='slim';
   if(shape==='slim')w*=.74;
   if(shape==='round'){l*=.86;w*=1.24}
   const col=[deep,green,jade][k],lit=[green,jade,lime][k];
   if(px){
     const n=Math.ceil(l+w);
     for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
       const u=(i*cos(a)+j*sin(a))/l,v=(j*cos(a)-i*sin(a))/w;
       if(u<0||u>1)continue;
       const b=sharp?Math.max(.13,4.25*u*(1-u)):
         Math.sqrt(1-((u-.5)*2)**2)*(shape==='round'?1:.56+u*.67),h=v+.25*sin(u*(shape==='classic'?3:Math.PI));
       if(Math.abs(h)>b)continue;
       dot(x+i,y+j,Math.abs(h)>b-.24||u>.97?ink:h>.32?deep:h<-.12&&h>-.52&&u<.84?lit:col)
     }
   }else at(x,y,a,1,()=>{
     g.scale(l/14,w/3);
     if(sharp){
       path('M0 0 Q5 -7.3 14 0 Q5 5.3 0 0',ink);
       path('M0 0 Q5 -6.9 14 0 Q5 3.5 0 0',col);
       path('M1 0 Q5 -4 12 -.6 Q7 -1.4 1 0',lit);return
     }
     if(shape==='round'){
       oval(7,0,7,3,ink);oval(7,-.38,6.85,2.65,col);
       path('M1 0 Q6 -3.8 11 -1.5 Q6 -1 1 0',lit);return
     }
     path('M0 0 Q5 -4 11 -3 C16 -2 14 3 10 3 Q4 3 0 0',ink);
     path('M0 0 Q6 -4.4 11 -3.2 C15 -2 14 1.7 10 2.1 Q4 2 0 0',col);
     path('M1 0 Q9 -3.8 12 -1.4 Q10 -.8 1 0',lit)
   })
 }
 function flower(x,y,r,name,a){
  if(typeof name==='function'){
    const d=Math.floor(2*r)-1;
    at(x,y,0,1,()=>{g.beginPath();g.rect(-d/2,-d/2,d,d);g.clip();name(g,{size:d,pixel:px,palette:p.slice()})});return
  }
  if(name==='lemon'){
    oval(x,y+.4,r,r,ink);oval(x,y,r-.4,r-.4,honey);
    oval(x,y-.2,r-1.1,r-1.1,paper);oval(x,y-.2,r-2,r-2,yellow);
    for(let i=0;i<8;i++){
      const t=a+i*TAU/8;
      line(x,y,x+cos(t)*(r-1.8),y+sin(t)*(r-1.8),paper,.6);
      if(!px)oval(x+cos(t+.38)*4.1,y+sin(t+.38)*4.1,.8,.3,honey,t+.38)
    }
    oval(x,y,1.1,1.1,paper);return
  }
  if(name==='star'){
    if(px)cell(pal,g,['....O....','...OYO...','...OYO...','OOOYWYOOO','.OYWYYYO.','..OYYYO..','..OYOYO..','.OO...OO.'],x-4,y-4);
    else at(x,y,a,r/5,()=>path('M0 -5L1.6 -1.8L5 -1L2.5 1.5L3 5L0 3L-3 5L-2.5 1.5L-5 -1L-1.6 -1.8Z',yellow,rust));
    return
  }
  if(px&&r>3.7){
    cell({...pal,X:name==='plum'?rose:paper,S:name==='plum'?'#AB2552':'#85B5C2'},g,
      ['...KKK...','..KXXXK..','KKKXXXKKK','KXXYOYXXK','KSXOYOXSK','.KSYOYSK.','.KXXSXXK.','.KSXKXSK.','..KK.KK..'],x-4,y-4);
    return
  }
  for(let z=0;z<2;z++)for(let i=0;i<5;i++){
    const t=a-1.57+i*TAU/5;
    oval(x+cos(t)*r*.56,y+sin(t)*r*.56+(1-z)*.7,r*.5,r*.38,
      z?(name==='plum'?rose:paper):name==='plum'?'#A3244D':'#98BDC1',t)
  }
  oval(x,y,r*.39,r*.39,rust);oval(x,y-.5,r*.34,r*.34,honey);oval(x-.5,y-1,.8,.75,yellow);
  if(!px)for(let j=0;j<6;j++)oval(x+cos(j*1.047)*1.55,y+sin(j*1.047)*1.55,.28,.28,rust)
 }
 function tie(kind){
   if(!kind)return;
   if(typeof kind==='function'){
     g.save();g.beginPath();g.rect(-19,-10,38,26);g.clip();
     kind(g,{pixel:px,palette:p.slice(),width:38,height:26});g.restore();return
   }
   if(kind==='tails'){
     // Two narrow scarf ends, a folded knot and a tiny gold pin.
     for(const s of [-1,1]){
       g.save();g.scale(s,1);
       const n=s<0?23:19;
       for(let y=1;y<n;y++){
         const x=1.4+y*.44+1.5*sin(y*.26);
         for(let j=-2;j<=2;j++){
           if(n-y<3-Math.abs(j))continue;
           const c=Math.abs(j)===2?dark:j===-1?shine:ribbon;
           if(px)dot(x+j,y,c);else{g.fillStyle=c;g.fillRect(x+j-.65,y-1,1.5,1.3)}
         }
       }
       oval(8,-1,9,3.5,dark,-.16);oval(9,-2,8,3,ribbon,-.18);
       oval(10,-3,5.2,.85,shine,-.22);oval(5,0,4,1,dark,-.2);g.restore();
     }
     oval(0,0,3,3,dark);oval(0,0,2.2,2.2,honey);oval(-1,-1,.85,.85,paper);return
   }
   if(kind==='cord'){
     for(let y=-1;y<=2;y++)line(-4,y-1,4,y,honey,1);
     flower(0,1,4,'star',0);return
   }
   for(const s of [-1,1]){
     g.save();g.scale(s,1);
     if(px){
       for(let i=0;i<17;i++){
         const x=2+round(i*.74+sin(i*.33)*1.3);
         for(let j=-2;j<=2;j++)if(i<16-Math.max(0,2-Math.abs(j)))
            dot(x+j,i,Math.abs(j)===2?dark:kind==='check'?((i>>1)&1?j===0?ribbon:shine:j===0?shine:paper):j===-1?shine:ribbon)
       }
       const rows=['..........KKKKKK...','.......KKKLLWWLLK..','.....KKLWWLLWWLLWK.','...KKWLLWWLLWWLLWK.',
       '..KLLWLLWWLLWBLBBK.','.KWWLLWWLLBBBDDDDK.','KLLWLLWBBBDDDDDDDK.','KLLWBBBDDDDBBBBDK..','KBBBDDDDBBBBBBDK...',
       'KDDDDDDDDDDDDDK....','.KKKKKKKKKKKKK.....'];
       cell({...pal,...(kind==='velvet'?{L:ribbon,W:ribbon,B:shine}:{})},g,rows,0,-8)
     }else{
       path('M0 0Q6 3 13 16L10 15L9 18Q7 10 0 2Z',ribbon,dark);
       line(2,2,10,13,shine,.56);
       const d='M0 0C4 -4 15 -13 17 -6Q20 5 1 2Z';
       path(d,ribbon,dark);
       if(kind==='check'){
         g.save();g.clip(new Path2D(d));g.rotate(-.49);
         g.globalAlpha=.57;for(let a=-20;a<=20;a+=4){
           g.fillStyle=paper;g.fillRect(a,-20,2,40);g.fillRect(-20,a,40,2)
         }g.restore()
       }
       path('M1 1Q15 -6 17 -4 Q18 3 1 1',dark);
       path('M2 1Q14 -4 15 -3Q13 -2 2 1',ribbon)
     }
     g.restore()
   }
   oval(0,0,3.6,3.5,dark);oval(0,-.8,3,2.7,ribbon);
   flower(0,-.2,3.65,'daisy',0)
 }
 return {dot,line,oval,leaf,flower,path,at,tie,pal}
}

function bell(g,px,p,color,swing){
 const {dot,oval,line,path,pal}=painter(g,px,p);
 const edge=p[0],paper='#FFFDF2';
 if(px){
   cell({...pal,F:color,W:paper},g,[
    '....KKK....','...KFWFK...','..KFWFFFK..','..KWFFFFK..',
    '..KWFFFFK..','.KFFFFFDFK.','KWWFFFFFFFK','KKKKKKKKKKK'
   ],-5,-4);
   oval(round(-swing),4,1.3,1.3,edge);dot(round(-swing),4,color);return
 }
 oval(0,-4.1,1.48,1.36,edge);oval(0,-4.1,.75,.75,color);
 oval(-swing,4,1.54,1.62,edge);oval(-swing,4.3,.95,.87,color);
 path('M-5 2 Q-3.6 1 -3.5 -1 C-3.4 -5.4 3.4 -5.4 3.5 -1 Q3.6 1 5 2 L5 3.1 H-5Z',color,edge,.82);
 g.save();g.globalAlpha=.32;path('M1 -3 Q3 -2 3 0 L4 2 H1 Q2 0 1 -3',edge);g.restore();
 line(-4.5,1.8,4.5,1.8,paper,.79);line(-2.1,-.35,-1.4,-2.05,paper,1.12)
}
function companion(g,px,p,kind,phase,contact,side,t){
 const {oval,line,path,pal}=painter(g,px,p);
 const bird=kind==='birds';
 const [ink,,,,,dark,blue,light]=p;
 const flap=phase>.01&&phase<.97;
 const up=flap?Math.sin(phase*37)>0:true;
 if(typeof kind==='function'){
   g.beginPath();g.rect(-8,-8,16,15);g.clip();
   kind(g,{pixel:px,phase,contact,side,t,palette:p.slice()});return
 }
 if(['penguins','cats','rabbits'].includes(kind)){
   const penguin=kind==='penguins',rabbit=kind==='rabbits';
   const fur=side===1&&!penguin?'#EDAC75':'#FFF8E5';
   const coat='#244A7B',white='#FFFCF0',peach='#FF947B',gold='#FFAE3C',edge='#142644';
   if(px){
     const face=penguin?[
       '....KKKKKKKK....','...KBBBBBBBBK...','..KBBBWWWWWWBK..',
       '..KBBWWWWWWWWK..','..KBBWWWWWWWWKOO','..KBBWWWRRWWWKOO',
       '..KBBBWWWWWWWK..','.KBBBBBWWWWWWK..','KKBBBBBBWWWWK...',
       '.KKKBBBBWWWK....','....KKKKKKK.....','.....OO..OO.....'
     ]:[
       '....K.......K...','....KK.....KK...','....KFKKKKKFK...',
       '...KFFFFFFFFFK..','...KFFFFFFFFFFK.','...KFFFFFFFFFFK.',
       '.K.KFFFFFFFWWWWK','KFKKFFFFRRWWWWK.','KFFKFFFFFFWWWK..',
       '.KKKFFFFFFWWK...','....KKKKKKKK....','.....KK..KK.....'
     ];
     const paint={K:edge,B:coat,W:white,R:peach,F:fur,O:gold};
     cell(paint,g,face,-8,penguin?-5:-6);
     if(rabbit)cell(paint,g,['...KK..KK...','..KFFKKFFK..','..KFRKKRFK..','...KFKKFK...','...KFFFFK...'],-7,-8);
     if(contact){line(2,-1,3,-2,edge);line(3,-2,4,-1,edge)}
     else line(3,-2,3,-1,edge);
     return
   }
   if(penguin){
     for(const x of [-2.3,2.8])oval(x,5.05,1.68,.87,gold);
     oval(0,0,6.3,5.95,edge);oval(0,-.1,5.85,5.45,coat);
     oval(1.75,.38,4.03,4.38,white);
     oval(-3.4,1.12,1.6,3.38,edge,flap&&up?1.2:-.53);
     oval(-3.65,.84,1.36,3,coat,flap&&up?1.2:-.53);
     path('M5.4 -1.2 L8 -.2 Q8 1.3 5.3 1 Z',gold,edge,.38)
   }else{
     if(rabbit){
       for(const x of [-2.5,1.3]){
         oval(x,-4.2,1.89,4.18,edge,-.22);oval(x,-4.2,1.5,3.78,fur,-.22);
         oval(x,-5.1,.74,2.5,peach,-.22)
       }
     }else{
       path('M-4 0 Q-8 -4 -7 0 Q-6 4 -3 4',fur,edge,.8);
       path('M-5 -1 L-4 -6.4 L0 -4 L5 -6 L5 0Z',fur,edge,.73)
     }
     oval(.34,.86,6.5,5.01,edge);oval(.34,.68,6,4.56,fur);
     for(const x of [-2,3]){oval(x,4.76,1.58,1.09,edge);oval(x,4.52,1.18,.81,white)}
     oval(5.62,1.06,1.85,1.6,white);oval(7.27,0,.73,.6,edge);
     if(!rabbit)for(const x of [-2,0])line(x,-3.6,x+.36,-2.35,'#C78258',.82)
   }
   oval(1.24,1.07,1.26,.68,peach);
   if(contact){line(2.35,-.83,3.28,-1.61,edge,.7);line(3.28,-1.61,4.19,-.83,edge,.7)}
   else{oval(3.3,-1.2,.79,1.12,edge);oval(3.44,-1.63,.28,.29,white)}
   return
 }
 if(px){
   if(!bird)cell(pal,g,up?['.KKK...KK.','KWCWK.KWCK','KCHHKKWCHK','.KCHHKHHK.','..KKHHKK..','....KK....']:
    ['..KKKKK..','.KWCCCHK.','KCHHHHHK.','.KKKKKK..'],-7,up?-8:-5);
   const rows=bird?['.........KKKK...','.......KKLLLBK..','......KLBBBBBBK.','KKK..KBBBBWWWWK.',
     'KBBKKBBBWWWWWWKO','.KBBBLBBWWWWWWKO','..KBLBBBDWWWWRK.','...KBBBDWWWWWK..','....KKDDWWWKK...','......KKKKK.....','......T..T......']:
    ['.........K...K..','..........K.K...','....KKKKKKKKKK..','..KKYKKYKWWYYYK.',
     '.KOYYKKKYYYYYYYK','KKOYYKKKYYYYYYYK','.KOOYKKKYYRRYYYK','..KOOKKKOYYYYYK.','...KKKKKKOOOOK..','.....K...KKKK...','.........K......'];
   cell(pal,g,rows,-8,-5);
   if(contact){line(3,0,4,-1,ink);dotEye(5,0)}else{dotEye(4,-1);dotEye(4,0)}
   function dotEye(x,y){g.fillStyle=ink;g.fillRect(x,y,1,1)}
   if(bird&&flap)cell(pal,g,['.KKK..','KLLBK.','KBBBDK','.KBBBD','..KKKD'],-6,up?-5:-1);
   return
 }
 if(!bird){
   for(const a of [-.6,.42]){
     g.save();g.translate(-1,-1.2);g.rotate(a+(flap?.51*Math.sin(phase*37):0));
     oval(0,-3.2,2.15,3.85,ink);oval(0,-3.2,1.76,3.35,'#ECFFFF');
     line(-.2,-.4,-.4,-4,'#89CBC8',.4);g.restore()
   }
   path('M-5 -1L-8 1L-5 2Z',ink);
   oval(-1,.55,6.2,4.2,ink);oval(-.8,.2,5.65,3.48,pal.Y);
   for(const x of [-3.8,-.65])oval(x,.25,1.12,x<-2?3.47:3.86,ink,.13);
   for(const x of [2,4]){line(x,-2,x+.9,-5,ink,.48);oval(x+.9,-5,.64,.64,ink)}
   oval(3.64,.22,4.36,4.26,ink);oval(3.64,.2,3.85,3.73,pal.Y);
 }else{
   path('M-3 2L-8 -2L-7 2Z',blue,ink);
   oval(1,0,6.6,5,ink,-.37);oval(1,0,6,4.35,blue,-.37);
   oval(2.4,1,4,3.37,pal.W);oval(-2,flap&&up?-1:.2,3.9,2.1,dark,flap&&up?.93:-.36);
   oval(-2.4,flap&&up?-1.4:-.3,3.3,1.6,light,flap&&up?.93:-.36);
   path('M6 -2L8 -1L6 .2Z',pal.O)
 }
 for(const x of [-2,2])oval(x,4.25,.78,.76,ink);
 oval(2,1.55,1.18,.75,'#FA8066');
 if(contact){line(3,0,4,-1,ink,.8);line(4,-1,5,0,ink,.8)}else oval(4,-.52,.71,1.07,ink);
}
// Sample the author's actual resting ink in the area used by hangingSites.
// Picking near the hinge also keeps the extra connecting cord short.
function ownHangerPicker(design){
 const O=[0,0],box=[-204,-64,408,352],host=document.createElement('div');
 const {rig:structure,c}=(design.compose||M.compose)(O,design);
 const ops=structure.ops.filter(op=>op.t!=='berries')
   .map(op=>({...op,items:op.items.filter(item=>Number.isInteger(item.b))}))
   .filter(op=>op.items.length);
 function mask(ops,box){
   const rig=M.runtime.mountRig({...structure,ops,berries:[],root:host,host,O,k:1,box,
     manual:true,resolution:1,berryCol:{cream:c.berry,mis:c.mis}});
   try{
     rig.frame(0,{W:0,tilt:0,t:1},1000);
     return rig.el.getContext('2d').getImageData(0,0,box[2],box[3]).data
   }finally{rig.destroy()}
 }
 const [left,top,w,h]=box;
 const ink=mask(ops,box);
 function pick(x,y){
   const X=x*U-left,Y=y*U-top,r=2*U;
   let best=null,distance=r*r;
   for(let j=Math.max(0,Y-r);j<=Y&&j<h;j++)
     for(let i=Math.max(0,X-r);i<=X+r&&i<w;i++){
       const d=(i+.5-X)**2+(j+.5-Y)**2;
       if(d<=distance&&ink[(j*w+i)*4+3]>=80){
         best=[(i+.5+left)/U,(j+.5+top)/U];distance=d
       }
     }
   return best
 }
 // A plant or a split arrange stroke can move relative to the knot. The
 // little crop identifies which actual painted bone owns the chosen pixel.
 function bone(at){
   const x=Math.floor(at[0]*U),y=Math.floor(at[1]*U),candidates=new Set();
   for(const op of ops.slice().reverse())for(const item of op.items.slice().reverse()){
     if(item.box){
       const [u,v,w,h]=item.box;
       if(x+1<=u||x>=u+w||y+1<=v||y>=v+h)continue
     }
     candidates.add(item.b)
   }
   for(const id of candidates){
     const layers=ops.map(op=>({...op,items:op.items.filter(item=>item.b===id)})).filter(op=>op.items.length);
     if(mask(layers,[x,y,1,1])[3]>=80)return id
   }
   return null
 }
 return {pick,bone}
}
function gather(input,seats,meet,ownDesign){
 const f=clean(input),px=f.style==='pixel';
 if(seats!==undefined){
   const point=x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite);
   if(!Array.isArray(seats)||seats.length!==2||!seats.every(point)||!point(meet))
     throw Error('伙伴布局需要两组落脚点 seats 和一个相遇点 meet');
 }
 const ownHangers=[],own=ownDesign&&f.charms.length?ownHangerPicker(ownDesign):null;
 const feet=f.pair?[partnerFoot(f,0),partnerFoot(f,1)]:[],layout=plan(f,feet,seats,meet,own?.pick,ownHangers);
 if(seats!==undefined){
   layout.seats=seats.map(v=>v.slice());layout.meet=meet.slice();
 }
 const p=f.paint,fruitColors=fruitInk[f.berry],ring=layout.ring;
 const hangers=own?ownHangers:f.pair&&f.pairScale>1?layout.charms.map(([x,y])=>{
   const hinge=[x,y-9];
   // Connect a displaced cord to the closest point on the existing branches.
   const points=layout.branches.map(([a,b,c,d])=>{
     const dx=c-a,dy=d-b;
     const t=Math.max(0,Math.min(1,((hinge[0]-a)*dx+(hinge[1]-b)*dy)/(dx*dx+dy*dy||1)));
     return [a+t*dx,b+t*dy]
   });
   const distance=([a,b])=>hypot(a-hinge[0],b-hinge[1]);
   return points.reduce((a,b)=>distance(a)<distance(b)?a:b)
 }):[];
 const hangerBones=own?ownHangers.map(own.bone):[];
 if(hangerBones.includes(null))throw Error(ownHangerError);
 function arrange({sheet,fruit,opts}){
   const plate=fn=>sheet(g=>{
     // Local grid covers [-48,48) × [-14,72). Pixel leaves use only solid cells.
     if(px){
       const sheet=document.createElement('canvas');sheet.width=96;sheet.height=86;
       const s=sheet.getContext('2d');s.translate(48,14);fn(painter(s,true,p,f.leafShape),s);
       g.imageSmoothingEnabled=false;g.drawImage(sheet,-48*U,-14*U,96*U,86*U)
     }else{g.scale(U,U);fn(painter(g,false,p,f.leafShape),g)}
   });
   plate(({line,leaf,oval,dot})=>{
     for(let j=0;j<60;j++){const a=j*TAU/60,b=(j+1)*TAU/60;line(3*cos(a),-5+6*sin(a),3*cos(b),-5+6*sin(b),'#D17D25',1)}
     if(f.shape==='pin')line(0,0,0,16,p[5],1);
     if(f.shape==='letter'){
       for(let y=20;y<=34;y++){
         const w=round((y-20)*2.5);
         line(-w,y,w,y,y<22?p[0]:p[5],1.35)
       }
     }
     for(const [x,y,X,Y] of layout.branches)line(x,y,X,Y,p[0],ring?3:1.25);
     for(const [x,y] of [...layout.berries,...layout.flowers]){
       const near=layout.branches.reduce((a,b)=>hypot(x-a[2],y-a[3])<hypot(x-b[2],y-b[3])?a:b);
       line(x,y,near[2],near[3],p[1],1.1)
     }
     for(const v of layout.leaves)leaf(...v);
     if((f.motion==='flight'||typeof f.motion==='function')&&f.pair&&f.perch&&f.shape!=='letter'&&f.shape!=='pin'){
       if(f.shape==='bough'){
         for(const s of [-1,1]){
           line(s*30,15,s*21,34,p[5],.72);line(s*10,13,s*15,34,p[5],.72);
           oval(s*17,36,7,1.6,p[0]);
         }
       }
       for(const [x,y] of layout.seats){
         const mount=layout.branches.reduce((a,b)=>hypot(x-a[2],y+6-a[3])<hypot(x-b[2],y+6-b[3])?a:b);
         if(f.shape!=='bough')line(mount[2],mount[3],x,y+6,p[1],1.3);
         leaf(x-1,y+6,.3,10,2.25,1);leaf(x+1,y+6,2.86,10,2.6,2)
       }
     }
   });
   plate(({flower,tie,line,oval,dot,path})=>{
     if(f.shape==='letter'){
       // Keep the stamp and the moving pair on the front of the envelope.
       const paper='#FFF2D6',flap='#F6D4B0';
       if(!px){
         path('M-33 32H33Q34 32 34 33V64Q34 65 33 65H-33Q-34 65 -34 64V33Q-34 32 -33 32Z',paper,p[0],1.2);
         path('M-33 32H33L0 55Z',flap,p[5],.7);
         for(const s of [-1,1])for(let y=34;y<62;y+=6)line(s*32.4,y,s*32.4,y+3,y%12===4?p[6]:'#DB5C51',1.45)
       }else for(let y=32;y<=65;y++){
         const w=y===32||y===65?33:34;
         line(-w,y,w,y,y===32||y===65?p[0]:paper,1.35);
         if(y>32&&y<65){
           if(y<55){
             const k=round(33-(y-33)*1.55);
             line(-k,y,k,y,flap,1.35);
             for(const s of [-1,1])line(s*k,y,s*(k+1),y,p[5],.9)
           }
           for(const s of [-1,1]){
             line(34*s,y,34*s,y,p[0],1.3);
             if(y%6<3)line(32*s,y,33*s,y,y%12<3?p[6]:'#DB5C51',1.2)
           }
         }
       }
       line(-32,64,-10,50,p[5],.7);line(32,64,10,50,p[5],.7);
       oval(0,55,5.2,5.2,p[5]);oval(0,54.5,4.7,4.7,p[6]);flower(0,54,3.7,'star',0)
     }
     for(const v of layout.flowers)flower(...v);
     if((f.motion==='flight'||typeof f.motion==='function')&&f.pair&&f.perch&&f.perch!=='leaf')for(const [x,y] of layout.seats)flower(x,y+7,4.55,f.perch,.25);
     if(opts.bow!==false)tie(f.tie)
   });
   for(const [x,y] of layout.berries){
     if(f.shape==='pin')fruit(x*U,y*U,0,[[0,0]],11);
     else fruit(x*U,y*U,0,[[-9,-4],[9,-6],[1,9]],8.65)
   }
 }
 const berry=(g)=>{
   if(px){
     g.scale(.3125,.3125);
     cell(fruitColors,g,['..000..','.02310.','0233220','0222120','0121110','.01110.','..000..'],-3.5,-3.5)
   }else{
     const {oval}=painter(g,false,p);
     oval(0,.04,1,1,fruitColors[0]);oval(-.03,-.08,.92,.86,fruitColors[1]);oval(-.09,-.18,.79,.68,fruitColors[2]);
     oval(-.41,-.49,.27,.17,fruitColors[3],-.5);
     if(f.berry==='blueberry')for(let j=0;j<5;j++)oval(.21+.2*cos(j*TAU/5),.13+.2*sin(j*TAU/5),.22,.105,fruitColors[0],j*TAU/5)
   }
 };
 // Each mount owns its clock. Retriggering mid-motion starts at the current pose.
 function animate(){
   let last=Infinity,from=[0,0],progress=[0,0],previous=[0,0],spring=[0,0];
   const smooth=t=>{const z=Math.min(1,Math.max(0,t));return z*z*(3-2*z)};
   const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
   const custom=typeof f.motion==='function';
   const leafRide=f.motion==='bend',swing=f.motion==='swing',peek=f.motion==='peek';
   const [mx,my]=layout.meet,scale=f.pairScale;
 return (g,{t:seconds,ringT=seconds,kissAt=f.kissAt,point,part=(name,draw)=>draw(g)})=>{
     const t=seconds<=kissAt ? seconds*.72/kissAt : seconds-kissAt+.72;
     if(t<last){from=progress.slice();previous=spring.slice()}
     last=t;
     const {line,oval,leaf,flower,path,pal}=painter(g,px,p,f.leafShape);
     g.scale(U,U);
     for(const [i,[x,y,kind]] of layout.charms.entries()){
       const t=kind==='bell'?ringT:seconds;
       const swing=!reduced&&t<1.8?Math.sin(t*16)*Math.exp(-t*2.4)*Math.sign(x):0;
       const dx=px?round(2*swing):2*swing;
       if(hangers[i]){
         const at=hangers[i],bone=hangerBones[i];
         let start=bone&&point?point(bone,at.map(v=>v*U)).map(v=>v/U):at;
         if(own&&px)start=start.map(Math.floor); // The starting cell contains the sampled ink.
         line(...start,x,y-9,p[0],.95)
       }
       g.save();g.translate(x,y-9);
       if(!px)g.rotate(-.18*swing);
       line(0,0,px?dx:0,8,p[0],.95);
       oval(0,0,1.1,1.1,p[5]);oval(0,-.2,.65,.65,p[7]);
       g.translate(px?dx:0,9);
       part((kind==='bell'?'铃铛':'吊饰')+' '+(i+1),pen=>{
         const {flower,path,oval}=painter(pen,px,p,f.leafShape);
         if(typeof kind==='function'){
           pen.beginPath();pen.rect(-5,-5,10,10);pen.clip();
           kind(pen,{pixel:px,palette:p.slice(),size:10,t:seconds,side:Math.sign(x)})
         }else if(kind==='bell')bell(pen,px,p,f.bellColor,swing);
         else if(kind==='star')flower(0,0,5.25,'star',0);
         else if(px)cell(pal,pen,['...K...','..KLK..','..KLK..','.KLLBK.','KWWLBBK','KWLBBDK','KLBBDDK','.KDDDK.','..KKK..'],-3,-4);
         else{path('M0 -5 Q7 2 0 5 Q-7 2 0 -5Z',p[6],p[0],.8);oval(-1,-.4,.7,1.6,pal.W,.35)}
       });
       g.restore()
     }
     if(!f.pair)return;
     const pulse=(start,duration)=>t>start&&t<start+duration?sin(Math.PI*(t-start)/duration):0;
     const press=reduced?0:pulse(.66,.19);
     const poses=layout.seats.map(([x,y],i)=>{
       const side=i?1:-1, tip=f.tips[i]*scale, simple=custom||f.motion==='flight'||reduced;
       const delay=simple?0:i?(peek?.34:.20):0;
       const hold=simple?1.02:i?1.18:1.02;
       const arrive=smooth((t-delay)/(.66-delay));
       const v=(from[i]+(1-from[i])*arrive)*(1-smooth((t-hold)/(simple?.8:.49)));
       const out=t-hold-.49;
       const wobble=out>=0&&out<.28?sin(out*19)*Math.exp(-5*out)*(1-smooth((out-.16)/.12)):0;
       const wind=simple?0:(1-from[i])*pulse(delay,.19);
       const j=simple?0:previous[i]*(1-smooth(t/.2))+wobble-wind;
       progress[i]=v;spring[i]=j;
       const sway=scale===1?1:1-v,footShift=feet[i]*(scale-1);
       let a=x+(mx+side*tip-x)*v,b=y+(my-y)*v,angle=0,phase=v,touch;
       if(leafRide){
         // A leading leaf dips before the other one catches up. The tip carries the rider.
         const reach=i?0:1.75*sin(v*Math.PI);
         a+=reach-side*(1.6*j+.30*press)*sway;
         b+=scale===1?2.8*sin(v*Math.PI)+press*1.2-1.3*j:2.8*sin(v*Math.PI)+(press*1.2-1.3*j)*sway;
         angle=side*(.095*(1-v)-.22*sin(Math.PI*v)+.09*j*sway);
       }else if(swing){
         // Two parallel ropes of equal length. The seat rises on a circular arc.
         const len=21,target=(scale===1?0:mx)+side*tip-x;
         const dx=target*v-side*(2.6*j+.3*press)*sway;
         const arc=d=>Math.sqrt(Math.max(0,len*len-d*d))-len;
         a=x+dx;
         b=scale===1?y+Math.sqrt(len*len-dx*dx)-len:y+arc(dx)+(my-y-arc(target))*v;
         angle=0;
       }else if(peek){
         // A visitor pushes up through a slit. The resident only leans in to answer.
         a=mx+side*tip+side*(1-v)*(i?2:4);
         b=my+(i?0:8)*(1-v)-(i?.45:2.2)*sin(Math.PI*v)+press*.6*sway;
         angle=(i?.24:-.14)*sin(Math.PI*v);
       }else b-=layout.lift*sin(Math.PI*v);
       if(scale!==1){
         if(px&&v!==1){a=round(a);b=round(b);angle=0}
         a+=sin(angle)*footShift*(1-v);
         b-=cos(angle)*footShift*(1-v);
       }
       if(custom&&!reduced&&Number.isFinite(seconds)){
         const pos=f.motion({i,side,t:seconds,phase:v,x,y:y-footShift,meet:[mx,my],tip,kissAt});
         if(!pos||![pos.x,pos.y,pos.angle??0].every(Number.isFinite))
           throw Error('motion 应返回 {x,y,angle}，位置和角度要是有限数字');
         a=pos.x;b=pos.y;angle=pos.angle??0;
         if(pos.phase!==undefined){
           if(!Number.isFinite(pos.phase))throw Error('motion.phase 应为 0 到 1 的数字');
           phase=Math.max(0,Math.min(1,pos.phase))
         }
         if(pos.contact!==undefined){
           if(typeof pos.contact!=='boolean')throw Error('motion.contact 需要布尔值');
           touch=pos.contact
         }
       }
       return {a:px&&scale===1?round(a):a,b:px&&scale===1?round(b):b,side,angle:px?0:angle,v:phase,touch,x,y,footShift}
     });
     const together=poses.every(p=>p.touch??(p.v>(f.motion==='flight'?.93:.985)));
     if(peek){
       line(-20,my+5,-2,my+5,p[5],1.1);
       line(-19,my+6,-3,my+6,'#FFF2D6',1)
     }
     for(const pose of poses){
       const {side:s,x,y,angle,footShift}=pose;
       // The seat follows the transformed foot of the enlarged body.
       const a=pose.a-sin(angle)*footShift,b=pose.b+cos(angle)*footShift;
       if(leafRide){
         const X=mx+23*s,Y=y-13;
         let prev=[X,Y];
         for(let k=1;k<=18;k++){
           const u=k/18,z=1-u;
           const next=[z*z*X+2*z*u*(X+s*1.6)+u*u*(a+6*s),z*z*Y+2*z*u*(b+4.5)+u*u*(b+6)];
           line(...prev,...next,p[0],1.05);prev=next
         }
         leaf(X,Y+4,s<0?2.02:1.12,8,2,1)
       }
       if(swing)for(const d of [-1,1]){
         line(x+d*7,y-15,a+d*7,b+6,p[0],.7);
         oval(x+d*7,y-15,1.2,1.2,p[5])
       }
       if(leafRide||swing){
         g.save();g.translate(a,b);g.rotate(angle);g.scale(-s,1);
         if(swing){
           oval(0,6,7.6,1.55,p[0]);oval(0,5.65,7,1,p[6])
         }else{
           leaf(-8,6,-.01,15.5,2.25,1);
           line(-6,6,5,6,p[1],.5)
         }
         if(f.perch&&f.perch!=='leaf')flower(-4,6,3.4,f.perch,.25);
         g.restore()
       }
     }
     function drawPass(fn){
       for(const {a,b,side,angle,v:phase,touch} of poses){
         const contact=touch??together;
         function paint(pen){
           pen.save();
           try{
             // The slit hides the visitor at rest, but its own ink still has a size.
             if(pen===g&&peek&&side<0){pen.beginPath();pen.rect(-40,-14,80,my+19);pen.clip()}
             pen.translate(a,b);pen.rotate(angle);pen.scale(-side*scale,scale);
             if(fn)fn(pen,{side,phase,contact,pixel:px,palette:p.slice(),t:seconds});
             else companion(pen,px,p,Array.isArray(f.pair)?f.pair[side<0?0:1]:f.pair,phase,contact,side,seconds);
           }finally{pen.restore()}
         }
         if(fn)paint(g);
         else part(side<0?'左侧伙伴':'右侧伙伴',paint)
       }
     }
     if(f.under)drawPass(f.under);
     drawPass(null);
     if(f.over)drawPass(f.over);
     if(f.heart&&(custom?together:t>=(f.motion==='flight'?.59:.66)&&t<1.32)){
       const y=poses[0].b-(peek?9:7)-(custom?0:(t-.64)*4.6);
       g.translate(custom?(poses[0].a+poses[1].a)/2:mx,px?round(y):y);
       if(px)cell(pal,g,['.RR.RR.','RWRRRRR','RRRRRRR','.RRRRR.','..RRR..','...R...'],-4,-4);
       else path('M0 -2C-4 -7 -7 -1 0 3C7 -1 4 -7 0 -2',pal.R,pal.W,.6)
     }
   }
 }

 return {form:{name:'gather',seed:f.seed,arrange},layout,colors:{grain:px?0:.7,twig:p[1]},
   ...(f.shape==='pin'?{regrow:1.35}:{}),pixel:px,fruit:berry,fruitId:['garden',f.shape,f.style,f.berry,f.seed].join('-'),
   kissAt:f.kissAt,hasBells:f.charms.includes('bell'),makeAccent:f.pair||f.charms.length?()=>{
     const draw=animate();
     return (g,s)=>{g.save();try{draw(g,s)}finally{g.restore()}}
   }:null,shadow:px?false:undefined}
}
// Draw a whole scene in grid units. The original drawing is optional and remains independent.
function originalAccent(design){
 if(design.accent!==undefined)return design.accent;
 if(design.makeAccent)return design.makeAccent();
 const form=typeof design.form==='object'?design.form:M.forms[design.form||'sprig'];
 const birdBells=form?.name==='noel'&&design.bell!==false;
 return form?.name==='noel'&&!birdBells?null:form?.accent
}
M.ease=(t,start,end)=>{const u=Math.max(0,Math.min(1,(t-start)/(end-start)));return u*u*(3-2*u)};
M.perform=(design,{before,after,kissAt=design.kissAt??.72,stillAt=design.stillAt??kissAt,duration=design.duration??Math.max(2.25,kissAt+1.54)}={})=>{
 if(![kissAt,stillAt,duration].every(Number.isFinite)||kissAt<.1||kissAt>10||stillAt<=0||duration<Math.max(kissAt,stillAt))
   throw Error('kissAt、stillAt 与 duration 都以秒为单位，接触和留影时刻都须在演出内');
 return {...design,kissAt,stillAt,duration,accent:undefined,makeAccent(){
   const actors=originalAccent(design);
   const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
   return (g,state)=>{
     const live=state.t>=0&&state.t<=duration;
     const t=live?(reduced?(state.t<1.25?stillAt:Infinity):state.t):Infinity;
     const frame={...state,t,rest:!Number.isFinite(t),kissAt,stillAt,duration,layout:design.layout};
     function pass(fn,k){
       if(!fn)return;
       g.save();try{g.scale(k,k);fn(g,frame)}finally{g.restore()}
     }
     pass(before,U);pass(actors,1);pass(after,U)
   }
 }}
};
// A central pendant may be wide. Its cord, label and hinge turn together.
M.pendant=({at=[0,10],length=14,size=10,ink='#71412B',draw}={})=>
 (g,s)=>{
   const t=s.t;
   g.save();g.translate(...at);
   if(Number.isFinite(t))g.rotate(.32*Math.sin(t*10)*Math.exp(-1.8*t));
   g.beginPath();g.moveTo(0,0);g.lineTo(0,length);g.strokeStyle=ink;g.lineWidth=.62;g.stroke();
   g.translate(0,length);
   if(draw)draw(g,{...s,size});
   else{M.star(g,0,0,size*.52,ink);M.star(g,0,0,size*.43,'#FFD668')}
   g.restore()
 };
M.mini=mini;M.gather=options=>gather(options);
M.withPartners=(design,{seats,meet=[0,42],...opts}={})=>{
 if(!seats)throw Error('自画枝的伙伴需要两组落脚点 seats');
 const shapes={bend:'ring',swing:'bough',peek:'letter'};
 const recipe=gather({style:design.pixel?'pixel':'print',shape:shapes[opts.motion]||'bunch',...opts},seats,meet,design);
 return {...design,accent:undefined,kissAt:recipe.kissAt,hasBells:!!(design.hasBells||recipe.hasBells),makeAccent(){
   const base=originalAccent(design),pair=recipe.makeAccent?.();
   return (g,state)=>{for(const draw of [base,pair])if(draw){g.save();try{draw(g,state)}finally{g.restore()}}}
 }};
};
})(window.Mistletoe);
