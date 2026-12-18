// Five built-in hand-arranged forms. Each cutout swings on its own pivot.
// The floral recipes are at the end. All distances are in drawing units.
((M)=>{
'use strict';
const B=M.brush,D=Math.PI/180,cos=a=>Math.cos(a*D),sin=a=>Math.sin(a*D);
function arrange(O,opts,c,form){
 const R=B.rng(opts.seed||form.seed),pick=a=>a[Math.floor(R(0,a.length))];
 const bones=[{p:O,e:[O[0],O[1]+30],kind:'knot',par:-1}],berries=[],ops=[],leaves=[];
 const absolute=(x,y)=>[O[0]+x,O[1]+y];
 const grain=M.brush.rng(opts.grainSeed||91);
 let g;
 // A mask on the ink keeps the paper grain off the empty space.
 function print(canvas){
   const w=canvas.width,h=canvas.height;let x0=w,x1=0,y0=h,y1=0;
   const ctx=canvas.getContext('2d'),data=ctx.getImageData(0,0,canvas.width,canvas.height),a=data.data;
   for(let i=0;i<a.length;i+=4)if(a[i+3]){
     const j=i>>>2,x=j%w,y=Math.floor(j/w);
     if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
     let v=grain(-1,1),h=v*Math.abs(v)*c.grain;
     if(h<0){const f=1+h*.22;a[i]*=f;a[i+1]*=f;a[i+2]*=f}
     else for(let j=0;j<3;j++)a[i+j]+=(250-a[i+j])*h*.41;
   }
   if(x0>x1)return null;
   x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);
   canvas.width=Math.min(w,x1+3)-x0;canvas.height=Math.min(h,y1+3)-y0;
   ctx.putImageData(data,-x0,-y0);
   return [x0*.5,y0*.5,canvas.width*.5,canvas.height*.5]
 }
 // Paint in local coordinates. The root of each stem is at (0,0).
 function piece(x,y,angle,r,draw,kind='pine',parent=0){
   const id=bones.length;
   bones.push({p:absolute(x,y),e:absolute(x+cos(angle)*r*.65,y+sin(angle)*r*.65),kind,par:parent,
     o:{lim:kind==='bell'?.45:kind==='ear'?.19:.24}});
   const img=document.createElement('canvas');r=Math.ceil(r);img.width=img.height=4*r;
   g=img.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.translate(r,r);g.rotate(angle*D);
   g.lineCap='round';g.lineJoin='round';draw(id);const box=print(img);if(!box)return id;
   ops.push({t:'art',items:[{img,box:[O[0]+x-r+box[0],O[1]+y-r+box[1],box[2],box[3]],b:id}]});return id
 }
 function at(x,y,a,s,fn){g.save();g.translate(x,y);g.rotate(a*D);g.scale(s,s);fn();g.restore()}
 function path(d,fill,stroke,w=1){
   const p=typeof d==='string'?new Path2D(d):d;
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
 }
 function oval(x,y,rx,ry,col,a=0){
   g.beginPath();g.ellipse(x,y,rx,ry,a*D,0,Math.PI*2);g.fillStyle=col;g.fill()
 }
 function line(x,y,X,Y,col,w=1){
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 function ink(d,base,dark,light,vein){
   at(1,1.6,0,1,()=>path(d,dark));at(-.8,-.7,0,1,()=>path(d,c.cream));
   path(d,base);if(vein)path(vein,light)
 }
 function blade(x,y,a,s,color=c.deep,bright=c.mid){
   at(x,y,a,s,()=>{
     const d='M0 0C10 -6 24 -12 40 -8C54 -4 51 7 39 9Q22 11 0 0Z';
     ink(d,color,c.ink,bright,'M6 0 Q31 -10 43 -4 Q32 -2 6 0')
   })
 }
 function holly(x,y,a,s,col=c.deep){
   at(x,y,a,s,()=>{
     const d='M0 0 Q10 -2 10 -13 Q20 -9 25 -18 Q33 -11 43 -15 Q44 -5 57 -2 Q46 1 46 12 Q34 8 30 16 Q21 10 13 14 Q14 5 0 0Z';
     ink(d,col,c.ink,c.mid,'M1 0 Q14 2 54 -2 Q44 -4 43 -13 Q33 -9 25 -16 Q20 -8 12 -11 Q12 -2 1 0');
     path('M1 0 Q25 1 49 -2 M14 0L23 -9 M28 -1L36 6',null,c.cream,1.15)
   })
 }
 function fir(x,y,a,len,color=c.deep,frost=false){
   at(x,y,a,len/68,()=>{
    path('M0 0 Q36 -7 67 1',null,color,3);
    for(const sign of [-1,1]){
     for(let i=0;i<12;i++){
       const px=i*4.6,py=-3*Math.sin(i*.22),l=(17-i*.63)*R(.8,1.14),A=sign*R(28,59);
       at(px,py,A,l/18,()=>{
         path('M0 0Q9 -3 18 0 Q16 5 0 1Z',color);
         if(frost||i%3===0)path('M2 .1Q9 -2 18 0Q16 2 2 .1',frost?'#FFFDEE':c.mid)
       })
     }
    }
    path('M47 -1Q58 -4 69 1Q61 4 47 -1',color)
   })
 }
 function coins(x,y,a,s,col=c.mid,light=c.cream){
   at(x,y,a,s,()=>{
    path('M0 0 Q36 8 67 -1',null,c.ink,2.1);
    for(let i=0;i<7;i++){
     const q=i%2?1:-1;
     at(8+i*8,2,q*R(21,67),1-.055*i,()=>{
       ink('M0 0C-4 -8 6 -14 16 -10 Q31 -3 20 6 Q6 13 0 0',col,c.ink,light,'M0 0Q8 -4 20 -3Q10 0 0 0')
     })
    }
   })
 }
 function cone(x,y,a,s){
   at(x,y,a,s,()=>{
     path('M0 0 C-27 -1 -15 39 0 45 C17 42 25 0 0 0','#693328');
     for(let i=4;i>=0;i--){
       const scale=[.68,1,.97,.8,.5][i];
       for(let j=-1;j<=1;j++)at(j*10*scale,3+i*8+(j===0?3:0),-j*24,scale,()=>{
         path('M-7 -3Q0 1 7 -3Q8 5 0 11Q-8 5 -7 -3','#8B4631','#512A29',.9);
         path('M-7 -3Q0 1 7 -3Q5 3 0 5Q-6 3 -7 -3','#CA794A');
         path('M-7 -3Q0 1 7 -3Q-1 4 -7 -3',c.cream)
       })
     }
   })
 }
 function poinsettia(x,y,a,s){
  at(x,y,a,s,()=>{
   for(let i=0;i<10;i++)at(0,0,72*(i%5)+(i<5?0:41)+R(-9,9),i<5?R(.88,1.07):R(.52,.73),()=>{
     const d='M0 0 Q5 -11 18 -12 Q23 -13 38 -2 Q31 -1 24 8 Q11 14 0 0Z';
     ink(d,i<5?c.jump:'#FF5942','#9A142F','#C51E39','M1 0 Q18 1 38 -2 Q21 18 1 0');
     path('M5 0 Q17 -3 29 -2',null,'#FF9A65',1.1)
   });
   for(let i=0;i<7;i++)oval(5*cos(i*60),5*sin(i*60),2.4,2.7,i%2?c.gold:c.cream);
   oval(0,0,3,3,'#D57725')
  })
 }
 function sunflower(x,y,a,s){
   at(x,y,a,s,()=>{
    for(let i=0;i<21;i++)at(0,0,i*137.5,R(.81,1.07),()=>{
      const col=i<10?'#F37819':pick(['#FFC125','#FFAD1C','#FFCF43']);
      path('M5 0Q15 -16 35 0 Q19 14 5 0',col,'#DE5319',.8);
      path('M12 0Q18 -3 30 0Q20 -1 13 3','#E96916')
    });
    oval(0,0,16,15,'#5B2D2A');oval(0,0,12.4,12.8,'#3D2430');
    for(let i=0;i<29;i++){
      const r=i<18?13:8;
      oval(cos(i*20)*r,sin(i*20)*r,1.15,1.15,i<18?'#EF9940':'#A45939')
    }
   })
 }
 function pumpkin(x,y,a,s){
   at(x,y,a,s,()=>{
    path('M-4 -10 Q3 -20 0 -30 L8 -28 Q10 -20 2 -10Z','#60512D');
    for(const i of [-2,2,-1,1,0]){
      const X=i*8.2,Y=Math.abs(i)*1.1;
      oval(X,Y,10.8,20-Math.abs(i)*2,'#B97634',i*10);
      oval(X-1,Y-1.6,10,18.8-Math.abs(i)*2,'#F9D792',i*10);
      oval(X-2,Y-4,8.6,16-Math.abs(i)*2,'#FFF3CD',i*10)
    }
    path('M-2 -19Q-15 -33 -25 -21Q-13 -14 -2 -19','#778044')
   })
 }
 function maple(x,y,a,s,col){
   at(x,y,a,s,()=>{
     const d='M0 0L-3 -13 4 -11 -2 -24 12 -19 14 -26 20 -12 26 -23 29 -15 49 -8 42 -3 54 1 35 8 38 13 20 11 19 24 11 20 2 27 4 12 -6 15Z';
     ink(d,col,'#96351E','#FFE49A','M-3 1L41 0 11 2 21 16 7 2 10 -13 5 0Z')
   })
 }
 function flake(x,y,s,col){
  at(x,y,8,s,()=>{
    for(let i=0;i<6;i++){
     g.rotate(Math.PI/3);
     path('M0 0V-17 M-4 -13L0 -9 4 -13 M-3 -7L0 -4 3 -7',null,col,2.3);
     oval(0,-17,2,2,col)
    }
  })
 }
 // Register every real fruit on its own parent. Fine twigs remain after release.
 function fruit(x,y,a,pattern,radius=6.2,parent=0){
   parent=resolve(parent,[x,y]);
   checkParent(parent);
   let id=piece(x,y,a,68,()=>{
     for(const [u,v] of pattern)path('M0 0 Q'+(u*.56)+' '+(v*.24+1.5)+' '+u+' '+v,null,c.twig,1.65)
   },'stem1',parent);
   fruitStems.add(id);
   const fruit=pattern.map(([u,v,size=1])=>{
     const px=x+cos(a)*u-sin(a)*v,py=y+sin(a)*u+cos(a)*v;
     const b=B.fruitCluster(R,absolute(px,py),1,1,id)[0],r=radius*size;
     b.x=O[0]+px;b.y=O[1]+py;b.r=r;
     b.d=B.blob(R,t=>[b.x+r*Math.cos(t*6.283),b.y+r*.97*Math.sin(t*6.283)],12,.45,b.x,b.y);
     return b
   });
   const batch=B.parts.sprig.rig({fruit},c,{layer:'berries',bone:i=>i}).berries;
   ops.push({t:'berries',items:batch.map((_,i)=>i+berries.length)});berries.push(...batch)
 }
 function bow(x,y,a,s,style='velvet'){
   if(opts.bow===false)return;
   const checked=style!=='velvet',paper=c.cream,dark=c.jumpD,red=c.jump;
   function fabric(d,angle=0){
     const p=new Path2D(d);
     at(1.3,2,0,1,()=>path(d,dark));
     path(p,checked?paper:red,dark,1.3);
     if(checked){
       g.save();g.clip(p);g.rotate(angle*D);
       const size=style==='black'?12:9;
       g.globalAlpha=.70;
       for(let j=-165;j<165;j+=size){
         line(j,-175,j,175,red,size*.53);line(-175,j,175,j,red,size*.53)
       }
       g.restore()
     }
   }
   // Independent cloth pieces pivot behind the knot.
   for(const sign of [-1,1]){
     piece(x,y,a,Math.ceil(140*s),()=>at(0,0,0,s,()=>{
       g.scale(sign,1);
       if(style==='velvet'){
         const d=sign<0?'M0 -2C6 41 5 82 30 129L37 113 52 119C32 91 23 30 10 -2Z':
           'M0 -2C15 31 12 72 16 113L27 98 40 104C27 78 26 27 11 0Z';
         fabric(d);path('M4 0Q14 24 16 69L10 25Z',dark);
         path('M9 3Q19 35 21 46L13 3','#FC584A')
       }else{
         const d=sign<0?'M-4 1 C25 26 33 71 66 104L68 87 84 90 C55 60 50 25 6 -2Z':
          'M0 0 C20 27 44 47 58 87L65 73 80 74 C64 42 49 22 9 -4Z';
         fabric(d,42);path('M4 0Q28 23 39 54Q22 27 4 0',dark)
       }
     }),'ear')
   }
   piece(x,y,a,Math.ceil(92*s),()=>at(0,0,0,s,()=>{
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);if(sign===1){g.rotate(-.09);g.scale(.88,1.08)}
      if(style==='gingham'){
        fabric('M0 2Q58 -4 76 -14 C96 -39 56 -53 3 -4 L0 2 M13 -5 Q63 -36 68 -23 Q63 -16 13 -5Z',-22);
        path('M37 -7Q77 -14 74 -28Q84 -12 37 -7',dark)
      }else{
        fabric('M2 0 Q26 -35 56 -37 Q74 -35 72 -8 C71 16 49 17 5 5Z',-23);
        path('M6 1Q34 -15 62 -8C78 3 56 19 6 1',dark);
        path('M12 -5Q37 -29 61 -28Q36 -22 12 -5',checked?paper:'#FF7763');
        path('M7 2Q35 4 56 7L30 9',red)
      }
      g.restore()
    }
    fabric('M-11 -9 Q0 -13 11 -8L9 8 Q0 14 -11 8Z',2);
    path('M-8 -5Q-9 -9 6 -7 L-6 -4',paper)
   }),'ear')
 }
 function cluster(x,y,a=0,s=1){fruit(x,y,a,[[7,-4],[15,2,.92],[8,8,1.02],[24,-4,.75]],6*s)}
 function sprout(x,y,a=0,s=1){fruit(x,y,a,[[18,-7],[24,6,.93],[32,-3,1.1],[43,4,.81]],6*s)}
 // Group stationary stems and perches on the knot. Moving berries keep their own pivots.
 function sheetContext(){
   const img=document.createElement('canvas');
   img.width=768;img.height=688;
   const ctx=img.getContext('2d',{willReadFrequently:true});ctx.scale(2,2);ctx.translate(192,56);
   return ctx
 }
 function sheet(draw,parent=0,label){
   checkParent(parent);
   const ctx=sheetContext(),img=ctx.canvas;
   draw(ctx);
   const b=print(img);
   if(b&&label)parts.push({name:String(label),w:b[2]-2,h:b[3]-2});
   if(b)ops.push({t:'art',items:[{img,box:[O[0]-192+b[0],O[1]-56+b[1],b[2],b[3]],b:resolve(parent,[b[0]+b[2]/2-192,b[1]+b[3]/2-56])}]})
 }
 // All callbacks share the knot's coordinate system, regardless of their parent.
 const fruitStems=new Set(),parts=[];
 function checkParent(id){
   if(!Number.isInteger(id)||id<0||id>=bones.length)throw Error('挂点应为 0 或之前一笔返回的编号。')
 }
 function joint(kind,parent,from,to,draw){
   checkParent(parent);
   const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
   if(!valid(from)||!valid(to)||Math.hypot(to[0]-from[0],to[1]-from[1])<.01)
     throw Error('一笔需要两个不同的点 [x,y]。');
   const id=bones.length;
   bones.push({kind,par:parent,p:absolute(...from),e:absolute(...to)});
   if(kind==='leaf')leaves.push({b:id});
   if(draw)sheet(ctx=>draw(ctx,from,to),id);
   return id
 }
 // A long stroke is cut into short joints, like a real twig or a cloth ribbon,
 // so its tip lags, whips and can cross its neighbours. Each joint keeps its own
 // slice of the same drawing; slices overlap a little so a bend leaves no gap.
 const chains=new Map();
 function resolve(id,pt){
   const ch=chains.get(id);
   if(!ch||!pt)return id;
   const [ax,ay]=ch.a,dx=ch.b[0]-ax,dy=ch.b[1]-ay;
   const t=((pt[0]-ax)*dx+(pt[1]-ay)*dy)/(dx*dx+dy*dy||1);
   return ch.ids[Math.max(0,Math.min(ch.ids.length-1,Math.floor(t*ch.ids.length)))]
 }
 function slab(ctx,a,b,t0,t1,pad){
   const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,W=1000;
   const s0=t0<=0?-W:t0*L-pad,s1=t1>=1?W:t1*L+pad;
   ctx.beginPath();
   for(const [s,w] of [[s0,-W],[s1,-W],[s1,W],[s0,W]])ctx.lineTo(a[0]+ux*s-uy*w,a[1]+uy*s+ux*w);
   ctx.closePath();ctx.clip()
 }
 function split(kind,nextKind,parent,from,to,draw,n,pad){
   if(n<=1)return joint(kind,parent,from,to,draw);
   const ids=[],lerp=t=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t];
   let source;
   for(let k=0;k<n;k++){
     const t0=k/n,t1=(k+1)/n;
     parent=joint(k?nextKind:kind,parent,lerp(t0),lerp(t1));
     if(draw){
       if(!source){
         const ctx=sheetContext();
         draw(ctx,from,to);
         source=ctx.canvas;
       }
       sheet(ctx=>{
         slab(ctx,from,to,t0,t1,pad);
         ctx.drawImage(source,-192,-56,384,344);
       },parent);
     }
     ids.push(parent)
   }
   chains.set(parent,{a:from,b:to,ids});
   return parent
 }
 function stem(from,to,draw,parent=0){
   parent=resolve(parent,from);
   const n=Math.max(1,Math.min(3,Math.round(Math.hypot(to[0]-from[0],to[1]-from[1])/34)));
   return split(parent?'stem1':'stem0','stem1',parent,from,to,draw||((ctx,a,b)=>{
     ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
     ctx.strokeStyle=c.twig;ctx.lineWidth=3;ctx.lineCap='round';ctx.stroke()
   }),n,1)
 }
 const leaf=(parent,a,b,draw)=>joint('leaf',resolve(parent,a),a,b,draw);
 function charm(parent,a,b,draw,label='吊饰'){
   const id=joint('bell',resolve(parent,a),a,b);
   sheet(ctx=>draw(ctx,a,b),id,label);
   return id
 }
 // Consecutive tails form a single rope with no hard angle stop: a stop pins
 // cloth to one side. Short ribbons are cut into about four joints.
 function ribbon(parent,points,draw){
   if(!Array.isArray(points)||points.length<2)throw Error('飘带至少要两个点。');
   parent=resolve(parent,points[0]);
   const n=Math.max(1,Math.ceil(4/(points.length-1)));
   for(let i=1;i<points.length;i++){
     const k=i-1;
     parent=split('tail','tail',parent,points[k],points[i],(ctx,a,b)=>draw(ctx,a,b,k),n,2)
   }
   return parent
 }
 const api={stem,leaf,ribbon,charm,sheet,ink,piece,at,path,oval,line,blade,holly,fir,coins,cone,poinsettia,sunflower,pumpkin,maple,flake,
   fruit,bow,cluster,sprout,rand:R,pick,c,opts};
 (opts.arrange||form.arrange)(api);
 // Do not count a berry buried under a flower, cone or fold. Test the centre
 // and a ring of points against only those layers printed later.
 const visible=[],cover=[];
 for(const op of [...ops].reverse()){
   if(op.t==='art'){cover.push(...op.items);continue}
   op.items=op.items.filter(i=>{
     const {cx,cy,br}=berries[i];let open=0;
     for(let k=0;k<9;k++){
       const px=cx+(k?br*.68*cos(45*k):0),py=cy+(k?br*.68*sin(45*k):0);
       if(!cover.some(({img,box:[u,v,w,h]})=>px>=u&&py>=v&&px<u+w&&py<v+h&&
         img.getContext('2d').getImageData((px-u)*2,(py-v)*2,1,1).data[3]>155))open++
     }
     return open>=5
   })
 }
 for(const op of ops)if(op.t==='berries')op.items=op.items.map(i=>visible.push(berries[i])-1);
 if(!visible.length)throw Error(berries.length?'果位全部被前景遮住，静止时没有可摘的果子。':'画稿没有登记可摘的果子。');
 const moving=new Set();
 for(const op of ops)if(op.t==='art')for(const {b} of op.items)
   if(b&&!fruitStems.has(b))moving.add(b);
 // A subdivided stem still counts as one drawn stroke in the preview.
 const continuations=new Set([...chains.values()].flatMap(({ids})=>ids.slice(1)));
 const stems=bones.filter((b,i)=>/^stem/.test(b.kind)&&!fruitStems.has(i)&&!continuations.has(i)).length;
 return {form,c,rig:{bones,ops,berries:visible,leaves,parts,stems,resolvePoint:resolve,moving:moving.size,foliage:[...moving].some(i=>!["bell","tail","ear"].includes(bones[i].kind))},built:new Map(),recipe:{name:form.name}}
}


// A heart built from two bent branches. Keep space between the two bells.
function noel({piece,at,path,oval,line,holly,fir,blade,cone,poinsettia,sprout,cluster,c,opts}){
 piece(0,0,0,225,()=>{
  path('M0 23 C-63 -48 -152 22 -108 99 Q-95 132 0 201 Q105 127 113 84 C142 5 59 -37 0 23Z',null,c.ink,13);
  path('M0 24Q-20 -14 0 -29 Q21 -12 0 24',null,c.goldD,4)
 });
 const curve=[[2,20,-119],[22,4,-137],[47,-6,-155],[76,-4,-176],[99,9,-134],[112,34,-113],[116,62,-89],[111,85,-57],[99,106,-53],[80,127,-44],[59,146,-41],[38,164,-33],[15,185,-45]];
 for(const side of [-1,1]){
   for(const [i,[u,y,a]] of curve.entries()){
     const x=u*side,A=side<0?180-a:a;
     piece(x,y,A,67,()=>{
       fir(0,0,side*14,48,c.deep);
       fir(2,0,-side*16,53,i%3===0?'#48916B':c.ink)
     });
   }
   for(const [x,y,a,s] of [[30,3,-28,.76],[69,-5,22,.84],[112,35,62,.82],[112,79,107,.72],[77,126,113,.85],[52,151,148,.82],[16,185,113,.71]]){
     piece(x*side,y,side<0?180-a:a,66,()=>{
        holly(0,0,side*13,s);blade(1,0,side*-32,s*.94,'#89AA58','#CEF18B')
     },'leaf')
   }
 }
 for(const [x,y,a,k] of [[-111,59,18,.93],[100,88,-2,.87],[-26,168,-54,.78]]){
  piece(x,y,a,54,()=>cone(0,0,0,k))
 }
 for(const [x,y,a] of [[-96,12,141],[91,23,-40],[96,106,64],[-66,137,121],[45,161,10],[-37,3,190]])sprout(x,y,a,1.03);
 for(const [x,y,a] of [[-103,97,61],[93,63,27],[-24,12,-7],[-29,167,180],[44,-8,17],[58,141,-34]])cluster(x,y,a,1.05);
 for(const [x,y,s,a] of [[-83,13,.84,18],[110,50,.72,-15],[0,193,1,23],[31,178,.61,55]]){
   piece(x,y,a,48,()=>poinsettia(0,0,0,s),'ear')
 }
 if(opts.bow!==false)piece(0,19,0,35,()=>{
   path('M0 0C-30 -29 -40 17 -4 5C29 19 36 -24 0 0Z',c.jump,c.jumpD,2);
   path('M0 3Q-10 8 -19 21L-10 19 -8 24 0 6 10 22 12 16 21 18Q9 4 0 3',c.jump);
   oval(0,1,6,6,c.gold)
 },'ear')
}
// The letter is the container. Shoots grow out of the open flap.
function frost({piece,at,ink,path,line,oval,blade,coins,fir,fruit,sprout,cluster,flake,c}){
 piece(0,0,0,189,()=>{
   path('M-91 121L0 -9 92 103',null,'#886843',2.8);
   path('M-98 116 L-5 24 Q0 20 5 24 L96 106Z','#6795A2','#255D6A',2);
   path('M-87 115L-2 32L79 103Z','#A6CECF');
   oval(0,-7,7,7,c.gold);oval(-2,-9,2.4,2.4,c.cream)
 });
 for(const [x,y,a,k] of [[-34,117,205,1.24],[-45,114,227,1.28],[-12,100,248,1.33],[18,103,296,1.44],[43,117,320,1.47],[56,122,350,1.03]]){
   piece(x,y,a,123,()=>{
    fir(0,0,-14,65*k,c.ink);fir(8,0,15,64*k,c.deep,true)
   })
 }
 for(const [x,y,a,k] of [[-28,88,194,1.18],[-38,81,238,1.17],[9,53,307,.96],[45,100,335,1.12],[-7,90,263,.93]]){
   piece(x,y,a,112,()=>coins(0,0,0,k,'#89BEB1','#D8E6B6'),'stem1')
 }
 for(const [x,y,a] of [[-51,83,219],[47,87,314],[22,68,298],[-18,84,246],[-75,119,171],[66,105,12]]){
  piece(x,y,a,82,()=>{
   blade(0,0,0,1.29);blade(4,0,33,.97,'#619C86','#B4CE7D');blade(9,0,-35,.94)
  },'leaf')
 }
 sprout(-74,64,190);sprout(70,55,334);sprout(-32,51,236);
 cluster(30,35,315);cluster(-38,76,210);cluster(57,85,15);
 piece(0,145,-8,130,()=>{
   ink('M-94 -49 L5 5 96 -48 94 55 -93 55Z','#FAE9C7','#2F6174','#FFFAE6','M-92 -44L0 5 -92 53Z');
   path('M-94 55L-6 -8Q0 -13 7 -9L94 55Z','#FFF7DF','#B5AAA2',1.8);
   for(let i=-7;i<=7;i++){
     const x=i*12;
     path('M'+x+' 42l7 0 -5 8h-7Z',i%2?'#3786A3':c.jump)
   }
   for(let i=0;i<6;i++)for(const side of [-1,1]){
      const x=side*86,y=-39+i*13;
      line(x-2,y,x+2,y+5,i%2?c.jump:'#3786A3',3.7)
   }
   // A little postmark in the right-hand corner.
   oval(59,16,14,14,'#9BC4BE');flake(59,16,.58,'#FFFFF2');
   path('M38 21q10 6 22 2 M36 26q10 6 22 2 M34 31q10 6 22 2',null,'#517B80',1.8);
   oval(0,-2,17,16,c.jumpD);oval(-1,-4,16,15,c.jump);
   path('M0 3Q-14 -6 -7 -10Q-3 -12 0 -8 Q6 -14 9 -9 Q12 -5 0 3',c.cream)
 },'ear');
 for(const [x,y,a] of [[-91,95,137],[91,74,41]]){
   piece(x,y,a,77,()=>{blade(0,0,4,1.1);blade(0,0,31,.82,'#79AB8F','#DAEABB')},'leaf')
 }
 sprout(-95,112,99,1.12);sprout(98,92,82,1.19);
 for(const [x,y,k] of [[-82,45,.79],[79,48,.66],[-106,110,.61],[97,110,.51]]){
    piece(x,y,90,28,()=>{flake(.6,1,k,c.ink);flake(0,0,k,c.cream)},'leaf')
 }
}
// A left-heavy autumn crescent. The inner arc cradles the sleeping fox.
function harvest({piece,path,oval,line,blade,coins,cone,maple,sunflower,cluster,sprout,c,rand}){
 piece(0,0,0,280,()=>{
  path('M0 2C-143 9 -145 214 -7 221 Q83 228 119 137 C53 197 -62 153 -55 73 Q-50 23 0 2Z','#B8652A');
  path('M0 2C-141 9 -145 205 -7 215 Q71 222 119 132 C51 193 -52 150 -50 74 Q-47 24 0 2Z','#F8B638');
  path('M0 2C-89 10 -125 115 -75 167 Q-139 48 0 2','#FFE580');
  line(0,0,-2,21,'#956030',2.6);oval(0,0,7,7,'#EB7434');oval(-1,-1,3,3,c.cream)
 });
 const bed=[[-14,10,163],[-32,18,146],[-50,28,144],[-72,52,124],[-89,74,116],[-96,97,94],[-96,124,76],[-85,151,56],[-72,172,41],[-54,190,27],[-31,202,11],[-2,210,-9],[23,206,-24],[48,196,-41],[74,177,-51]];
 for(const [i,[x,y,a]] of bed.entries()){
   piece(x,y,a,80,()=>{
     blade(0,0,-24,rand(.74,1.1),i%2?'#A73A25':'#D97224','#FFB846');
     blade(0,0,19,rand(.79,1.2),i%2?'#6F793D':'#BA452A','#EFAD38')
   })
 }
 for(const [x,y,a,k] of [[-61,45,197,.93],[-98,89,120,.84],[-55,176,94,.83],[-2,201,13,.89],[53,188,0,.96]]){
   piece(x,y,a,88,()=>coins(0,0,0,k,'#75885C','#D4C679'),'leaf')
 }
 for(const [x,y,a,k,col] of [[-46,28,215,.82,'#F08016'],[-87,71,186,.94,'#F4AA21'],[-95,119,112,.94,'#E94529'],[-60,172,39,1.04,'#F99013'],[6,203,35,1,'#C94027'],[70,174,-4,.86,'#F7A425']]){
   piece(x,y,a,76,()=>maple(0,0,0,k,col),'leaf')
 }
 piece(1,197,-68,49,()=>cone(0,0,0,.84));
 piece(-100,99,-24,48,()=>cone(0,0,0,.81));
 for(const [x,y,a] of [[-55,44,261],[-101,65,202],[-82,164,148],[-33,191,68],[52,183,18]])sprout(x,y,a,1.05);
 for(const [x,y,a] of [[-50,40,115],[-87,110,164],[-73,141,119],[15,210,-5],[78,148,-41]])cluster(x,y,a,1);
 piece(-76,158,12,53,()=>sunflower(0,0,0,1.16),'ear');
 piece(0,0,90,70,()=>{
   line(0,0,42,0,'#9F6233',1.8);path('M31 0L40 -3 43 -11 47 -3 57 0 48 3 44 11 40 3Z','#FFC426','#AE5B25',1.5)
 },'stem1')
}
function pen(g){
 const path=(d,c,s,w=1)=>{const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}};
 const oval=(x,y,a,b,c,angle=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,angle*D,0,Math.PI*2);g.fill()};
 const heart=(x,y,k,c)=>{g.save();g.translate(x,y);g.scale(k,k);path('M0 7C-17 -4 -6 -14 0 -7 C6 -14 17 -4 0 7Z',c);g.restore()};
 g.lineCap='round';g.lineJoin='round';
 return {path,oval,heart}
}
function birds(g,{t,c}){
 const {path,oval,heart}=pen(g),v=t<1.45?Math.sin(Math.min(1,t/.53,(1.45-t)/.57)*Math.PI/2):0;
 for(const side of [-1,1]){
   g.save();g.scale(side,1);
   const x=40-13*v,y=95+4*v;
   path('M9 23Q17 41 '+x+' '+(y-21),null,c.goldD,2.45);
   g.translate(x,y);
   oval(0,-20,5,6,'#AE5520');oval(0,-20,2,3,c.cream);
   oval(2,24,6,6,c.ink);
   path('M11 3 Q22 0 29 -11 Q33 9 17 14Z','#E67E21','#B75321',1.6);
   path('M-18 -2 Q-19 -19 -3 -19C16 -21 17 -7 18 3Q18 11 23 16 Q26 22 1 21 L-22 18 Q-16 8 -18 -2Z',side>0?'#FFB22B':'#FFCF4B','#A7501B',1.8);
   path('M-16 -1 Q-4 3 -5 14 L-19 14Z',c.cream);
   path('M-16 -8 L-27 -3 -16 1Z','#B33D2A');
   oval(-12,2,3.7,2.3,'#EE7251');
   if(v>.87)path('M-12 -5q2.5 3 5 0',null,c.ink,2.1);
   else oval(-10,-5.6,1.9,2.5,c.ink);
   g.save();g.rotate(-v*.62);
   path('M0 2Q9 -7 20 -4Q15 13 4 11Q-1 10 0 2',side>0?'#DE6323':'#D97928');
   path('M4 3L12 0M6 7L14 3',null,c.cream,1.55);g.restore();
   path('M-21 16Q-1 11 22 17Q7 23 -21 16Z','#9B4D21');
   path('M-18 16Q3 12 22 17',null,c.cream,2.4);g.restore()
 }
 if(v>.84)heart(0,77,Math.min(1,(v-.84)*8),c.jump)
}
function letter(g,{t,c}){
 const {path,heart}=pen(g);
 const f=t<1.8?Math.sin(t/1.8*Math.PI):0;
 // The lower edge of a note is hidden by the front folds.
 g.save();g.translate(0,145);g.rotate(-8*D);
 g.clip(new Path2D('M-103 -60 L-16 -10 Q0 -32 16 -10 L100 -58 L100 -175 -103 -175Z'));
 g.translate(0,-34-36*f);g.rotate(.08-.18*f);
 path('M-42 -21L41 -23 41 49 -42 49Z','#F9E7BB','#AA6644',2);
 path('M-36 -16H35V47H-36Z','#FFF9DC');
 heart(0,0,.8+f*.32,'#DA3844');
 path('M-24 13 H26 M-23 20H17 M-22 27H22',null,'#80A8A2',2.4);
 g.restore();
 if(f>0)for(let j=0;j<5;j++)M.star(g,-37+19*j,86-45*f+11*sin(j*43),f*5,'#FFFDF1')
}
function doze(g,{t,c}){
 const {path,oval,heart}=pen(g);
 const v=t<1.85?Math.sin(Math.PI*t/1.85)**2:0;
 const fur='#E15724',ink='#703126',cream='#FFF0C5';
 g.translate(25,125);
 path('M-54 9Q-50 -21 -20 -29C14 -49 45 -35 48 -10 C63 23 14 41 -25 30Z',fur,ink,2);
 path('M-43 12Q-16 -7 5 2 L3 25 -30 27Z',cream);
 g.save();g.translate(-20,-6-5*v);g.rotate(-.1+v*.14);
 path('M-26 -5L-27 -35 Q-17 -33 -9 -22Q0 -24 10 -21L27 -33L23 -4Q24 13 2 20Q-23 15 -26 -5Z',fur,ink,2);
 path('M-23 -29L-13 -17L-22 -14Z M14 -17L23 -26L20 -13Z','#6C302A');
 path('M-29 -5Q-7 -7 0 8Q11 -7 28 -4Q23 14 0 20Q-21 15 -29 -5',cream);
 path('M-18 -4Q-13 1 -9 -4 M8 -4Q13 1 17 -4',null,'#433138',2.4);
 oval(0,9,4,3,'#412E2D');oval(-18,3,4,2,'#F1976E');oval(19,3,4,2,'#F1976E');g.restore();
 g.save();g.translate(40,4);g.rotate(.19*v);
 path('M0 -20C-6 14 -46 2 -69 16 Q-91 28 -101 9C-103 40 -46 48 -12 34Q18 22 0 -20Z','#F78028',ink,2.2);
 path('M-98 16 Q-92 27 -68 16L-57 24 -61 27 -53 38 Q-87 38 -98 16',cream);
 path('M-45 25Q-16 23 -7 11',null,'#E65A25',2.3);g.restore();
 if(v>0){heart(20,-45-22*v,1.05*v,'#DB3E31');heart(35,-43-33*v,.57*v,'#FFAB21')}
}
M.arrange=arrange;
Object.assign(M.forms,{
 frost:{name:'frost',seed:122,arrange:frost,accent:letter,colors:{
   deep:'#176660',mid:'#6CB6A5',ink:'#174451',berry:'#F13F3F',twig:'#8C423F',jump:'#E82F3A',jumpD:'#9F2132',cream:'#FFFAE7',mis:'#992234'}},
 noel:{name:'noel',seed:374,arrange:noel,accent:birds,colors:{
   deep:'#12675D',mid:'#4FAC75',ink:'#133F45',berry:'#FF5143',twig:'#8E3328',jump:'#EA253A',jumpD:'#941933',cream:'#FFF8D7',gold:'#FFC23B',goldD:'#AC561D',mis:'#AB2632'}},
 harvest:{name:'harvest',seed:83,arrange:harvest,accent:doze,colors:{
   deep:'#77362D',mid:'#E2782C',ink:'#512D27',berry:'#FFAE29',twig:'#742F23',jump:'#212435',jumpD:'#221D26',cream:'#FFF0C7',mis:'#B53315'}}
});
// Classics. Both use the same leaves and fruit physics as the shaped examples.
const ringPoint=(a,r=104)=>[r*cos(a),109+r*sin(a)];
function citrus({piece,at,path,oval,line,blade,holly,fir,coins,cone,cluster,sprout,bow,c,opts,rand}){
 // Three intertwined stems under the greenery keep a clear opening.
 piece(0,109,0,126,()=>{
   for(const [r,paint,w] of [[105,c.ink,27],[97,c.deep,6],[111,'#885033',4]]){
     path('M'+r+' 0a'+r+' '+r+' 0 1 1 -'+r*2+' 0a'+r+' '+r+' 0 1 1 '+r*2+' 0',null,paint,w)
   }
 });
 // Lean each bough along the circle. Leave a few bare tips on the outside.
 for(let j=0;j<26;j++){
   const a=j*360/26+rand(-3,3);
   piece(...ringPoint(a,94+rand(-3,3)),a+90,89,()=>{
     fir(0,0,-12,rand(60,76),c.deep);
     fir(0,3,26,rand(51,71),j%3?c.ink:'#387660');
     fir(8,0,-32,rand(45,63),j%2?'#477C53':'#1F6855',j%5===1)
   })
 }
 for(const [a,l] of [[-106,55],[-78,60],[-48,63],[-22,55],[10,65],[37,64],[58,52],[83,57],[129,54],[158,68],[184,64],[208,55],[234,57]]){
    piece(...ringPoint(a,111),a+61,86,()=>{
      fir(0,0,-8,l,'#377464');
      fir(0,0,14,l+6,'#448666',true)
    })
 }
 for(const a of [-100,-54,1,52,123,188,223]){
    piece(...ringPoint(a,98),a+64,84,()=>coins(0,0,0,.99,'#70A67D','#D1E996'),'leaf')
 }
 for(const a of [-93,-72,-51,-32,-15,6,29,50,67,86,112,137,158,178,196,216,235,252]){
   piece(...ringPoint(a,102+rand(-6,7)),a+90,76,()=>{
      holly(0,0,rand(-34,8),rand(.87,1.09));
      blade(4,2,rand(27,45),rand(.78,1.01),'#307453','#A6C865');
      blade(8,0,rand(-45,-27),rand(.71,.95),'#116155','#70B483')
   },'leaf')
 }
 for(const a of [-96,-27,17,78,144,193,235]){
    piece(...ringPoint(a,93),a+108,66,()=>{
       blade(3,0,17,1,'#247468','#83B976');blade(4,0,-8,.86,'#246952','#A3BE59')
    },'leaf')
 }
 for(const a of [-65,-19,24,70,113,156,196,245])sprout(...ringPoint(a,102),a+34,1.08)
 for(const [a,r,turn] of [[-95,88,-44],[-11,102,-23],[49,102,12],[100,89,-6],[151,108,13],[204,107,30]]){
    piece(...ringPoint(a,r),a+turn,53,()=>cone(0,0,0,.84),'ear')
 }
 // Citrus wheels. Break a wedge edge and offset the pith for a cut-print look.
 function slice(x,y,angle,s){
   piece(x,y,angle,42,()=>at(0,0,0,s,()=>{
     oval(1,2,30,29,'#A34124');oval(0,0,30,29,'#FF8916');
     oval(-1,-1,26.5,26,'#FFE8A2');
     for(let j=0;j<9;j++){
       at(-1.7,0,j*40,rand(.93,1.04),()=>{
         path('M3 0 L20 -7 Q25 -7 23 4 Q23 7 20 7 L4 1Z',j%3?'#FF951D':'#F77421');
         path('M9 0 L21 -4 Q22 -2 21 -1Z','#FFCC50');
         if(j%3===1)oval(14,2,2.9,1.15,c.cream,9)
       })
     }
     oval(-1,0,3,3,c.cream)
   }),'ear')
 }
 slice(-83,41,-24,.93);slice(82,49,21,1.11);slice(91,78,-14,.74);slice(22,210,24,.92);
 for(const [a,r] of [[-114,106],[-84,108],[-41,118],[-11,85],[18,115],[50,96],[88,97],[114,117],[163,99],[188,124],[201,86],[237,96]]){
   cluster(...ringPoint(a,r),a+75,1.04)
 }
 for(const a of [-111,-59,9,62,105,169,208]){
    piece(...ringPoint(a,99),a+12,24,()=>{
      for(let i=0;i<5;i++)at(0,0,i*72,1,()=>{
       oval(7,0,7.5,4.9,'#DBBB7D');oval(7,-1,7.2,4.7,c.cream)
      });
      oval(0,0,4,4,'#F6A21C');oval(-1,-1,2.3,2.3,'#FFDD62')
    },'leaf')
 }
 bow(-83,177,17,.78,opts.fabric||'velvet')
}
function glow(g,{t,c}){
 const {oval,path}=pen(g);
 const active=t<1.9;
 for(const a of [-89,-57,-16,12,42,72,99,157,191,226,251]){
   const [x,y]=ringPoint(a,108+10*cos(a*3));
   const f=active?Math.max(0,1-Math.abs(t-.2-(a+90)/300)*2.9):0;
   oval(x+1,y+1,3.7,3.7,'#97512B');oval(x,y,3.5,3.5,'#FFC33E');oval(x-1,y-1,1.6,1.6,c.cream);
   if(f>0){
     g.save();g.translate(x,y);g.scale(f,f);
     oval(0,0,19,19,'#FFE95755');oval(0,0,12,12,'#FFE75F99');
     path('M0 -17Q2 -1 13 0Q2 1 0 16Q-1 2 -14 0Q-1 -2 0 -17','#FFFAD8');
     g.restore()
   }
 }
}
// A small hand-tied swag. The wood begins at the knot, never at a leaf tip.
function bouquet({piece,at,path,oval,line,ink,blade,fir,coins,cluster,sprout,fruit,bow,c,opts,rand}){
 piece(0,0,0,58,()=>{
   path('M-3 8Q-36 -21 -6 -43 Q22 -51 4 11',null,'#794738',4);
   path('M-3 8Q-35 -22 -6 -43 Q22 -51 4 11',null,'#E4B360',1.8);
   for(const x of [-12,-2,11])line(x,-26,0,33,c.ink,5)
 });
 const stems=[[-91,73],[-65,112],[-42,153],[-23,196],[5,221],[27,166],[53,117],[99,87]];
 for(const [x,y] of stems){
   const a=Math.atan2(y,x)/D,L=Math.hypot(x,y);
   piece(0,0,a,L+11,()=>{
     path('M0 0 Q'+L*.5+' '+(x*.12)+' '+L+' 0',null,c.ink,4);
     path('M0 1 Q'+L*.5+' '+(x*.12)+' '+L+' 0',null,'#709774',1.6)
   })
 }
 for(const [x,y,a,l] of [[-25,28,151,96],[-27,55,130,107],[-21,81,112,97],[-16,130,98,93],[21,29,37,102],[28,50,52,87],[26,85,62,98],[20,136,74,74]]){
   piece(x,y,a,l+20,()=>{fir(0,0,0,l,c.deep);fir(0,0,-13,l*.85,'#4B9582',true)})
 }
 for(const [x,y,a,k] of [[-59,54,152,1.13],[-61,103,134,1.13],[-32,156,115,1],[17,158,70,1.04],[59,69,31,1.23],[61,98,61,.97]]){
    piece(x,y,a,102,()=>coins(0,0,0,k,'#83BBAE','#DEF0C7'),'leaf')
 }
 // Slender outer branches bend back up at the tips.
 for(const [x,y,a,l] of [[-55,51,145,82],[-48,107,146,78],[62,66,32,76],[43,122,46,73],[-8,166,81,60]]){
   piece(x,y,a,l+20,()=>{
     path('M0 0Q'+l*.64+' 13 '+l+' -5',null,c.ink,2.2);
     blade(l*.32,3,21,.76,'#458C70','#A8CB8A');
     blade(l*.48,4,-30,.79,'#297C6F','#9CC8A0');
     blade(l*.71,1,-21,.68,'#217662','#9BCB9F')
   },'stem1')
 }
 // The terminal pairs are broader than the small forks higher up.
 for(const [x,y,angle,k] of [[-60,50,142,1.4],[-37,73,119,1.3],[-56,110,127,1.18],[-27,138,116,1.16],[-21,193,115,1.09],[2,185,76,.85],[4,216,80,1.12],[29,162,60,1.18],[54,114,57,1.2],[86,80,44,1.08],[34,56,44,1.49],[-6,94,81,1.35],[-6,48,90,1.37]]){
   piece(x,y,angle,90,()=>{
     blade(0,0,-24,k,c.deep,c.mid);
     blade(1,0,25,k*.97,'#137268','#76B591');
     blade(-1,0,4,k*.77,'#299878','#B6D99D')
   },'leaf')
 }
 for(const [x,y,a] of [[-78,65,145],[-65,119,121],[-25,154,115],[5,212,87],[47,127,54],[85,74,35],[11,67,35],[-22,49,122]])sprout(x,y,a,1.21);
 for(const [x,y,a] of [[-78,103,110],[-68,125,102],[-31,170,76],[8,214,58],[52,117,56],[85,91,57],[-9,96,75]])cluster(x,y,a,1.2);
 // Nodding winter roses. The back petals are tipped with rose ink.
 function rose(x,y,a,s){
   piece(x,y,a,45,()=>at(0,0,0,s,()=>{
     for(let j=0;j<5;j++)at(0,0,j*72,rand(.91,1.1),()=>{
       ink('M0 0C-8 -7 -19 -21 -7 -28Q-3 -30 1 -27 Q14 -32 13 -16Q10 -3 0 0',
          j%2?'#FFE4D3':'#FFF5DB','#A45754','#F9968E','M0 0Q-9 -22 -6 -25L-2 -14L1 -22L1 -11Q11 -25 8 -20Q5 -12 0 0');
       path('M-3 -5L-8 -16 M2 -8L5 -18',null,'#DA7D6E',1)
     });
     oval(0,0,8,8,'#994C36');
     for(let j=0;j<10;j++)oval(7*cos(j*36),7*sin(j*36),2,2,'#FFC845');
     oval(-1,-.5,4,4,'#DA9134')
   }),'ear')
 }
 rose(-51,121,14,.68);rose(39,181,-6,.84);
 if(opts.bell!==false){
   for(const [x,y,a,k] of [[-2,4,11,.84],[2,4,-11,1.01]]){
     piece(x,y,90+a,170,()=>at(0,0,-90,1,()=>{
      line(0,0,0,122,'#8B481F',3.1);line(1,0,1,122,'#FFD27B',1.5);
      at(0,121,0,k,()=>{
        oval(0,0,5,7,'#BD6536');oval(0,0,2.9,4.1,'#FFE18C');
        oval(0,34,6,6,'#8A402A');
        ink('M-18 33C-10 24 -17 5 0 4C17 4 11 24 18 33Z','#FFB628','#8F5323','#FFE484','M-15 30Q-7 22 -10 8L1 5Q-5 15 -4 30');
        oval(0,33,19,3.4,'#A44B26');oval(0,31,19,3.1,'#FFD453');
        path('M0 23C-10 16 -4 12 0 16C6 10 10 17 0 23',c.jump)
      })
     }),'bell')
   }
 }
 if(opts.bow!==false){
   for(const s of [-1,1]){
     piece(0,1,0,206,()=>{
       at(0,0,0,1,()=>{
        const d=s<0?'M-4 0C-72 23 -57 89 -97 134L-78 127L-73 141C-41 107 -50 43 6 9Z':'M5 0C69 27 30 105 78 167L76 144L94 151C53 108 83 35 10 -3Z';
        ink(d,c.jump,c.jumpD,'#FF8981',s<0?'M-6 4C-65 31 -56 99 -91 130C-52 98 -59 45 -6 4':'M6 5C64 36 30 95 78 158C40 99 71 32 6 5');
        path(s<0?'M-8 6C-59 44 -44 88 -78 129':'M10 3C70 38 40 101 84 145',null,'#FFCC90',1.8)
       })
     },'ear')
   }
   piece(0,0,-5,95,()=>{
     for(const side of [-1,1]){
       const d=side<0?'M0 1 C-29 -42 -74 -43 -81 -21 C-93 12 -35 19 0 4Z':'M3 1 C26 -16 75 -45 80 -9 C83 20 38 16 3 6Z';
       ink(d,c.jump,c.jumpD,'#FF8B7B',side<0?'M-9 -2Q-55 -44 -76 -22Q-54 -38 -9 -2':'M12 0Q63 -34 75 -13Q58 -26 12 0');
       path(side<0?'M-7 4 Q-61 -13 -77 -6Q-56 14 -7 4':'M9 4 Q61 -7 76 1Q58 16 9 4',c.jumpD);
       for(let j=0;j<7;j++)oval(side*(22+j*8),-5-Math.sin(j*.38)*(side<0?11:6),1.45,1.45,'#FFCB9F')
     }
     ink('M-10 -6Q1 -13 10 -6L9 10Q0 15 -10 10Z',c.jump,c.jumpD,'#FF7C67','M-8 8L-8 -5L-2 -7L-4 7');
     oval(0,1,5,5,c.gold);oval(-1,0,2.4,2.4,c.cream)
   },'ear')
 }
 for(const [x,y,a] of [[-102,79,141],[99,89,28],[-70,124,128]]){
   fruit(x,y,a,[[8,6,.78],[16,-2,1],[29,4,.86],[38,-4,.72]],6.5)
 }
 rose(-75,84,-22,1.01);rose(69,72,16,.9);
}
Object.assign(M.forms,{
 citrus:{name:'citrus',seed:240,arrange:citrus,accent:glow,colors:{
  deep:'#145340',ink:'#123F39',mid:'#438554',twig:'#87392D',berry:'#EB3332',mis:'#911F34',
  jump:'#DA2440',jumpD:'#801C35',cream:'#FFF4CD',gold:'#FFBA29'}},
 bouquet:{name:'bouquet',seed:211,arrange:bouquet,colors:{
  deep:'#085553',ink:'#163E45',mid:'#4CA488',twig:'#588267',berry:'#FFF9D9',mis:'#E49972',
  jump:'#E62A48',jumpD:'#982039',cream:'#FFF0D6',gold:'#FFBC3A'}}
});
})(window.Mistletoe);
