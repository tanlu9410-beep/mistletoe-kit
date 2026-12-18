// Standalone drawing studies. Load brush.js and forms.js first.
((M)=>{
'use strict';
const B=M.brush;
const facts=(kind,{seed,settings,at=[180,67]}={})=>{
  const {opts,seeds}=structuredClone(B.original.parts.find(p=>p.kind===kind));
  if(seed!=null)seeds[Object.keys(seeds)[0]]=seed;
  return B.parts[kind].build(B.streams(seeds),at,{...opts,...settings});
};
function finish(o,markup,geom,points){
  const prefix=o.name||'study';
  if(!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(prefix))throw Error('画法样例需要有效的 SVG 编号');
  const svg=markup.replace(/(id="|url\(#)(lc0|tailm|bowc)/g,'$1'+prefix+'-$2');
  const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
  node.style.cssText='position:fixed;left:-2000px;top:0;visibility:hidden;width:360px;height:360px';
  node.innerHTML=svg;document.body.append(node);const {x,y,width,height}=node.getBBox();node.remove();
  const bounds=[x-3,y-3,width+6,height+6];
  return {svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+bounds.join(' ')+'">'+svg+'</svg>',geom,points,bounds};
}
const paint=(o={})=>M.resolvePalette(M.forms[o.form],o.colors);
function branch(o={}){
  const g=facts('sprig',o),p=B.parts.sprig,c=paint(o);
  return finish(o,p.draw(g,c,{layer:'leaves',volume:true})+p.draw(g,c,{layer:'berries'}),g,g.bones.map(b=>b.e));
}
function leaf(o={}){
  const {at=[20,60],len=50,width=21,deg=-12,amp=1.6,seed=7}=o;
  const r=B.rng(seed),a=deg*B.DEG,c=paint(o);
  const d=B.leaf(r,...at,len,width,a,amp),v=B.vein(r,...at,len,width,a,-1);
  const g={leaves:[d],veins:[v],stems:[],offset:B.off(r)};
  return finish(o,B.parts.sprig.draw(g,c,{layer:'leaves',volume:true}),g,[at,[at[0]+len*Math.cos(a),at[1]+len*Math.sin(a)]]);
}
function berries(o={}){
  const {at=[60,60],n=3,size=1,seed=41}=o,g={fruit:B.fruitCluster(B.rng(seed),at,n,size)};
  return finish(o,B.parts.sprig.draw(g,paint(o),{layer:'berries'}),g,[at]);
}
function bow(o={}){
  const g=facts('bow',o);return finish(o,B.parts.bow.draw(g,paint(o),{layer:'knot'}),g,[g.anchor]);
}
function ribbons(o={}){
  const g=facts('bow',o);
  return finish(o,B.parts.bow.draw(g,paint(o),{layer:'tails',width:360,height:360}),g,
    g.tails.flatMap(t=>[t.points[0],t.points.at(-1)]));
}
function charm(o={}){
  const g=facts('bell',o);return finish(o,B.parts.bell.draw(g,paint(o)),g,[g.from,g.center]);
}
function texture({seed=31,colors}={}){
  const r=B.rng(seed);return B.makeGrain(paint({colors}),()=>r(0,1));
}
function shadow({dx=7,dy=1,alpha=.24,color='#3a3474'}={}){
  return {dx,dy,alpha,color};
}
function layout(o={}){return M.compose(o.at||[180,67],o)}
M.studies={branch,leaf,berries,bow,ribbons,charm,palette:paint,texture,shadow,layout};
})(window.Mistletoe);
