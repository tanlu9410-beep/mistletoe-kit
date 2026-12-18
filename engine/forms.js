// Four examples. A form supplies composition, inks and optional decoration.
// Author coordinates start at the knot. The renderer handles sizing and bones.
((M)=>{
'use strict';
const B=M.brush, {DEG,parts,original}=B;
const strawberry={
  deep:'#13949E', mid:'#3BC2C6', jump:'#F34C47', jumpD:'#AD4442',
  cream:'#F3EBDC', mis:'#E7A096', ink:'#173B3D', gold:'#ECCE6C', goldD:'#B7BE66',
  berry:'#F3EBDC', grain:.72
};

// Construct a custom plant with the same drawing and motion as the first sprig.
function garden([x,y],seed,options={}){
  const rand=B.rng(seed), g={bones:[],stems:[],stemBones:[],leafBones:[],leaves:[],
    veins:[],fruit:[],offset:B.off(rand)};
  const at=([u,v])=>[x+u,y+v];
  function stem(p,e,w=4,parent=-1){
    const from=at(p),to=at(e);
    const id=g.bones.push({p:from,e:to,par:parent,kind:parent<0?'stem0':'stem1'})-1;
    g.stems.push(B.tube(B.bend(from,to,rand(-.12,.12)),w,w*.64));
    g.stemBones.push(id);
    return id;
  }
  function leaf(branch,degrees,len,width=len*rand(.36,.49),shape=options.leafShape??'classic'){
    if(!['classic','pointed','slim','round'].includes(shape))throw Error('叶形可用 classic / pointed / slim / round');
    if(shape==='slim')width*=.74;
    const p=g.bones[branch].e, a=degrees*DEG;
    const e=[p[0]+Math.cos(a)*len,p[1]+Math.sin(a)*len];
    let d=B.leaf(rand,...p,len,width,a,1.9);
    if(shape!=='classic'){
      const at=(u,v)=>[p[0]+u*len*Math.cos(a)-v*width*Math.sin(a),p[1]+u*len*Math.sin(a)+v*width*Math.cos(a)];
      d=shape==='round'?
        'M'+p+' C'+at(0,-.67)+' '+at(1,-.67)+' '+e+' C'+at(1,.67)+' '+at(0,.67)+' '+p+'Z':
        'M'+p+' Q'+at(.42,-1)+' '+e+' Q'+at(.48,.92)+' '+p+'Z'
    }
    g.leaves.push(options.leaf?options.leaf({x:p[0],y:p[1],angle:a,len,width,d}):d);
    g.veins.push(B.vein(rand,...p,len,width,a,rand(0,1)<.5?1:-1));
    g.leafBones.push(g.bones.length);
    g.bones.push({p,e,par:branch,kind:'leaf'});
  }
  function berries(bone,n=2,size=1){
    const p=g.bones[bone].e,fruit=B.fruitCluster(rand,p,n,size,bone);
    g.fruit.push(...(options.cluster?options.cluster({p,n,bone,fruit}):fruit));
  }
  return {stem,leaf,berries,rand,finish:()=>g};
}

// Grow clockwise around an empty centre. Direct the leaves along the tangent.
function wreath({stem,leaf,berries,rand}){
  const pos=(deg,r)=>[Math.sin(deg*DEG)*r,100-Math.cos(deg*DEG)*r];
  for(let i=0;i<21;i++){
    const a=i*360/21+rand(-3,3),r=rand(73,83);
    const b=stem(pos(a-22,79),pos(a,r),5);
    leaf(b,a-rand(12,33),rand(37,51));
    leaf(b,a+rand(12,32),rand(34,47));
    if(i%3===1)leaf(b,a-45,32,12);
    if([1,3,6,8,9,12,15,17,18,20].includes(i))berries(b,i%3===0?3:1,1.14);
  }
}

// Kiss ball. Start at the outside, let the last few clusters overlap the centre.
function pomander({stem,leaf,berries,rand}){
  for(let i=0;i<26;i++){
    const a=i*137.51, r=58*Math.sqrt(1-i/27), t=a*DEG;
    const b=stem([0,96],[Math.cos(t)*r,96+Math.sin(t)*r],4);
    const size=rand(36,52);if(i>19)leaf(b,a+162,rand(37,47),18);
    leaf(b,a-24,size);
    leaf(b,a+18,rand(33,46));
    if(i%2===0||i===23)berries(b,i%4?1:2,1.10);
  }
}
// Each twig of the miniature leans away from its neighbour.
function glass({stem,leaf,berries}){
  const trunk=stem([0,20],[1,76],5);
  for(const [x,y,a,n] of [[-41,89,153,1],[38,83,35,3],[-21,120,118,2],[29,121,61,1],[2,146,78,2]]){
    const b=stem([1,76],[x,y],4,trunk);
    leaf(b,a-23,36,14);leaf(b,a+29,40,18);berries(b,n,1.13);
  }
}

function star(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5-1.57,k=i%2?.47*r:r;
    ctx.lineTo(x+k*Math.cos(a),y+k*Math.sin(a));
  }
  ctx.closePath();ctx.fill();
}
function lantern(ctx,{t,c}){
  const pulse=t<1?Math.sin(t*Math.PI)**2:0;
  ctx.save();ctx.translate(0,4);ctx.rotate(.07+.21*pulse);
  ctx.strokeStyle=c.goldD;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(0,82);ctx.stroke();
  ctx.translate(0,91);
  star(ctx,2,3,21,c.jumpD);star(ctx,0,0,21,c.gold);
  star(ctx,-1,-2,7+12*pulse,c.cream);
  if(pulse>0){ctx.globalAlpha=pulse;for(let i=0;i<8;i++){
    ctx.rotate(Math.PI/4);ctx.fillStyle=c.gold;ctx.fillRect(-1.4,24+5*pulse,2.8,10*pulse);
  }}
  ctx.restore();
}
const forms={
  sprig:{bell:true, extras:true},
  wreath:{plant:wreath, colors:{deep:'#14655A',mid:'#55AD85',jump:'#E94336',jumpD:'#912C33',
    berry:'#FFF0CE',mis:'#EE9477',gold:'#FFBC32',goldD:'#B76732'},
    tails:[[77,-88,12,.4],[68,84,12,1]], accent:lantern},
  ball:{plant:pomander,colors:{deep:'#3957A2',mid:'#6E9EE2',jump:'#FF7B2C',jumpD:'#BD4123',
    berry:'#FFD35D',mis:'#F78769',gold:'#FFDB75'},tails:[[175,-66,17,.15],[142,63,11,1]],bell:true},
  globe:{plant:glass,colors:{deep:'#12847F',mid:'#48BCA8',jump:'#D83852',jumpD:'#882542',
    berry:'#F64145',mis:'#F6A14C'},tails:[[58,-48,8,.1],[44,53,6,1.4]],
    back(ctx,{c}){
      ctx.fillStyle='#C7EBEAAD';ctx.beginPath();ctx.arc(0,105,93,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#5495B4';ctx.lineWidth=3.6;ctx.stroke();
      for(const [x,y,r] of [[-55,55,6],[54,49,4],[63,131,6],[-59,129,4]])star(ctx,x,y,r,c.cream);
    },
    accent(ctx,{c,t}){
      ctx.lineCap='round';ctx.lineWidth=6;ctx.strokeStyle='#FFF9E0';
      ctx.beginPath();ctx.arc(0,105,84,3.42,4.00);ctx.stroke();
      ctx.beginPath();ctx.arc(0,105,85,.42,.79);ctx.stroke();
      if(t<1.4)for(let i=0;i<12;i++){
        const a=i*2.4+t*.8, r=60+8*Math.cos(i*3+t*4);
        star(ctx,r*Math.cos(a),106+r*Math.sin(a),Math.sin(t/1.4*Math.PI)*5,c.cream);
      }
    }
  }
};

function resolvePalette(form,colors){
  const roles=new Set([...Object.keys(strawberry),'twig',...Object.keys(form?.colors||{})]);
  for(const k of Object.keys(colors||{}))if(!roles.has(k))throw Error('未知枝叶颜色 '+k+'，可用 '+[...roles].join(' / '));
  return {...strawberry,...form?.colors,...colors};
}
function compose(anchor,opts={}){
  const form=typeof opts.form==='object'?opts.form:forms[opts.form||'sprig'];
  if(!form)throw Error('没有这种挂件轮廓');
  const c=(opts.palette||resolvePalette)(form,opts.colors);
  if(form.arrange||opts.arrange)return M.arrange(anchor,opts,c,form);
  const recipe=JSON.parse(JSON.stringify(original));
  const built=new Map(), plant=opts.plant??form.plant;
  const active={pine:form.extras,redBerries:form.extras,bell:opts.bell??form.bell,bow:opts.bow!==false,sprig:true};
  for(const entry of recipe.parts){
    const {kind,seeds,opts:o}=entry;
    if(!active[kind])continue;
    const part=opts.parts?.[kind]||parts[kind];
    if(kind==='bow'){
      const tails=opts.tails||form.tails;
      if(tails) o.ears.forEach((ear,i)=>{
        const [length,drift,wave,phase]=tails[i];
        ear.tail={...ear.tail,length,drift,wave,phase};
      });
    }
    Object.assign(o,opts.settings?.[kind]);
    let geom;
    if(kind==='sprig'&&plant){
      const space=garden(anchor,opts.seed??17,opts);
      plant(space);geom=space.finish();
    }else{
      if(kind==='sprig'){
        Object.assign(o,{leaf:opts.leaf,cluster:opts.cluster});
        if(opts.seed!=null)seeds.main=opts.seed;
      }
      geom=part.build(B.streams(seeds),anchor,o);
    }
    opts.edit?.(kind,geom,B);
    built.set(kind,{part,geom});
  }
  recipe.layers=recipe.layers.filter(([k])=>built.has(k));
  recipe.boneOrder=recipe.boneOrder.filter(k=>built.has(k));
  recipe.volume=opts.volume??true;
  const rig=B.assembleRig(recipe,built,c,anchor);
  if(!rig.berries.length)throw Error('画稿至少需要一颗挂在枝端的果子。');
  return {rig,c,recipe,built,form};
}
Object.assign(M,{resolvePalette,forms,strawberry,compose,garden,star,lantern});
})(window.Mistletoe);
