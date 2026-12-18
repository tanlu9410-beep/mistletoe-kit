// Branch physics, cloth, snowfall, storage and contact. See NOTICES.md.
window.Mistletoe ||= {}; window.Mistletoe.runtime={};
(function(){
'use strict';
function mul(A,B){return[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]]}
function rotAt(px,py,t){var c=Math.cos(t),s=Math.sin(t);return[c,s,-s,c,px-c*px+s*py,py-s*px-c*py]}
function ap(M,x,y){return[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]]}
function cl(x,a,b){return x<a?a:x>b?b:x}
function backOut(x){var u=x-1;return 1+2.70158*u*u*u+1.70158*u*u}
function segD(P,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=cl(((P[0]-a[0])*dx+(P[1]-a[1])*dy)/l2,0,1),qx=a[0]+dx*t,qy=a[1]+dy*t;return{d:Math.hypot(qx-P[0],qy-P[1]),t:t,q:[qx,qy]}}

var KIND={

  knot:{f:1.2,da:.05,dr:.20,m:4,gw:.008,gt:4,tb:.15,lim:.4},
   
  ear:{f:1.6,da:.04,dr:.06,m:1.5,gw:.02,gt:.5,tb:.3,lim:.2},
  stem0:{f:.95,da:.03,dr:.045,m:4,gw:.06,gt:.8,lim:.4},
  stem1:{f:1.15,da:.03,dr:.045,m:2.5,gw:.08,gt:1,lim:.45},
  leaf:{f:1.4,da:.03,dr:.04,m:1,gw:.45,gt:1.2,tb:1.4,lim:.5},
  pine:{f:.9,da:.03,dr:.045,m:2.5,gw:.06,gt:.8,lim:.4},
  tail:{f:1.0,da:.03,dr:.1,m:1,gw:.04,gt:1.5,tb:.3,lim:.5},
  bell:{f:.75,da:.02,dr:.035,m:2,gw:.03,gt:3,lim:.45}};
var JIT={stem0:.15,stem1:.15,leaf:.15,pine:.15,ear:.1,bell:0},BELLK=+(new URLSearchParams('').get('bk')||2.4),BELLD=.12;  
var QS=new URLSearchParams(''),QDR=+(QS.get('dr')||1),QDA=+(QS.get('da')||1),QTF=+(QS.get('tf')||1),QKF=+(QS.get('kf')||1);  
var H=1/60,KD=60,CD=6,JM=240,RT=30,TUGF=1400,SNAPJ=320,FOLLOW=.45;
 
var TU={swa:+(QS.get('swa')||7),swt:+(QS.get('swt')||.95),swd:+(QS.get('swd')||1.05),tdr:+(QS.get('tdr')||.1),tlim:+(QS.get('tlim')||.5)},SWDIR=-1;  
var HAND=['stem0','stem1','leaf','pine','tail','bell','ear'];

function mountRig(opt){
  var root=opt.root,host=opt.host,O=opt.O,PK=opt.k,X0=opt.box[0],Y0=opt.box[1],CW=opt.box[2],CH=opt.box[3];
  var dxHost=0,dyHost=0;
  var dpr=opt.resolution||Math.min(2,window.devicePixelRatio||1),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,dead=false,SC=PK*dpr;
  var sh=opt.shadow,shc=null,shx=null;
   
  var shq=null,sqx=null;
   
  var shL=[];
   
  var SHD=+(new URLSearchParams('').get('shd')||2); 
  function mkSh(d){SHD=d;shL=[];var lw=Math.round(CW*dpr),lh=Math.round(CH*dpr);while(lw>CW/SHD+1){lw=Math.ceil(lw/2);lh=Math.ceil(lh/2);var lc=document.createElement('canvas');lc.width=lw;lc.height=lh;var lx=lc.getContext('2d');lx.imageSmoothingQuality='high';shL.push(lx)}
    if(!shL.length){var c0=document.createElement('canvas');c0.width=Math.round(CW*dpr);c0.height=Math.round(CH*dpr);shL.push(c0.getContext('2d'))}
    shc=shL[shL.length-1].canvas;shx=shL[shL.length-1]}
  if(sh)mkSh(SHD);
  var shOK=false;
  var cv=document.createElement('canvas');cv.className='mt-rig';cv.width=Math.round(CW*dpr);cv.height=Math.round(CH*dpr);
  cv.style.cssText='position:absolute;left:'+X0+'px;top:'+Y0+'px;width:'+CW+'px;height:'+CH+'px;pointer-events:none';host.appendChild(cv);
   
  var SHLIVE=!!sh&&QS.get('shlive')!=='0';
  var ctx=cv.getContext('2d',{willReadFrequently:!!opt.exactHit});
   
  var tiles=(opt.grain||[]).map(function(g){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d'),im=x.createImageData(256,256),D=im.data;for(var i=0;i<D.length;i+=4)g.fn(D,i);x.putImageData(im,0,0);return{c:c,blend:g.blend||'source-over'}});
  var tmp=document.createElement('canvas'),tx=tmp.getContext('2d');
  function grainify(c){if(!tiles.length)return;tmp.width=c.width;tmp.height=c.height;var cx=c.getContext('2d');
    tiles.forEach(function(g){tx.globalCompositeOperation='source-over';tx.clearRect(0,0,tmp.width,tmp.height);tx.fillStyle=tx.createPattern(g.c,'repeat');tx.fillRect(0,0,tmp.width,tmp.height);
      tx.globalCompositeOperation='destination-in';tx.drawImage(c,0,0);cx.globalCompositeOperation=g.blend;cx.drawImage(tmp,0,0)});cx.globalCompositeOperation='source-over'}
   
  function sprite(box,layers,grain){var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(box[2]*SC));c.height=Math.max(1,Math.ceil(box[3]*SC));var x=c.getContext('2d');
    layers.forEach(function(L){x.setTransform(SC,0,0,SC,-box[0]*SC,-box[1]*SC);x.save();if(L.clip)x.clip(L.clip);if(L.off)x.translate(L.off[0],L.off[1]);x.fillStyle=L.fill;x.globalAlpha=L.alpha==null?1:L.alpha;x.fill(L.p);x.restore()});
    x.resetTransform();if(grain)grainify(c);return c}
   
  var patC={};function pat(col){if(patC[col])return patC[col];var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,256,256);grainify(c);return patC[col]=ctx.createPattern(c,'repeat')}

  var B=opt.bones.map(function(s,bi){var K=Object.assign({},KIND[s.kind]||KIND.stem1,s.o||{}),L=Math.hypot(s.e[0]-s.p[0],s.e[1]-s.p[1])||1;
    var om=6.2832*(K.f||1.8)*(s.kind==='tail'?QTF:1)*(s.kind==='knot'?1:QKF)*(1+(JIT[s.kind]||0)*Math.sin(bi*12.9898+.7)),KB=KIND[s.kind]||KIND.stem1;
    return{p:s.p,e:s.e,par:s.par,kind:s.kind,L:L,ux:(s.e[0]-s.p[0])/L,uy:(s.e[1]-s.p[1])/L,kk:om*om*H*H,da:(K.da==null?KB.da:K.da)*QDA,dr:(K.dr==null?KB.dr:K.dr)*QDR,m:K.m||1,phiPrev:null,gw:K.gw,gt:K.gt,tb:K.tb||.6,lim:K.lim||1,
      a:0,ax:0,ay:0,cur:null,prev:null,phi:0,M:null,f1:3+Math.random()*4,f2:7+Math.random()*6,p1:Math.random()*6.283,p2:Math.random()*6.283}});
   
  var ops=opt.ops,all=[];ops.forEach(function(op){if(op.t==='sprite')op.items.forEach(function(it){it.c=sprite(it.box,it.layers,op.grain!==false);all.push(it)})});
  var berries=(opt.berries||[]).map(function(s){var be=Object.assign({on:true,s:1,g:0,str:0,gr:null},s);
    if(s.art){grainify(s.art);return be}
    be.n={c:sprite(s.box,[{p:s.pm,fill:opt.berryCol.mis,off:s.off},{p:s.pc,fill:opt.berryCol.cream},{p:s.ph,fill:'#fff'}],true)};
    be.gn={c:sprite(s.box,[{p:s.pc,fill:opt.berryCol.green||'#b8c88a'}],true)};all.push(be.n,be.gn);return be});
   
  var AT=document.createElement('canvas'),AW=1024,ax=0,ay=0,rowH=0;all.sort(function(a,b){return b.c.height-a.c.height});
  all.forEach(function(it){var w=it.c.width+2,h=it.c.height+2;if(ax+w>AW){ax=0;ay+=rowH;rowH=0}it.sx=ax+1;it.sy=ay+1;it.sw=it.c.width;it.sh=it.c.height;ax+=w;rowH=Math.max(rowH,h)});
  AT.width=AW;AT.height=Math.max(1,ay+rowH);var atx=AT.getContext('2d');all.forEach(function(it){atx.drawImage(it.c,it.sx,it.sy);it.c=null});
  var atlas=AT;if(window.createImageBitmap)createImageBitmap(AT).then(function(b){atlas=b}).catch(function(){});
  function blit(it,box){ctx.drawImage(atlas,it.sx,it.sy,it.sw,it.sh,box[0],box[1],box[2],box[3])}
  var S=[PK,0,0,PK,O[0]*(1-PK),O[1]*(1-PK)],DS=mul([dpr,0,0,dpr,-X0*dpr,-Y0*dpr],S),ID=[1,0,0,1,0,0];
  var grab=null,tugs={},SW=[],KQ=[],tNow=null;
  function applyTail(){B.forEach(function(b){if(b.kind==='tail'){b.dr=TU.tdr*QDR;b.lim=TU.tlim}})}applyTail();
   
  var RO=opt.tail||QS.get('tail')||'rope',ROPE=RO==='rope',TW=+(QS.get('tw')||22),TKS=+(QS.get('tks')||10),TR=+(QS.get('tr')||4),TCD=+(QS.get('tcd')||2),TTV=+(QS.get('ttv')||5),TGT=+(QS.get('tgt')||900),TFL=+(QS.get('tfl')||.3),TFY=+(QS.get('tfy')||.22),TJ=+(QS.get('tj')||.6);
  var ropes=[];
  if(ROPE){var seenT={};B.forEach(function(b,i){if(b.kind!=='tail'||seenT[i]||(B[b.par]&&B[b.par].kind==='tail'))return;
    var ids=[i];seenT[i]=1;for(;;){var nx=-1,last=ids[ids.length-1];for(var j=0;j<B.length;j++)if(B[j].par===last&&B[j].kind==='tail'){nx=j;break}if(nx<0)break;ids.push(nx);seenT[nx]=1}
    var R=[b.p.slice()];ids.forEach(function(id){R.push(B[id].e.slice())});
    ropes.push({ids:ids,R:R,base:b.par,L:ids.map(function(id){return B[id].L}),x:null,xp:null,ph:ropes.length*2.1+.4})})}
  function ropeStep(r,h,W,sT,t){var Mb=B[r.base].M,n=r.R.length-1,k,x=r.x,xp=r.xp;
    if(!x){x=r.x=r.R.map(function(p){return ap(Mb,p[0],p[1])});xp=r.xp=x.map(function(p){return p.slice()})}
    var G=r.R.map(function(p){return ap(Mb,p[0],p[1])}),amp=reduced?.4:1,keep=1-TCD*h,hh=h*h;
    for(k=1;k<=n;k++){var u=k/n,ks=TKS*(.45+TR*(1-u)*(1-u)),  p=x[k],q=xp[k],vx=(p[0]-q[0])*keep,vy=(p[1]-q[1])*keep;
      var fl=1+TFL*Math.sin(t*(3.1+u*2.3)+k*.9+r.ph),wx=TW*W*fl*amp,wy=TW*Math.abs(W)*TFY*Math.sin(t*(4.3+u*1.7)+k*1.3+r.ph*1.7)*amp;
      var ax=ks*(G[k][0]-p[0])+wx+TGT*sT*amp,ay=ks*(G[k][1]-p[1])+wy;
      q[0]=p[0];q[1]=p[1];p[0]+=vx+ax*hh;p[1]+=vy+ay*hh}
    if(grab&&r.ids.indexOf(grab.b)>=0){var gk=r.ids.indexOf(grab.b)+1;x[gk][0]+=(grab.tx-x[gk][0])*FOLLOW;x[gk][1]+=(grab.ty-x[gk][1])*FOLLOW}
    for(var it=0;it<6;it++){x[0][0]=G[0][0];x[0][1]=G[0][1];
      for(k=0;k<n;k++){var a=x[k],b=x[k+1],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-6,e=(d-r.L[k])/d;
        if(k===0){b[0]-=dx*e;b[1]-=dy*e}else{a[0]+=dx*e*.5;a[1]+=dy*e*.5;b[0]-=dx*e*.5;b[1]-=dy*e*.5}}}
    for(k=0;k<n;k++){var bb=B[r.ids[k]],P=B[bb.par],ph=Math.atan2(x[k+1][1]-x[k][1],x[k+1][0]-x[k][0])-Math.atan2(bb.uy,bb.ux),a2=Math.atan2(Math.sin(ph-P.phi),Math.cos(ph-P.phi));
      // Short hand-drawn ribbons use the same angular limit as spring tails.
      if(opt.bones[r.ids[k]].limitRope&&Math.abs(a2)>bb.lim){
        a2=cl(a2,-bb.lim,bb.lim);
        var phi=P.phi+a2+Math.atan2(bb.uy,bb.ux);
        x[k+1]=[x[k][0]+bb.L*Math.cos(phi),x[k][1]+bb.L*Math.sin(phi)];
        xp[k+1]=x[k+1].slice()
      }
      bb.a=a2;bb.phi=P.phi+a2;bb.phiPrev=bb.phi;bb.M=mul(P.M,rotAt(bb.p[0],bb.p[1],a2))}}
   
  function ropeJostle(F){ropes.forEach(function(r,ri){if(!r.x)return;var n=r.x.length-1,s=ri?.8:1;for(var k=1;k<=n;k++){var w=k/n*s*H;r.xp[k][0]-=F[0]*w;r.xp[k][1]-=F[1]*w}})}
  function ropeKick(bi,F){ropes.forEach(function(r){var j=r.ids.indexOf(bi);if(j<0||!r.x)return;for(var k=1;k<r.x.length;k++){var w=Math.exp(-Math.abs(k-(j+1))/2)*TTV*H;r.xp[k][0]-=F[0]*w;r.xp[k][1]-=F[1]*w}})}

  function fk(){for(var i=0;i<B.length;i++){var b=B[i],P=b.par>=0?B[b.par]:null;b.phi=(P?P.phi:0)+b.a;b.M=mul(P?P.M:ID,rotAt(b.p[0],b.p[1],b.a))}}
  function poseLeaves(){
    if(opt.pair&&opt.pair.poseLeaves)opt.pair.poseLeaves(B,ap,mul,rotAt);
  }
  function dir(b){var c=Math.cos(b.phi),s=Math.sin(b.phi);return[b.ux*c-b.uy*s,b.ux*s+b.uy*c]}

  function push(bi,P,F,gain,anc,toV){for(var j=bi,first=true;j>=0;j=B[j].par,first=false){var b=B[j],w=gain*(first?1:anc);if(!w||b.phiPrev==null)continue;
    var pv=ap(b.M,b.p[0],b.p[1]),lev=cl(Math.hypot(P[0]-pv[0],P[1]-pv[1])/b.L,0,1)*w/b.m;
    if(toV){var d=dir(b);b.phiPrev-=(d[0]*F[1]-d[1]*F[0])*lev*H/b.L}else{b.ax+=F[0]*lev;b.ay+=F[1]*lev}}}
   
  function physics(h,W,sT,t){var i,b;for(i=0;i<B.length;i++){B[i].ax=0;B[i].ay=0}
    if(grab){var gb=B[grab.b],gp=ap(gb.M,grab.l[0],grab.l[1]),vx=(gp[0]-grab.px)/h,vy=(gp[1]-grab.py)/h;grab.px=gp[0];grab.py=gp[1];
      var dx=grab.tx-gp[0],dy=grab.ty-gp[1];if(dx*dx+dy*dy>grab.slip*grab.slip)grab=null;  
      else if(gb.par>=0)push(gb.par,gp,[KD*dx-CD*vx,KD*dy-CD*vy],1,.5,false)}  
    for(var k in tugs){var be=berries[k],bp=ap(bM(be),be.cx,be.cy);push(be.b,bp,[0,TUGF*tugs[k].k],1,.6,false)}
    var amp=reduced?.35:1,hh=h*h;
    for(var kq=KQ.length-1;kq>=0;kq--){if(t<KQ[kq].t)continue;var kw=KQ[kq].w;KQ.splice(kq,1);B.forEach(function(bb){if(bb.kind==='bell'&&bb.phiPrev!=null)bb.phiPrev-=kw*h})}  
     
    for(i=0;i<B.length;i++){b=B[i];if(ROPE&&b.kind==='tail')continue;  
      var P=b.par>=0?B[b.par]:null,Mp=P?P.M:ID,pp=P?P.phi:0;
      if(b.phiPrev==null){b.phi=pp+b.a;b.phiPrev=b.phi}
      var th=b.phi,Om=th-b.phiPrev,Op=P?P.phi-P.phiPrev:0,om=Om-Op,c=Math.cos(th),s=Math.sin(th),dx=b.ux*c-b.uy*s,dy=b.ux*s+b.uy*c;
      var tA=.35*Math.abs(W)*b.tb,fx=W+tA*(Math.sin(t*b.f1+b.p1)*.7+Math.sin(t*b.f2+b.p2)*.3),fy=tA*.6*Math.sin(t*b.f1*1.3+b.p2);  
      var ax=(fx*b.gw+sT*b.gt)*b.L*amp+b.ax,ay=fy*b.gw*b.L*amp+b.ay,tq=(dx*ay-dy*ax)/b.L*hh;
      var thN=th+Om*(1-b.da)-om*b.dr-b.kk*(th-pp)+tq;
      if(b.par<0){var g=swingAt(t);if(g!=null)thN=g}  
      if(grab&&grab.b===i){var hd=ap(Mp,b.p[0],b.p[1]),tg=Math.atan2(grab.ty-hd[1],grab.tx-hd[0])-Math.atan2(b.uy,b.ux),dd=Math.atan2(Math.sin(tg-thN),Math.cos(tg-thN));thN+=dd*FOLLOW}
       
      var a=Math.atan2(Math.sin(thN-pp),Math.cos(thN-pp)),ac=cl(a,-b.lim,b.lim);
      b.phiPrev=th;if(ac!==a){thN=pp+ac;b.phiPrev=thN-Op}
      b.a=ac;b.phi=pp+ac;b.M=mul(Mp,rotAt(b.p[0],b.p[1],ac))}
    if(ROPE)ropes.forEach(function(r){ropeStep(r,h,W,sT,t)})}

  function bM(be){var sc=be.s,sy=sc*(1+.9*be.str),sx=sc*(1-.2*be.str);
    if(be.art)return mul(B[be.b].M,[sc,0,0,sc,be.cx*(1-sc),be.cy*(1-sc)+be.br*(sy-sc)]);
    return mul(B[be.b].M,[sx,0,0,sy,be.cx-sx*be.cx,be.cy-sy*be.cy+be.br*(sy-sc)])}
  function berryPos(i){if(!B[0].M)fk();var be=berries[i],c=ap(mul(S,bM(be)),be.cx,be.cy),tg=tugs[i],b=B[be.b];
    var p={x:c[0]+dxHost,y:c[1]+dyHost,r:be.br*PK*be.s,vx:tg?tg.vx||0:0,vy:tg?tg.vy||0:0};
    if(be.art){p.angle=b.phi;p.spin=b.phiPrev==null?0:(b.phi-b.phiPrev)/H}
    return p}
  function tug(i,k){var be=berries[i];if(!tugs[i])tugs[i]={k:0};tugs[i].k=k;be.str=k}
  function snap(i,dt){var p=berryPos(i),be=berries[i],tg=tugs[i];
    if(be.art&&tg?.x!=null&&dt>0){p.vx+=(p.x-tg.x)/dt;p.vy+=(p.y-tg.y)/dt}
    delete tugs[i];be.on=false;be.str=0;be.gr=null;fk();push(be.b,ap(B[be.b].M,be.cx,be.cy),[0,-SNAPJ],1,.5,true);return p}
  function grow(i,ms){var be=berries[i];be.on=true;be.str=0;be.gr={t0:performance.now(),ms:ms||1800};be.s=.12;be.g=1}
  function setOn(i,v){var be=berries[i];be.on=!!v;be.gr=null;be.s=1;be.g=0;be.str=0;delete tugs[i]}

  function setM(c,M,off){var m=off?mul(DS,[1,0,0,1,off[0],off[1]]):DS;m=mul(m,M);c.setTransform(m[0],m[1],m[2],m[3],m[4],m[5])}
  function dm(M){return new DOMMatrix([M[0],M[1],M[2],M[3],M[4],M[5]])}
  function union(items){var U=new Path2D();items.forEach(function(it){U.addPath(it.p,dm(B[it.b].M))});return U}
  function tubePath(c,P,w0,w1,notch){var n=P.length,L=[],R=[],i;for(i=0;i<n;i++){var a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=(w0+(w1-w0)*i/(n-1))/2;L.push([P[i][0]+nx*w,P[i][1]+ny*w]);R.push([P[i][0]-nx*w,P[i][1]-ny*w])}
    function run(Q,first){if(first)c.moveTo(Q[0][0],Q[0][1]);else c.lineTo(Q[0][0],Q[0][1]);for(var k=1;k<Q.length-1;k++)c.quadraticCurveTo(Q[k][0],Q[k][1],(Q[k][0]+Q[k+1][0])/2,(Q[k][1]+Q[k+1][1])/2);c.lineTo(Q[Q.length-1][0],Q[Q.length-1][1])}
    run(L,true);if(notch){var e=P[n-1],f=P[n-2],tx2=e[0]-f[0],ty2=e[1]-f[1],tl=Math.hypot(tx2,ty2)||1;c.lineTo(e[0]-tx2/tl*notch,e[1]-ty2/tl*notch)}run(R.reverse(),false);c.closePath()}
  var IS=1/SC;
  function render(){
    ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.clearRect(0,0,cv.width,cv.height);
    var memo=new Map();drawShadow();
    ops.forEach(function(op){
      if(op.t==='sprite'){op.items.forEach(function(it){setM(ctx,B[it.b].M);blit(it,it.box)})}
      else if(op.t==='fill'){if(op.clip&&opt.noClip)return;ctx.fillStyle=op.fill;if(op.clip){if(!memo.has(op.clip))memo.set(op.clip,union(op.clip));ctx.save();ctx.setTransform(DS[0],DS[1],DS[2],DS[3],DS[4],DS[5]);ctx.clip(memo.get(op.clip))}
        if(op.blend)ctx.globalCompositeOperation=op.blend;
        op.items.forEach(function(it){setM(ctx,B[it.b].M,op.off);ctx.fill(it.p)});
        ctx.globalCompositeOperation='source-over';if(op.clip)ctx.restore()}
      else if(op.t==='tube'){ctx.setTransform(DS[0],DS[1],DS[2],DS[3],DS[4],DS[5]);var o=op.off||[0,0];
        op.items.forEach(function(it,index){
          var P;
          if(op.pair){
            if(!memo.has(it)){
              P=it.pts.map(function(q){return ap(B[q[2]].M,q[0],q[1])});
              op.pair.pose(P,index);
              memo.set(it,P);
            }
            P=memo.get(it);
            if(op.off)P=P.map(function(p){return [p[0]+o[0],p[1]+o[1]]});
          }else P=it.pts.map(function(q){var w=ap(B[q[2]].M,q[0],q[1]);return[w[0]+o[0],w[1]+o[1]]});
          if(op.grain&&it.gb!=null){var pt=pat(op.fill);pt.setTransform(dm(mul([1,0,0,1,o[0],o[1]],mul(B[it.gb].M,[IS,0,0,IS,0,0]))));ctx.fillStyle=pt}else ctx.fillStyle=op.fill;
          ctx.beginPath();tubePath(ctx,P,it.w0,it.w1,it.notch);ctx.fill()})}
      else if(op.t==='img'){op.items.forEach(function(it){if(!it.img.complete||!it.img.naturalWidth)return;setM(ctx,B[it.b].M);ctx.drawImage(it.img,it.box[0],it.box[1],it.box[2],it.box[3])})}
      else if(op.t==='art'){op.items.forEach(function(it){setM(ctx,B[it.b].M);ctx.drawImage(it.img,...it.box)})}
      else if(op.t==='berries'){(op.items||berries).forEach(function(item){var be=op.items?berries[item]:item;if(!be.on)return;setM(ctx,bM(be));var bx=be.box;
        if(be.art){ctx.drawImage(be.art,...bx);return}
        if(be.g<1){ctx.globalAlpha=1;blit(be.n,bx)}
        if(be.g>0){ctx.globalAlpha=be.g;blit(be.gn,bx)}ctx.globalAlpha=1})}
    });
    if(opt.pair){ctx.setTransform(...DS);opt.pair.draw(ctx)}
    ctx.setTransform(1,0,0,1,0,0);
  }

  var SHG=+(new URLSearchParams('').get('shg')||0);
  function bakeShadow(){if(!shx)return;var src=cv,prev=cv;shL.forEach(function(x){prev=src;x.globalCompositeOperation='copy';x.drawImage(src,0,0,x.canvas.width,x.canvas.height);src=x.canvas});
    shx.globalCompositeOperation='source-over';for(var g=0;g<SHG;g++)shx.drawImage(prev,0,0,shc.width,shc.height);
    shx.globalCompositeOperation='source-in';shx.fillStyle=sh.color;shx.fillRect(0,0,shc.width,shc.height);shx.globalCompositeOperation='source-over';shOK=true}
   
  function shadowUnder(){if(!shOK)return;ctx.setTransform(dpr,0,0,dpr,(sh.dx-X0)*dpr,(sh.dy-Y0)*dpr);ctx.globalCompositeOperation='destination-over';ctx.globalAlpha=sh.alpha;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(shc,X0,Y0,CW,CH);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.setTransform(1,0,0,1,0,0)}
  function drawShadow(){if(!shOK||SHLIVE)return;var a=B[0].a,M=mul([dpr,0,0,dpr,(sh.dx-X0)*dpr,(sh.dy-Y0)*dpr],rotAt(O[0],O[1],a));ctx.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]);ctx.globalAlpha=sh.alpha;ctx.drawImage(shc,X0,Y0,CW,CH);ctx.globalAlpha=1}

  function toRest(x,y){return[O[0]+(x-dxHost-O[0])/PK,O[1]+(y-dyHost-O[1])/PK]}
  function hit(x,y){var px=Math.round((x-dxHost-X0)*dpr),py=Math.round((y-dyHost-Y0)*dpr),r=Math.round((opt.hitRadius??4)*dpr),x0=Math.max(0,px-r),y0=Math.max(0,py-r),w=Math.min(cv.width,px+r+1)-x0,h=Math.min(cv.height,py+r+1)-y0;
    if(opt.exactHit){
      if(w<=0||h<=0)return false;
      var pixels=ctx.getImageData(x0,y0,w,h).data;
      for(var j=0;j<h;j++)for(var u=0;u<w;u++)
        if(pixels[(j*w+u)*4+3]>75&&(x0+u-px)**2+(y0+j-py)**2<=r*r)return true;
      return false
    }
    if(w<=0||h<=0)return false;var d=ctx.getImageData(x0,y0,w,h).data;for(var i=3;i<d.length;i+=8)if(d[i]>60)return true;return false}
  function canTouch(x,y){return !dead&&!(opt.block&&opt.block(x,y))&&hit(x,y)}
  function touch(x,y){if(!canTouch(x,y))return false;tapAt(toRest(x,y));if(api.onTouch)api.onTouch(x,y);return true}
  function moveAnchor(anchor){
    var dx=anchor[0]-O[0],dy=anchor[1]-O[1];
    if(dx===dxHost&&dy===dyHost)return;
    Object.values(tugs).forEach(function(tg){if(tg.x!=null){tg.x+=dx-dxHost;tg.y+=dy-dyHost}});
    dxHost=dx;dyHost=dy;
    cv.style.left=(X0+dx)+'px';cv.style.top=(Y0+dy)+'px';
  }
  function fit(scale,box,anchor){
    if(PK!==scale||[X0,Y0,CW,CH].some(function(v,i){return v!==box[i]})){
      PK=scale;[X0,Y0,CW,CH]=box;
      S=[PK,0,0,PK,O[0]*(1-PK),O[1]*(1-PK)];
      DS=mul([dpr,0,0,dpr,-X0*dpr,-Y0*dpr],S);
      cv.width=Math.round(CW*dpr);cv.height=Math.round(CH*dpr);
      cv.style.width=CW+'px';cv.style.height=CH+'px';
      cv.style.left=(X0+dxHost)+'px';cv.style.top=(Y0+dyHost)+'px';
      if(sh)mkSh(SHD);
    }
    moveAnchor(anchor);
    render();
    if(sh){bakeShadow();shadowUnder()}
  }
  function nearest(P){var best=-1,bd=1e9,bt=0;B.forEach(function(b,i){if(HAND.indexOf(b.kind)<0)return;var s=segD(P,ap(b.M,b.p[0],b.p[1]),ap(b.M,b.e[0],b.e[1]));if(s.d<bd){bd=s.d;best=i;bt=s.t}});return{i:best,d:bd,t:bt}}

  var TAP=['stem0','stem1','leaf','pine','tail','bell'],TG={tail:+(QS.get('tg')||.3),bell:+(QS.get('bg')||1.6)} ,JT=+(new URLSearchParams('').get('jt')||220) ,JA=+(new URLSearchParams('').get('ja')||.6);  
  function tapAt(P){fk();var sx=P[0]>=O[0]?1:-1,amp=reduced?.4:1,best=null;B.forEach(function(b,i){if(TAP.indexOf(b.kind)<0)return;var s=segD(P,ap(b.M,b.p[0],b.p[1]),ap(b.M,b.e[0],b.e[1]));if(!best||s.d<best.d)best={i:i,q:s.q,d:s.d}});
    if(!best&&opt.artwork)best={i:0,q:P,d:0};
    if(!best)return;var f=amp*cl(1.2-best.d/60,.35,1)*(TG[B[best.i].kind]||1);if(ROPE&&B[best.i].kind==='tail')ropeKick(best.i,[sx*JT*f,-JT*.25*f]);else push(best.i,best.q,[sx*JT*f,-JT*.25*f],1,0,true);
     
    if(ROPE)ropeJostle([SWDIR*sx*JT*TJ*amp,-JT*.08*amp]);
     
    SW.push({t0:tNow!=null?tNow:performance.now()/1000,dir:SWDIR*sx,A:TU.swa*amp*cl(1.2-best.d/80,.6,1)*Math.PI/180});if(SW.length>3)SW.shift();
    KQ.push({t:(tNow!=null?tNow:performance.now()/1000)+BELLD,w:SWDIR*sx*BELLK*amp})}  
   
  function swingAt(t){if(!SW.length)return null;var g=0;for(var k=SW.length-1;k>=0;k--){var s=SW[k],u=t-s.t0;if(u<0)continue;if(u>TU.swd*6){SW.splice(k,1);continue}g+=s.dir*s.A*Math.exp(-u/TU.swd)*Math.sin(6.2832*u/TU.swt)}return SW.length?g:null}
  function startGrab(x,y){fk();var P=toRest(x,y),n=nearest(P);if(n.i<0)return false;var b=B[n.i],l=[b.p[0]+(b.e[0]-b.p[0])*n.t,b.p[1]+(b.e[1]-b.p[1])*n.t],gp=ap(b.M,l[0],l[1]);
    grab={b:n.i,l:l,gx0:gp[0],gy0:gp[1],tx:gp[0],ty:gp[1],px:gp[0],py:gp[1],P:P,x0:x,y0:y,slip:70};return true}
  function moveGrab(x,y){if(!grab)return;var P=toRest(x,y);grab.tx=grab.gx0+P[0]-grab.P[0];grab.ty=grab.gy0+P[1]-grab.P[1]}
  function wxy(e){var r=root.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
  var pid=null;
  function down(e){if(pid!=null)return;var w=wxy(e);touch(w[0],w[1])}  
  function move(e){if(e.pointerId!==pid)return;var w=wxy(e);moveGrab(w[0],w[1]);e.preventDefault()}
  function up(e){if(e.pointerId!==pid)return;pid=null;grab=null}
  if(!opt.manual)root.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  var sim=null;

  var acc=0,wS=null,tS=null,WHOLD=.2,WTAU=5,TTAU=4,TDEAD=4,WCALM=+(QS.get('wcalm')||25),WK=+(QS.get('wk')||.6);  
   
  function frame(dt,env,now){if(dead)return;env=env||{};var W0=env.W||0,tl=env.tilt||0,t=env.t||now/1000;tNow=t;
    if(wS==null){wS=W0;tS=tl}wS+=(W0-wS)*(1-Math.exp(-dt/WTAU));tS+=(tl-tS)*(1-Math.exp(-dt/TTAU));
    var W=W0-(1-WHOLD)*wS,td=tl-tS;
     
    W=(W>0?1:-1)*Math.max(0,Math.abs(W)-WCALM)*WK;td=Math.abs(td)<TDEAD?0:td-(td>0?TDEAD:-TDEAD);var sT=Math.sin(td*Math.PI/180);
    if(sim){var u=cl((now-sim.t0)/sim.dur,0,1),e=u*u*(3-2*u);moveGrab(sim.x0+(sim.x1-sim.x0)*e,sim.y0+(sim.y1-sim.y0)*e);if(u>=1&&now-sim.t0>sim.dur+sim.hold){grab=null;sim=null}}
    if(opt.noPhys!==true){fk();acc=Math.min(acc+dt,H*5);for(var s=0;acc>=H;s++){physics(H,W,sT,t+H*s);acc-=H}}fk();if(opt.noDraw===true)return;
    if(opt.pair)opt.pair.step(dt);
    poseLeaves();
    berries.forEach(function(be){if(be.gr){var g=(now-be.gr.t0)/be.gr.ms;be.s=.12+.88*backOut(Math.min(1,g));be.g=1-cl((g-.2)/1.4,0,1);if(g>=1.6){be.gr=null;be.s=1;be.g=0}}});
    for(var k in tugs){var p=berryPos(+k),tg=tugs[k];if(tg.x!=null&&dt>0){tg.vx=(p.x-tg.x)/dt;tg.vy=(p.y-tg.y)/dt}tg.x=p.x;tg.y=p.y}
    var t0=performance.now();render();if(SHLIVE){bakeShadow();shadowUnder()}api.ms=api.ms*.9+(performance.now()-t0)*.1;
    if(opt.stat){var mx={};B.forEach(function(b){var d=Math.abs(b.a)*57.3;if(!mx[b.kind]||d>mx[b.kind])mx[b.kind]=d});
      if(!api._st){api._st=document.createElement('div');api._st.style.cssText='position:absolute;left:4px;top:'+(Y0+CH-14)+'px;z-index:99;font:10px monospace;background:#fffc;color:#000;padding:1px 3px';root.appendChild(api._st)}
      api._st.textContent=Object.keys(mx).map(function(k){return k+' '+mx[k].toFixed(1)}).join(' · ')+'° · W'+Math.round(W)}}
  var api={el:cv,count:berries.length,frame:frame,berryPos:berryPos,tug:tug,snap:snap,grow:grow,setOn:setOn,onTouch:null,ms:0,
     
    sh:sh,shd:function(){return SHD},setShd:function(d){if(sh){mkSh(+d);if(!SHLIVE){fk();render();bakeShadow()}}},
     
    simTap:function(x,y){fk();render();if(!hit(x,y))return false;tapAt(toRest(x,y));if(api.onTouch)api.onTouch(x,y);return true},
    simDrag:function(x0,y0,x1,y1,dur,hold){if(!startGrab(x0,y0))return false;sim={x0:x0,y0:y0,x1:x1,y1:y1,t0:performance.now(),dur:dur||400,hold:hold==null?120:hold};if(api.onTouch)api.onTouch(x0,y0);return true},
    hit:hit,canTouch:canTouch,touch:touch,moveAnchor:moveAnchor,
    tune:TU,set:function(k,v){TU[k]=+v;if(k==='tg')TG.tail=+v;applyTail()},  
    tap:function(x,y){tapAt(toRest(x,y))},  
    kick:function(i,vx,vy){var b=B[i];if(b&&b.phiPrev!=null){var d=dir(b);b.phiPrev-=(d[0]*vy-d[1]*vx)*H/b.L}},  
    get state(){return B.map(function(b){return{k:b.kind,a:+b.a.toFixed(3)}})},
    destroy:function(){dead=true;root.removeEventListener('pointerdown',down,true);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);cv.remove();if(shc)shc.remove()}};
  if(opt.artwork)ops.forEach(function(op){if(op.t==='art')op.items.forEach(function(it){grainify(it.img)})});
  fk();poseLeaves();render();bakeShadow();
  if(opt.artwork||opt.adjustable)api.fit=fit;
   
  ops.forEach(function(op){if(op.t==='img')op.items.forEach(function(it){if(!it.img.complete)it.img.addEventListener('load',function(){var a0=B.map(function(b){return b.a});B.forEach(function(b){b.a=0});shOK=false;fk();poseLeaves();render();bakeShadow();B.forEach(function(b,i){b.a=a0[i]});fk()},{once:true})})});
  return api}
window.Mistletoe.runtime.localPoint=function(B,O,fixed=false,resolve){
  return function(id,[x,y]){
    if(resolve)id=resolve(id,[x,y]);
    const [u,v]=ap(B[id].M,O[0]+x,O[1]+y),m=B[0].M;
    if(fixed)return [u-O[0],v-O[1]];
    return [m[0]*(u-O[0])+m[1]*(v-O[1]),m[2]*(u-O[0])+m[3]*(v-O[1])]
  }
};
// Ground has the same origin and scale as the ornament, without its swing.
window.Mistletoe.runtime.paintLayer=function(g,paint,origin,matrix,state){
  g.save();
  try{
    if(matrix)g.transform(...matrix);
    g.translate(...origin);
    paint(g,{...state,part:(name,draw)=>draw(g)})
  }finally{g.restore()}
};
window.Mistletoe.runtime.mountRig=mountRig;
window.Mistletoe.runtime.rigLimit=function(kind){return KIND[kind].lim};
})();

(function(){
'use strict';
function noop(){}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sm(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
var W5=[.1,.2,.4,.2,.1];

function mountMistletoe(opt){
  var root=opt.root, top=opt.top, composer=opt.composer;
  var P=Object.assign({vt:850,g:1900,rest:.16,mu:.09,stick:22,max:30,regrow:8,snow:90,acc:opt.directTouch?.1:1,depth:16,wind:1,tiltWake:9,tiltRoll:22},opt.params||{});
  var rand=rng(opt.seed||Date.now());
  var onInvite=opt.onInvite||noop, onChange=opt.onChange||noop, KEY=opt.storeKey||null;
  var storage=opt.storage||{
    get length(){return localStorage.length},
    key:function(i){return localStorage.key(i)},
    getItem:function(key){return localStorage.getItem(key)},
    setItem:function(key,value){localStorage.setItem(key,value)}
  };
  var SINK=.38, COL=2, SHELF=!!opt.shelfPile;
   
  var SILL=!!(P.sill&&!P.bank),PHE=(P.sillEnd||62)*Math.PI/180,J0=0,J1=0,SW=[1,2,3,4,3,2,1];
   
  var FLAT=SILL&&P.edge==='flat',BEV=P.bevel==null?.55:P.bevel;
  function flatEnd(T){var R=G.R,b=Math.min(R*.9,.35*T+.4),xs=R-Math.sqrt(Math.max(0,R*R-(R-b)*(R-b)));return{b:b,xs:xs,bw:(T+b)*BEV}}
  function flatTop(x){var R=G.R,side=x<G.W/2,u=side?x:G.W-x,e=flatEnd(hs(side?R:G.W-R));if(u<=e.xs)return base(x);
    if(u<e.xs+e.bw){var xe=side?e.xs+e.bw:G.W-e.xs-e.bw,y1=-hs(xe);return e.b+(y1-e.b)*(u-e.xs)/e.bw}return -hs(x)}
   
  var MJ=globalThis.Matter, PHYS=!!(MJ&&P.phys!=='old'), eng=null, terr=[], terrH=null, terrAt=0, macc=0, STEP=1000/60;
  var FALL_AIR=P.fallAir||P.g/(60*P.vt), ROLL_AIR=P.rollAir||.028;
  if(PHYS){eng=MJ.Engine.create({enableSleeping:true});eng.gravity.x=0;eng.gravity.y=P.g/1000;
    MJ.Events.on(eng,'collisionStart',function(e){e.pairs.forEach(function(pr){hitPair(pr.bodyA,pr.bodyB);hitPair(pr.bodyB,pr.bodyA)})})}
   
  var RIG=opt.rig||null,lastTouch=null,ART=opt.fruitArtwork;
  var artById=ART&&new Map(ART.sprites.map(function(sprite){return[sprite.id,sprite]}));
  function artworkKey(key){return key&&ART?key+'.package.'+ART.id:key}
  KEY=artworkKey(KEY);
  var orn;if(RIG){orn=RIG.el}else{orn=document.createElement('div');orn.className='mt-orn';orn.setAttribute('role','button');orn.setAttribute('aria-label','碰一碰槲寄生');orn.tabIndex=0;orn.innerHTML=opt.svg;top.appendChild(orn)}
   
  var slots=RIG?[]:[].slice.call(orn.querySelectorAll('[data-berry]')).map(function(s){var g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','mt-slot');while(s.firstChild)g.appendChild(s.firstChild);s.appendChild(g);return g});
  var N=RIG?RIG.count:slots.length, on=[];for(var oi=0;oi<N;oi++)on.push(true);
  var cv=document.createElement('canvas');cv.className='mt-sky';cv.setAttribute('aria-hidden','true');root.appendChild(cv);var cx=cv.getContext('2d');
  var AW=0,AH=0,dpr=1,G={L:0,T:0,W:0,R:25},H=[],NC=0;
  var settled=[],moving=[],flakes=[],bits=[];
  var berryOrder=new Map();
  var reserved=new Set(),seen=new Set(),pending=null,growing=false,lastGrow=0,burying=false,dead=false,count=0,dirty=false,lastSave=0;
  var queuedDrops=[],paused=false,raf=0;
  var changedBerries=new Set(), newDrops=new Set(), buriedBerries=new Set(), changedSlots=new Set();
  var snowDirty=false, savedSnow='';
  var th=0,om=0,oy=0,ov=0,pull=0,nextBreeze=performance.now()+9000;
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   
  var wDir=Math.random()<.5?1:-1,W=0,wB=10*wDir,wT=12*wDir,nextShift=performance.now()+6000,gst=null,nextGust=performance.now()+4000,genv=0,lean=0;
   
  var tRaw=0,gotOri=false,tilt=0,fake=null,oriOn=false,TA=0,tSign=0;

  function geo(){var a=root.getBoundingClientRect(),c=opt.composerRect?opt.composerRect():composer.getBoundingClientRect();
    AW=a.width;AH=a.height;dpr=Math.min(2,window.devicePixelRatio||1);
    var cw=Math.round(AW*dpr),ch=Math.round(AH*dpr);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;cv.style.width=AW+'px';cv.style.height=AH+'px'}
    var oldW=G.W,oldL=G.L,oldT=G.T,oldR=G.R;
    G.L=opt.composerRect?c.left:c.left-a.left;G.T=opt.composerRect?c.top:c.top-a.top;G.W=c.width;G.R=c.radius??(P.cornerR||c.height/2);
    G.Hh=c.height;
    if(opt.composerRect&&oldW){
      var dx=oldL-G.L,dy=oldT-G.T;
      if(dx||dy)moving.forEach(function(b){
        if(b.ph==='tug')return;
        b.x+=dx;b.y+=dy;b.y0+=dy;
        if(b.body)MJ.Body.setPosition(b.body,{x:b.x,y:b.y});
        if(b.tr)b.tr.forEach(function(p){p[0]+=dx;p[1]+=dy});
      });
      if(oldW===G.W&&oldR===G.R)return;
    }
    if(P.bank){G.L=0;G.W=AW;G.R=0}  
    var nc=Math.max(2,Math.floor(G.W/COL)+1);if(nc!==NC){H=resample(H,nc);NC=nc}
    if(SILL){J0=FLAT?Math.max(1,Math.floor(flatEnd(P.depth).xs/COL)):Math.ceil(G.R*(1-Math.sin(PHE))/COL);J1=NC-1-J0;if(!LB.length||Math.abs(oldW-G.W)>.5)mkLumps()}else{J0=0;J1=NC-1}
    if(oldW&&Math.abs(oldW-G.W)>.5){var k=G.W/oldW;settled.forEach(function(b){b.x*=k;if(b.body)MJ.Body.setPosition(b.body,{x:b.x,y:b.y})});if(!SHELF||!PHYS)relayout()}
    if(PHYS&&G.W>0)buildTerr()}
  function resample(old,n){var out=new Array(n).fill(0);if(!old.length)return out;for(var i=0;i<n;i++){var f=i*(old.length-1)/Math.max(1,n-1),j=Math.floor(f),t=f-j;out[i]=(old[j]||0)*(1-t)+(old[Math.min(old.length-1,j+1)]||0)*t}return out}

  function bankK(i){i=Math.max(0,Math.min(26,i));return 6*Math.sin(i*.9+1)+4*Math.sin(i*2.3)+(i%5===2?4:0)}
  function bankY(x){var u=Math.max(0,Math.min(26,x/Math.max(1,G.W)*26)),i=Math.floor(u),t=u-i,p0=bankK(i-1),p1=bankK(i),p2=bankK(i+1),p3=bankK(i+2);
    return P.bank+.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)}
  function base(x){if(P.bank)return -bankY(x);var R=G.R,d;if(x<R){d=R-x;return R-Math.sqrt(Math.max(0,R*R-d*d))}if(x>G.W-R){d=x-(G.W-R);return R-Math.sqrt(Math.max(0,R*R-d*d))}return 0}
   
  var LB=[];function mkLumps(){LB=[];var n=Math.max(3,Math.round(G.W/34));for(var i=0;i<n;i++)LB.push([G.W*(i+.5+(rand()-.5)*.7)/n,(rand()<.3?-.16:.12)+rand()*.26,6+rand()*12])}
  function lump(x){if(P.lumps===0||FLAT)return 1;var k=.9;for(var i=0;i<LB.length;i++){var b=LB[i],d=(x-b[0])/b[2];k+=b[1]*Math.exp(-d*d)}return Math.max(.45,k+.06*Math.sin(x*.33+1.7)+.04*Math.sin(x*.71+.4))}  
  function hs(x){if(FLAT){var lo=J0*COL,hi=J1*COL,s=0;for(var k=-6;k<=6;k++)s+=(7-Math.abs(k))*hr(Math.max(lo,Math.min(hi,x+k*COL)));return s/49}  
    if(SILL){var lo=J0*COL,hi=J1*COL,s=0;for(var k=-3;k<=3;k++)s+=SW[k+3]*hr(Math.max(lo,Math.min(hi,x+k*COL)));return s/16*lump(x)}return hr(x)}  
  function hr(x){var f=x/COL;if(f<=0)return H[0]||0;if(f>=NC-1)return H[NC-1]||0;var i=Math.floor(f),t=f-i;return H[i]*(1-t)+H[i+1]*t}
  function sS(x){return FLAT?flatTop(x):base(x)-hs(x)}
   
  function maxH(x){if(P.bank){var ub=Math.max(0,Math.min(1,x/G.W));return P.depth*(.8+.2*Math.sin(Math.PI*ub))*(1+.16*lean*(2*ub-1))}  
    if(FLAT){var jf=x/COL;if(jf<J0-.01||jf>J1+.01)return 0;var uf=Math.max(0,Math.min(1,x/G.W));return P.depth*(.95+.05*Math.sin(Math.PI*uf))*(1+.1*lean*(2*uf-1))}  
    if(SILL){var jx=x/COL;if(jx<J0-.01||jx>J1+.01)return 0;var ts=Math.min(x-J0*COL,J1*COL-x)/(G.R*1.4);ts=Math.max(0,Math.min(1,ts));var us=Math.max(0,Math.min(1,x/G.W));return P.depth*(.62+.38*Math.pow(ts,.6))*(.86+.14*Math.sin(Math.PI*us))*(1+.16*lean*(2*us-1))}  
    var t=G.R?Math.min(x,G.W-x)/(G.R*1.7):1;t=Math.max(0,Math.min(1,t));var u=Math.max(0,Math.min(1,x/G.W));return P.depth*Math.pow(t,.8)*(.72+.28*Math.sin(Math.PI*u))*(1+.16*lean*(2*u-1))}
  function XL(r){return(P.bank?10:G.R*.6)+r}function XR(r){return G.W-(P.bank?10:G.R*.6)-r}
   
  function F(x,r){var y=sS(x)-(1-SINK)*r;for(var i=0;i<settled.length;i++){var b=settled[i];if(SHELF&&(b.bury!=null||b.shelfLayer===0))continue;var d=r+b.r-.5,dx=x-b.x;if(dx>-d&&dx<d){var c=b.y-Math.sqrt(d*d-dx*dx);if(c<y)y=c}}return y}
  function slope(x,r){return(F(x+1,r)-F(x-1,r))/2}
  function onSnow(x,y,r){return y>=sS(x)-(1-SINK)*r-.2}
  function held(x,y,r){if(onSnow(x,y,r))return true;var n=0;for(var i=0;i<settled.length;i++){var b=settled[i];if(SHELF&&(b.bury!=null||b.shelfLayer===0))continue;var d=r+b.r-.5,dd=Math.hypot(x-b.x,y-b.y);if(Math.abs(dd-d)<1.2&&b.y>y-1)n++;if(n>=2)return true}return false}
  function settleStatic(x,r){var L=XL(r),R=XR(r);x=Math.max(L,Math.min(R,x));var h=.5,thr0=Math.max(1e-4,Math.tan(P.stick*Math.PI/180)*h);
    for(var i=0;i<900;i++){var y=F(x,r),yl=x-h>=L?F(x-h,r):-1e9,yr=x+h<=R?F(x+h,r):-1e9,gl=yl-y,gr=yr-y,thr=held(x,y,r)?thr0:1e-4;if(gl<=thr&&gr<=thr)break;if(Math.abs(gl-gr)<1e-4)x+=rand()<.5?-h:h;else x+=gl>gr?-h:h}
    return{x:x,y:F(x,r)}}
   
  function shelfSpot(b, placed, preferred){
    var r=b.r,L=XL(r),R=XR(r),x0=Math.max(L,Math.min(R,preferred)),best=null,cost=Infinity;
    if(L>R)return null;
    var floor=placed.filter(function(c){return c.shelfLayer===1});
    function trySpot(x,y,layer,score){
      if(x<L||x>R||score>=cost)return;
      if(placed.some(function(c){
        var d=r+c.r-.05;
        return (layer===1&&c.shelfLayer===1)?Math.abs(x-c.x)<d+.4:Math.hypot(x-c.x,y-c.y)<d;
      }))return;
      best={x:x,y:y,layer:layer};cost=score;
    }
    for(var offset=0;offset<=Math.min(cost,R-L+1);offset++){
      var left=Math.max(L,x0-offset),right=Math.min(R,x0+offset);
      trySpot(left,terrY(left)-r,1,x0-left);
      if(left!==right)trySpot(right,terrY(right)-r,1,right-x0);
    }
    floor.sort(function(a,b){return a.x-b.x});
    for(var i=1;i<floor.length;i++){
      var a=floor[i-1],z=floor[i],dx=z.x-a.x,dy=z.y-a.y,d=Math.hypot(dx,dy);
      var ra=r+a.r+.15,rz=r+z.r+.15;
      if(d>=ra+rz||d<=Math.abs(ra-rz))continue;
      var along=(ra*ra-rz*rz+d*d)/(2*d),up=Math.sqrt(ra*ra-along*along);
      var x=a.x+(along*dx+up*dy)/d,y=a.y+(along*dy-up*dx)/d;
      if(x<=a.x||x>=z.x||y>Math.min(a.y,z.y)-r*.6||y>=terrY(x)-r)continue;
      var stay=b.shelfLayer===2&&Math.abs(x-b.x)<1;
      trySpot(x,y,2,Math.abs(x-x0)+(stay?0:36));
    }
    return best;
  }
  function placeOnShelf(b,placed,preferred,animate){
    var p=shelfSpot(b,placed,preferred);
    if(!p){b.shelfLayer=0;if(PHYS)dropBody(b);return}
    var x=b.x,y=b.y;
    if(PHYS){
      if(!b.body)mkBody(b,p.x,p.y,0,0);
      if(!b.body.isStatic)MJ.Body.setStatic(b.body,true);
      MJ.Body.setPosition(b.body,p);
    }
    if(animate&&!reduced){b.ox+=x-p.x;b.oy+=y-p.y;b.rot+=(p.x-x)/b.r}
    b.x=p.x;b.y=p.y;b.shelfLayer=p.layer;
    placed.push(b);
  }
  function repackShelf(animate,shift,x){
    var placed=[];
    settled.forEach(function(b){
      if(b.bury!=null)return;
      var oldX=b.x,oldY=b.y;
      placeOnShelf(b,placed,b===shift?x:b.x,animate);
      if(shift&&(b.x!==oldX||b.y!==oldY))markBerry(b);
    });
  }
   
  function relayout(){if(SHELF){repackShelf(true);return}
    if(PHYS){settled.forEach(function(b){if(b.body&&!b.body.isStatic)MJ.Sleeping.set(b.body,false)});dirty=true;return}  
    var old=settled;settled=[];old.forEach(function(b){var px=b.x+b.ox,py=b.y+b.oy,t=settleStatic(b.x,b.r);if(t.y>b.y+.3){b.x=t.x;b.y=t.y}b.ox=px-b.x;b.oy=py-b.y;settled.push(b)});dirty=true}

  function terrY(x){return sS(x)+(P.sinkPx==null?2:P.sinkPx)}
   
  function buildTerr(){if(!eng||!NC)return;if(terr.length)MJ.Composite.remove(eng.world,terr);terr=[];var TH=40,n=Math.max(2,Math.ceil(G.W/8));
    for(var i=0;i<n;i++){var x0=i*G.W/n,x1=(i+1)*G.W/n,y0=terrY(x0),y1=terrY(x1),dx=x1-x0,dy=y1-y0,a=Math.atan2(dy,dx),mx=(x0+x1)/2,my=(y0+y1)/2;
      terr.push(MJ.Bodies.rectangle(mx-Math.sin(a)*TH/2,my+Math.cos(a)*TH/2,Math.hypot(dx,dy)+1.5,TH,{isStatic:true,angle:a,friction:P.snowFr||.8,frictionStatic:1,restitution:0,plugin:{snow:1}}))}
    var wl=P.bank?10:G.R*.6;
    terr.push(MJ.Bodies.rectangle(wl-50,-200,100,800,{isStatic:true,friction:.1,restitution:.1}),MJ.Bodies.rectangle(G.W-wl+50,-200,100,800,{isStatic:true,friction:.1,restitution:.1}));
    MJ.Composite.add(eng.world,terr);terrH=H.slice();terrAt=performance.now();
    if(SHELF){repackShelf(true);return}
     
    settled.forEach(function(b){var bd=b.body;if(bd&&!bd.isStatic&&bd.isSleeping&&b.y+b.r-terrY(b.x)>b.r*1.1)MJ.Body.setStatic(bd,true)})}
  function terrCheck(now){if(!eng||now-terrAt<600||!terrH||terrH.length!==NC)return;var mx=0;for(var j=0;j<NC;j++){var d=Math.abs(H[j]-terrH[j]);if(d>mx)mx=d}if(mx>.5)buildTerr()}
  function mkBody(b,x,y,vx,vy){var bd=MJ.Bodies.circle(x,y,b.r,{friction:P.mfr||.6,frictionStatic:.9,restitution:P.mrest==null?.15:P.mrest,frictionAir:FALL_AIR,density:.002,slop:.02});(bd.plugin||(bd.plugin={})).mb=b;  
    MJ.Body.setVelocity(bd,{x:vx/60,y:vy/60});MJ.Composite.add(eng.world,bd);b.body=bd;b.x=x;b.y=y;b.ox=b.oy=0;return bd}
  function dropBody(b){if(b.body){MJ.Composite.remove(eng.world,b.body);b.body=null}}
   
  var HOP_E=P.sbe==null?.6:+P.sbe;
  function hitPair(a,o){var b=a.plugin&&a.plugin.mb;if(!b)return;var v=Math.hypot(a.velocity.x,a.velocity.y)*60;
    if(b.ph==='fall'){if(b.hopV!=null)return;var snow=!!(o.plugin&&o.plugin.snow),firstSnow=snow&&!b.hopStarted,hopUp=0;
      if(snow&&v>60){if(firstSnow&&hs(a.position.x)>.8)splash(a.position.x,a.position.y+b.r*(1-SINK),v);b.hopStarted=true}
      if(snow&&HOP_E>0&&v>110&&(b.hops||0)<3&&b.hopV==null){hopUp=v*HOP_E;if(hopUp>=60){if(b.hopS==null)b.hopS=rand()<.5?-1:1;b.hops=(b.hops||0)+1;b.hopV=hopUp;b.hopDx=b.hopS*(10+rand()*25);b.sq=Math.min(.6,.12+hopUp/(P.sqd||1500));blog(b.hopS<0?'s-':'s+',a.position.x,hopUp);return}}
      b.ph='roll';a.frictionAir=ROLL_AIR;if(b.tr)b.tr.length=0;if(!b.st)b.st={v:Math.round(v),lx:a.position.x,lt:b.t,up:0,roll:0};
      if(v>60){b.sq=Math.min(1,.3+v/(P.sqd||1500));if(snow&&hopUp)b.sq=Math.min(.6,.12+hopUp/(P.sqd||1500))}}
    else if(v>90)b.sq=Math.max(b.sq,Math.min(.5,v/(P.sqd||1500)))}
   
  function airStep(b){if(b.ph!=='fall'||!b.body)return;var bd=b.body;if(!b.ob){var vx=bd.velocity.x*60,ax=W*.25-vx*.6+(P.sway||0)*Math.sin(b.t*4.6+(b.sw||0))*38;MJ.Body.setVelocity(bd,{x:(vx+ax/60)/60,y:bd.velocity.y})}bubStep(b)}
   
  var BUB=[],bubAt=0,BE=P.bubE==null?.42:P.bubE,BLOG=[];function blog(k,x,y,v){if(BLOG.length<24)BLOG.push(k+Math.round(x)+','+Math.round(y)+(v!=null?'@'+Math.round(v):''))}  
  function bubs(now){
    if(opt.bubbleRects){
      if(!moving.some(function(b){return b.ph==='fall'})){BUB=[];bubAt=0;return}
      if(bubAt&&now-bubAt<100)return;
      bubAt=now;
      BUB=opt.bubbleRects().map(function(r){
        var top=Math.max(r.top,r.clipTop),bottom=Math.min(r.top+r.height,r.clipBottom);
        var rad=Math.min(r.radius,(bottom-top)/2),rt=top===r.top?rad:0,rb=bottom===r.top+r.height?rad:0;
        return{x0:r.left-G.L,x1:r.left+r.width-G.L,y:top-G.T,h:bottom-top,R:[rt,rt,rb,rb]};
      }).filter(function(o){return o.h>0&&o.x1-o.x0>8});
      return;
    }
    if(!opt.bubbles||now-bubAt<500)return;bubAt=now;var a=root.getBoundingClientRect();BUB=[].slice.call(opt.bubbles()).map(function(el){var r=el.getBoundingClientRect();return{el:el,x0:r.left-a.left-G.L,x1:r.right-a.left-G.L,y:r.top-a.top-G.T,h:r.height,R:Math.min(22,r.height/2)}}).filter(function(o){return o.x1-o.x0>8})}
   
  function bubStep(b){if(P.bubHit!=='bounce'&&!P.bubRoll)return;var bd=b.body,r=b.r,x=bd.position.x,y=bd.position.y,vx=bd.velocity.x*60,vy=bd.velocity.y*60;
    if(b.ob){var o=b.ob,d=b.obd;vx=d*Math.min(160,Math.max(Math.abs(vx),70)+40/60);var nx=x+vx/60;
      if(nx<o.x0+o.R*.3||nx>o.x1-o.R*.3){b.ob=null;b.nb=0;blog('o',nx,y);MJ.Body.setVelocity(bd,{x:vx/60,y:.5});return}  
      MJ.Body.setPosition(bd,{x:nx,y:o.y-r});MJ.Body.setVelocity(bd,{x:vx/60,y:0});MJ.Body.setAngularVelocity(bd,vx/60/r);return}
     
    if(b.thru&&y-r>b.thru.y+b.thru.h)b.thru=null;
    if(vy<=0||!BUB.length)return;var bot=y+r,nb=bot+vy/60;
    for(var i=0;i<BUB.length;i++){var o=BUB[i];if(b.thru&&b.thru.el===o.el)continue;if(x<o.x0+o.R*.3||x>o.x1-o.R*.3)continue;if(!(bot<=o.y+1&&nb>o.y))continue;
      b.nb=(b.nb||0)+1;var up=vy*BE*Math.pow(.5,b.nb-1),dir=x<(o.x0+o.x1)/2?-1:1;b.sq=Math.min(.6,.2+vy/(P.sqd||1500));
      if(!P.bubRoll){if(b.nb>=2||up<45){blog('t',x,o.y,vy);b.thru=o;b.nb=0;MJ.Body.setVelocity(bd,{x:vx*.2/60,y:Math.max(vy,40)*.5/60})}
        else{blog('b',x,o.y,vy);MJ.Body.setPosition(bd,{x:x,y:o.y-r});MJ.Body.setVelocity(bd,{x:(vx*.3+(rand()-.5)*16)/60,y:-up/60})}return}
      blog(up<45||b.nb>3?'r':'b',x,o.y,vy);if(up<45||b.nb>3){b.ob=o;b.obd=dir;MJ.Body.setPosition(bd,{x:x,y:o.y-r});MJ.Body.setVelocity(bd,{x:dir*Math.max(Math.abs(vx),70)/60,y:0})}
      else{MJ.Body.setPosition(bd,{x:x,y:o.y-r});MJ.Body.setVelocity(bd,{x:(vx*.6+dir*(20+rand()*30))/60,y:-up/60})}
      return}}
  function syncB(b){var bd=b.body;if(!bd||(SHELF&&b.ph==='rest'))return;
    if(b.id&&b.ph==='rest'&&b.bury==null&&
       (Math.abs(b.x-bd.position.x)>.03||Math.abs(b.y-bd.position.y)>.03||Math.abs(b.rot-bd.angle)>.005))markBerry(b);
    b.x=bd.position.x;b.y=bd.position.y;b.rot=bd.angle}
  function restOnShelf(b,animate){
    var placed=settled.filter(function(c){return c.bury==null&&c.shelfLayer});
    settled.push(b);
    if(checkMax(b))repackShelf(animate);
    else placeOnShelf(b,placed,b.x,animate);
    markBerry(b);
  }
  function toRest(b){var k=moving.indexOf(b);if(k>=0)moving.splice(k,1);b.ph='rest';b.lock=tSign;b.tl=0;
    if(SHELF){restOnShelf(b,true);return}
    b.body.frictionAir=ROLL_AIR;settled.push(b);markBerry(b);checkMax(b)}
  function physAfter(b,dt){b.t+=dt;if(b.st){b.st.up=Math.max(b.st.up,Math.round(-b.body.velocity.y*60));b.st.roll=Math.max(b.st.roll,Math.round(Math.abs(b.x-b.st.lx)));b.st.rest=+(b.t-b.st.lt).toFixed(2)}  if(b.ph==='fall'&&P.trail){(b.tr||(b.tr=[])).push([b.x,b.y]);if(b.tr.length>P.trail)b.tr.shift()}
    if(!(b.y<AH+40)){var t=settleStatic(b.x,b.r);MJ.Body.setPosition(b.body,{x:t.x,y:t.y});MJ.Body.setVelocity(b.body,{x:0,y:0})}  
    if(SHELF&&b.ph==='roll'&&(b.rollTime=(b.rollTime||0)+dt)>.24){toRest(b);return}
    if(b.body.isSleeping||b.t>9){if(!b.body.isSleeping)MJ.Sleeping.set(b.body,true);toRest(b)}}

  function deposit(x,amt){var i=Math.round(x/COL);for(var k=-2;k<=2;k++){var j=i+k;if(j<0||j>=NC)continue;var m=maxH(j*COL);if(H[j]<m){H[j]=Math.min(m,H[j]+amt*W5[k+2]);snowDirty=true}}dirty=true}
  function dent(x,amt){var i=Math.round(x/COL);for(var k=-1;k<=1;k++){var j=i+k;if(j<0||j>=NC)continue;var h=Math.max(0,H[j]-amt*(k?.5:1));if(opt.directTouch&&h!==H[j]){snowDirty=true;dirty=true}H[j]=h}}
  function relax(){var a0=J0,a1=Math.min(NC-2,J1-1),nr=a1-a0+1;  
    for(var p=0;p<2;p++){for(var i=0;i<nr;i++){var a=p?a1-i:a0+i,d=H[a]-H[a+1],m,RT=FLAT?.3:.9;if(d>RT){m=(d-RT)/2;H[a]-=m;H[a+1]+=m}else if(d<-RT){m=(-d-RT)/2;H[a]+=m;H[a+1]-=m}}}
    for(var j=0;j<NC;j++){var mx=maxH(j*COL);if(H[j]>mx)H[j]=mx}}

  function windStep(now,dt,t){
    if(now>nextShift){if(rand()<.45)wDir=-wDir;  wT=wDir*(4+rand()*18);nextShift=now+7000+rand()*9000}
    wB+=(wT-wB)*(1-Math.exp(-dt*.35));
    var env=0;
    if(!gst&&now>nextGust)gst={t:0,A:wDir*(35+rand()*40),up:.9,hold:1.2+rand()*1.8,down:1.6+rand()*1.2};
    if(gst){gst.t+=dt;var u=gst.t;if(u<gst.up)env=sm(u/gst.up);else if(u<gst.up+gst.hold)env=1;else if(u<gst.up+gst.hold+gst.down)env=1-sm((u-gst.up-gst.hold)/gst.down);else{gst=null;nextGust=now+9000+rand()*14000}}
    genv=env;
    W=(wB+(gst?gst.A*env*(1+.15*Math.sin(t*2.3)):0)+4*Math.sin(t*.7)+3*Math.sin(t*1.9+1))*P.wind*(reduced?.4:1);
    lean+=(Math.max(-1,Math.min(1,W/55))-lean)*(1-Math.exp(-dt/18))}
  function gust(){gst={t:0,A:wDir*95,up:.9,hold:2.4,down:2.2};nextGust=performance.now()+20000}

  function oriAngle(){return screen.orientation?.angle??window.orientation??0}
  function onOri(e){var a=((e.angle??oriAngle())%360+360)%360,v;if(a===90)v=e.beta;else if(a===270)v=e.beta==null?null:-e.beta;else if(a===180)v=e.gamma==null?null:-e.gamma;else v=e.gamma;if(!Number.isFinite(v))return;tRaw=Math.max(-40,Math.min(40,v));gotOri=true}
  function listenOri(){if(oriOn)return;oriOn=true;window.addEventListener('deviceorientation',onOri)}
  var D=window.DeviceOrientationEvent,needAsk=!!(D&&typeof D.requestPermission==='function');
   
  function enableTilt(){if(oriOn||!D)return Promise.resolve(oriOn);if(!needAsk){listenOri();return Promise.resolve(true)}
    return D.requestPermission().then(function(s){if(s==='granted'){listenOri();return true}return false}).catch(function(){return false})}
  function firstTap(){document.removeEventListener('click',firstTap,true);document.removeEventListener('touchend',firstTap,true);enableTilt()}
  if(D&&!opt.directTouch){if(needAsk){document.addEventListener('click',firstTap,true);document.addEventListener('touchend',firstTap,true)}else listenOri()}
  function fakeTilt(deg,ms){fake={deg:deg,until:performance.now()+(ms||1400)}}
   
  function free(b){if(b.bury!=null)return false;if(sS(b.x)-b.y<.1*b.r)return false;
    for(var i=0;i<settled.length;i++){var c=settled[i];if(c===b)continue;if(c.y<b.y-.5&&Math.hypot(c.x-b.x,c.y-b.y)<b.r+c.r+.6)return false}return true}
   
  function wake(b,sg){if(SHELF){b.lock=sg;b.tx=b.x;repackShelf(true,b,b.x+sg*P.tiltRoll*(.55+.9*rand()));return}
    if(PHYS){var bd=b.body;if(!bd||bd.isStatic)return;b.lock=sg;b.tx=b.x;MJ.Sleeping.set(bd,false);var v=P.tiltRoll*(.55+.9*rand())*bd.frictionAir;MJ.Body.setVelocity(bd,{x:sg*v,y:0});MJ.Body.setAngularVelocity(bd,sg*v/b.r);return}
    var i=settled.indexOf(b);if(i<0)return;settled.splice(i,1);b.ph='roll';b.vx=sg*6;b.vy=0;b.t=0;b.sx=b.x;b.tl=sg;b.bud=P.tiltRoll*(.55+.9*rand());moving.push(b)}
  function canNudge(b){return (b.ph==='rest'||b.body)&&free(b)&&(SHELF?b.shelfLayer:!PHYS||(b.body&&!b.body.isStatic))}
  function nudgeRadius(b){return Math.max(b.r+6,13)}
  // The bridge uses the same circles as nudgeAt, in effect-root coordinates.
  function nudgeCircles(){
    if(dead||reduced||!G.W)return [];
    return settled.filter(canNudge).map(function(b){return [b.id,G.L+b.x+b.ox,G.T+b.y+b.oy,nudgeRadius(b)]});
  }
  function nudgeAt(px,py){if(dead||reduced||!G.W)return false;var lx=px-G.L,ly=py-G.T,best=null,bd=Infinity;
    settled.forEach(function(b){if(!canNudge(b))return;var d=Math.hypot(lx-(b.x+b.ox),ly-(b.y+b.oy));if(d<nudgeRadius(b)&&d<bd){bd=d;best=b}});
    return !!best&&nudge(best,lx-(best.x+best.ox))}
  function nudgeBerry(id,dx){
    if(dead||reduced||!G.W)return false;
    var b=settled.find(function(b){return b.id===id&&canNudge(b)});
    return !!b&&nudge(b,dx);
  }
  function nudge(b,dx){var sg=Math.abs(dx)<b.r*.25?(rand()<.5?-1:1):(dx<0?1:-1),dist=(P.nudgeRoll||24)*(.7+.6*rand());
    if(SHELF){b.tx=b.x;repackShelf(true,b,b.x+sg*dist);return true}
    if(PHYS){var bdy=b.body;if(!bdy||bdy.isStatic)return false;MJ.Sleeping.set(bdy,false);var v=dist*bdy.frictionAir;MJ.Body.setVelocity(bdy,{x:sg*v,y:0});MJ.Body.setAngularVelocity(bdy,sg*v/b.r);dirty=true;return true}
    var i=settled.indexOf(b);if(i<0)return false;settled.splice(i,1);b.ph='roll';b.vx=sg*6;b.vy=0;b.t=0;b.sx=b.x;b.tl=sg;b.bud=dist;moving.push(b);return true}
  function tiltStep(now,dt){
    if(fake&&now>=fake.until)fake=null;
    var tgt=fake?fake.deg:(gotOri?tRaw:0);tilt+=(tgt-tilt)*(1-Math.exp(-dt*5));
    var at=Math.abs(tilt),sg=tilt>0?1:-1,fr=P.mu*P.g;
    TA=at>P.tiltWake?sg*fr*(1.05+(Math.min(at,35)-P.tiltWake)/12):0;tSign=TA?sg:0;
    if(at<P.tiltWake-3)settled.forEach(function(b){b.lock=0});  
    if(TA&&!reduced)settled.slice().forEach(function(b){if(b.lock!==sg&&free(b)&&rand()<dt*4)wake(b,sg)})}

  var LW=[.5,.85,1.25],LS=[.45,.75,1],LA=[.35,.7,1];
  function pickLayer(){var u=rand();return u<.45?0:u<.8?1:2}
  function newFlake(f,anyY){f=f||{};var L=pickLayer(),k=LS[L];f.L=L;f.s=(1.55+rand()*1.55)*k;f.x=rand()*AW;f.y=anyY?rand()*AH:-6-rand()*30;f.vy=(40+rand()*35)*k;
    f.ph=rand()*6.283;f.w=.25+rand()*.85;f.amp=(6+rand()*12)*k;f.ix=0;f.iy=0;return f}
  function syncFlakes(){var n=Math.round(P.snow);while(flakes.length<n)flakes.push(newFlake(null,true));if(flakes.length>n)flakes.length=n}
  function landFlake(px,py,s){var lx=px-G.L;if(lx<2||lx>G.W-2)return false;var ly=py-G.T,s0=sS(lx);if(ly>=s0-.4&&ly<s0+10){deposit(lx,P.acc*s*s*1.1);return true}return false}
   
  function bit(x,y,vx,vy,s,life,land){var L=pickLayer();bits.push({x:x,y:y,vx:vx,vy:vy,s:s,life:life,t:0,land:land,k:LW[L]*.55,ph:rand()*6.283,w:.7+rand()*.8,amp:6+rand()*8})}
   
  function shakeSnow(){var a=root.getBoundingClientRect(),r=orn.getBoundingClientRect(),n=8+Math.floor(rand()*8);for(var i=0;i<n;i++)bit(r.left-a.left+r.width*(.15+.7*rand()),r.top-a.top+r.height*(.35+.5*rand()),(rand()-.5)*50,-10+rand()*40,.8+rand()*1.6,9,true)}
   
  function splash(x,y,imp){var n=3+Math.floor(imp/(P.spl||300));for(var i=0;i<n;i++)bit(G.L+x+(rand()-.5)*4,G.T+y,(rand()-.5)*90,-30-rand()*imp*.08,.5+rand(),.6,false)}
   
  function drift(dt){if(genv<.45||P.wind<=0||reduced||rand()>dt*12*genv*P.wind)return;var x=G.W*(.08+.84*rand());if(hs(x)<2.5)return;dent(x,.3);bit(G.L+x,G.T+sS(x)-.5,W*.6,-15-rand()*30,.5+rand()*.6,4,true)}

  function newB(r){return{r:r,x:0,y:0,vx:0,vy:0,rot:rand()*6.283,sq:0,ph:'hang',t:0,y0:0,ox:0,oy:0,alpha:1,bury:null,lock:0,tl:0,sx:0,bud:0}}
   
  function pluckRig(i,instant,id){on[i]=false;var bp=RIG.berryPos(i),b=newB(ART?bp.r:Math.max(5.2,bp.r*1.3));  b.i=i;b.id=id;b.localDrop=!!id;b.x=bp.x-G.L;b.y=bp.y-G.T;
    if(ART){b.art=ART.sprites[i];b.rot=bp.angle}
    if(SHELF&&(instant||reduced)){RIG.setOn(i,false);b.ph='rest';restOnShelf(b,false);return}
    if(instant||reduced){RIG.setOn(i,false);var t=settleStatic(b.x,b.r);b.x=t.x;b.y=t.y;b.ph='rest';if(PHYS){mkBody(b,t.x,terrY(t.x)-b.r-.5,0,0);b.body.frictionAir=ROLL_AIR;MJ.Sleeping.set(b.body,false)}settled.push(b);dirty=true;checkMax(b);return}
    b.ph='tug';b.t=0;b.tt=(P.tugT||.5)*(.85+.3*rand());moving.push(b)}
  function pluck(i,instant,id){if(RIG)return pluckRig(i,instant,id);on[i]=false;var s=slots[i],a=root.getBoundingClientRect(),rc=s.getBoundingClientRect(),r=Math.max(4.5,rc.width/2*1.1);
    s.style.transition='none';s.style.opacity='0';var b=newB(r);b.x=rc.left-a.left+rc.width/2-G.L;b.y=rc.top-a.top+rc.height/2-G.T;b.y0=b.y;b.vx=(rand()-.5)*60;
    if(SHELF&&(instant||reduced)){b.ph='rest';restOnShelf(b,false);return}
    if(instant||reduced){var t=settleStatic(b.x,r);b.x=t.x;b.y=t.y;b.ph='rest';settled.push(b);dirty=true;checkMax();return}
    moving.push(b);pull=1.8}
  function land(b){var k=moving.indexOf(b);if(k>=0)moving.splice(k,1);b.ph='rest';b.sq=0;b.vx=0;b.lock=tSign;b.tl=0;
    if(SHELF){restOnShelf(b,true);return}
    var t=settleStatic(b.x,b.r);b.ox+=b.x-t.x;b.oy+=b.y-t.y;b.x=t.x;b.y=t.y;settled.push(b);markBerry(b);checkMax(b)}
  function step(b,dt){
    if(b.ph==='tug'){b.t+=dt;var kt=sm(b.t/b.tt);RIG.tug(b.i,kt);
      if(b.t>=b.tt){var bp=RIG.snap(b.i,dt);b.x=bp.x-G.L;b.y=bp.y-G.T;b.ph='fall';b.t=0;
        if(b.art){b.r=bp.r;b.rot=bp.angle;b.vx=bp.vx;b.vy=bp.vy;b.spin=bp.spin}
        else{b.vx=bp.vx*.5+(rand()-.5)*24;b.vy=Math.max(20,bp.vy*.5)+30;b.sq=-.55;b.spin=(rand()-.5)*7}
        b.sw=rand()*6.283;
        if(PHYS){mkBody(b,b.x,b.y,b.vx,b.vy);if(b.art)MJ.Body.setAngle(b.body,b.rot);MJ.Body.setAngularVelocity(b.body,b.spin/60)}
        for(var q=0;q<3;q++)bit(bp.x+(rand()-.5)*6,bp.y-bp.r,(rand()-.5)*30,-10-rand()*20,.5+rand()*.7,3,true)}  
      return}
    if(b.ph==='hang'){b.t+=dt;var k=Math.min(1,b.t/.16);b.y=b.y0+2.4*k*k;b.sq=-.55*k;if(b.t>=.16){b.ph='fall';b.sq=0;pull=0;ov-=60;om+=(rand()-.5)*16;b.t=0;if(PHYS)mkBody(b,b.x,b.y,b.vx,0)}return}
    var L=XL(b.r),R=XR(b.r);
    if(b.ph==='fall'){
      var kk=P.g/(P.vt*P.vt);b.vy+=(P.g-kk*b.vy*Math.abs(b.vy))*dt;b.t+=dt;b.vx+=(W*.25-b.vx*.6+(P.sway||0)*Math.sin(b.t*4.6+(b.sw||0))*38)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vx*dt/b.r*.4+(b.spin||0)*dt;if(P.trail){(b.tr||(b.tr=[])).push([b.x,b.y]);if(b.tr.length>P.trail)b.tr.shift()}  
      if(b.x<L){b.x=L;b.vx=Math.abs(b.vx)*.3}if(b.x>R){b.x=R;b.vx=-Math.abs(b.vx)*.3}
      var fy=F(b.x,b.r);
      if(b.y>=fy){b.y=fy;var sn=onSnow(b.x,b.y,b.r);
        if(b.vy>110){var imp=b.vy;b.vy=-b.vy*P.rest*(sn?.8:1.15);b.vx+=slope(b.x,b.r)*90+(rand()-.5)*(P.kick||170);b.sq=Math.min(1,.3+imp/(P.sqd||1500));if(sn&&hs(b.x)>.8)splash(b.x,b.y+b.r*(1-SINK),imp)}
        else{b.ph='roll';b.vy=0;b.t=0}}
    }else if(b.ph==='roll'){  
      b.t+=dt;var s=slope(b.x,b.r),acc=P.g*.6*s/Math.sqrt(1+s*s)+TA,fr=P.mu*P.g;
      var past=b.tl&&Math.abs(b.x-b.sx)>=b.bud,f2=fr*(past?5:1);  
      if(Math.abs(b.vx)>(P.visc?1.2:3)){var nv=b.vx+(acc-f2*(b.vx>0?1:-1)-(P.visc||0)*b.vx)*dt;  if((nv>0)!==(b.vx>0)&&Math.abs(acc)<=f2)nv=0;b.vx=nv}
      else if(!past&&(Math.abs(acc)>fr*1.05||!held(b.x,b.y,b.r))){b.vx+=(Math.abs(acc)>1?acc:(rand()<.5?-60:60))*dt}
      else{land(b);return}
      var nx=b.x+b.vx*dt;if(nx<L){nx=L;b.vx=Math.abs(b.vx)*.3}if(nx>R){nx=R;b.vx=-Math.abs(b.vx)*.3}
      var ny=F(nx,b.r);
      if(b.y-ny>b.r*.9){b.vx*=-.35;nx=b.x;ny=F(nx,b.r)}  
      if(onSnow(nx,ny,b.r))dent(nx,Math.min(.3,Math.abs(nx-b.x)*.1));  
      b.rot+=(nx-b.x)/b.r;b.x=nx;b.y=ny;
      if(b.t>6){land(b);return}
    }
    b.sq*=Math.exp(-dt*13);if(Math.abs(b.sq)<.005)b.sq=0;
  }
  function startBury(b){
    b.bury=0;
    if(SHELF){
      dropBody(b);
      b.rot+=b.ox/b.r;
      b.x+=b.ox;b.y+=b.oy;b.ox=b.oy=0;
      b.buryY=b.y;
    }
  }
  function checkMax(drop){
    if(opt.directTouch){
      
      if(drop?!drop.localDrop:!SHELF)return;
      if(drop)drop.localDrop=false;
      var live=settled.filter(function(b){return b.bury==null});
      if(live.length<=P.max)return;
      var oldest=live[0];
      if(SHELF)live.forEach(function(b){if(berryOrder.get(b.id)<berryOrder.get(oldest.id))oldest=b});
      startBury(oldest);
      buriedBerries.add(oldest.id);
      dirty=true;
      return true;
    }
    if(SHELF){
      var active=settled.filter(function(b){return b.bury==null});
      if(active.length<=P.max)return;
      startBury(active[0]);
      return true;
    }
    if(burying||settled.length<=P.max)return;
    burying=true;
    startBury(settled[0]);
    return true;
  }

  function grow(i,ms){if(RIG){on[i]=true;RIG.grow(i,ms);return}var s=slots[i];on[i]=true;s.style.transition='none';s.style.opacity='1';s.style.transform='scale(.12)';s.style.filter='sepia(1) saturate(1.5) hue-rotate(42deg) brightness(.8)';s.getBoundingClientRect();
    s.style.transition='transform '+ms+'ms cubic-bezier(.25,1.35,.4,1), filter '+Math.round(ms*1.6)+'ms ease '+Math.round(ms*.3)+'ms';s.style.transform='scale(1)';s.style.filter='none'}
  function kiss(arg){
    arg=arg||{};var id=arg.id;if(dead||!N)return false;
    var dropId;
    if(opt.directTouch && id!=null){
      id=String(id);
      try{if(KEY && readPile().berries.has(id))return false}catch(e){}
    }
    if(id!=null){if(seen.has(id))return false;seen.add(id)}
    if(opt.directTouch){
      dropId=id??Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
      if(id==null)seen.add(dropId);
      if(SHELF)berryOrder.set(dropId,berryOrder.size);
      if(KEY)newDrops.add(dropId);
      if(KEY)changedBerries.add(dropId);
      dirty=true;
    }
    var avail=[];on.forEach(function(v,i){if(v&&!reserved.has(i))avail.push(i)});
    if(avail.length){var pick=avail[Math.floor(rand()*avail.length)];
       
      if(RIG&&lastTouch&&performance.now()-lastTouch.t<4000){var bd=1e9;avail.forEach(function(i){var p=RIG.berryPos(i),d=Math.hypot(p.x-lastTouch.x,p.y-lastTouch.y)+rand()*14;if(d<bd){bd=d;pick=i}})}
      if(dropId)changedSlots.add(pick);
      pluck(pick,arg.instant,dropId)}
    else{var off=[];on.forEach(function(v,i){if(!v&&!reserved.has(i))off.push(i)});var j=off.length?off[Math.floor(rand()*off.length)]:Math.floor(rand()*N);
      reserved.add(j);grow(j,360);on[j]=false;
      if(opt.directTouch){changedSlots.add(j);queuedDrops.push({id:dropId,i:j,delay:arg.instant?0:560,instant:arg.instant})}
      else setTimeout(function(){reserved.delete(j);pluck(j,arg.instant)},arg.instant?0:560)}
    count++;onChange(count);if(opt.onDrop&&!arg.instant)opt.onDrop({id:dropId,source:arg.source||"kiss",heavy:!!arg.heavy});return true}
  function invite(source){if(dead||pending)return null;pending=(globalThis.crypto&&crypto.randomUUID)?crypto.randomUUID():('inv-'+Date.now());onInvite({id:pending,source:source||'touch'});return pending}
  function answered(){pending=null}
  function poke(side){om+=side*36+(side>=0?6:-6);shakeSnow()}

  var BR=90,BV=75;
  function shakeAt(x,y){flakes.forEach(function(f){var dx=f.x-x,dy=f.y-y,d=Math.hypot(dx,dy);if(d>=BR||d<.5)return;var F=(1-d/BR)*BV;f.ix+=dx/d*F;f.iy+=dy/d*F-F*.5});
    var n=1+Math.floor(rand()*2);for(var i=0;i<n;i++)bit(x+(rand()-.5)*80,y+(rand()-.5)*30,(rand()-.5)*50,-10+rand()*24,.6+rand()*1.1,2.4,true)}
  if(RIG){RIG.onTouch=function(x,y){lastTouch={x:x,y:y,t:performance.now()};shakeAt(x,y);
    if(opt.directTouch){kiss({source:"touch"});save()}else invite('touch')}}
  else{
  orn.addEventListener('pointerdown',function(e){var r=orn.getBoundingClientRect();var side=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2)));poke(side);invite('touch')});
  orn.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();poke(.4);invite('touch')}});}

  var RISO=P.look==='riso';

  function bubsAt(b){if(!BUB.length||!cx.roundRect)return null;var px=b.x+b.ox,py=b.y+b.oy,r=b.r*1.4,out=[];BUB.forEach(function(o){if(px+r>o.x0&&px-r<o.x1&&py+r>o.y&&py-r<o.y+o.h)out.push(o)});return out.length?out:null}
  function bubPath(L){cx.beginPath();L.forEach(function(o){cx.roundRect(G.L+o.x0,G.T+o.y,o.x1-o.x0,o.h,o.R)})}
  function drawBerryRiso(b){var L=(b.ph==='rest'||b.ph==='tug'||b.ph==='hang')?null:bubsAt(b);if(!L)return drawBerryRiso0(b,b.alpha);
    cx.save();bubPath(L);cx.rect(0,0,AW,AH);cx.clip('evenodd');drawBerryRiso0(b,b.alpha);cx.restore();
    cx.save();bubPath(L);cx.clip();drawBerryRiso0(b,b.alpha*(P.bubSeen==null?.4:P.bubSeen));cx.restore()}
  function drawArtBerry(b,al){
    cx.save();cx.globalAlpha=al;cx.translate(G.L+b.x+b.ox,G.T+b.y+b.oy);
    cx.rotate(b.rot+(SHELF&&b.ph==='rest'?b.ox/b.r:0));
    cx.scale(b.r,b.r);
    cx.drawImage(b.art.img,...b.art.box);
    cx.restore();
  }
  function drawBerryRiso0(b,al){if(b.art)return drawArtBerry(b,al);var r=b.r,px=G.L+b.x+b.ox,py=G.T+b.y+b.oy,sy=1-.36*b.sq,sx=1+.24*b.sq;  
    cx.save();cx.globalAlpha=al;cx.translate(px,py+r);cx.scale(sx,sy);cx.translate(0,-r);
    cx.beginPath();cx.arc(-.9,-.9,r,0,6.2832);cx.fillStyle=P.pink||'#e7868c';cx.fill();
    cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.fillStyle=P.cream||'#f6ebd6';cx.fill();
     
    cx.save();cx.rotate(b.rot+(SHELF&&b.ph==='rest'?b.ox/r:0));cx.beginPath();cx.ellipse(.3*r,0,.34*r,.22*r,0,0,6.2832);cx.fillStyle=P.seed||'rgba(214,120,128,.34)';cx.fill();cx.restore();
    cx.beginPath();cx.ellipse(-.34*r,-.36*r,.26*r,.2*r,0,0,6.2832);cx.fillStyle='#fff';cx.fill();
    cx.restore()}
  function drawBerry(b){if(RISO)return drawBerryRiso(b);if(b.art)return drawArtBerry(b,b.alpha);var r=b.r,px=G.L+b.x+b.ox,py=G.T+b.y+b.oy,sy=1-.24*b.sq,sx=1+.16*b.sq;
    cx.save();cx.globalAlpha=b.alpha;cx.translate(px,py+r);cx.scale(sx,sy);cx.translate(0,-r);
    var g=cx.createRadialGradient(-.35*r,-.42*r,.08*r,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#faf8ee');g.addColorStop(.8,'#ece8d6');g.addColorStop(1,'#d6d0b6');
    cx.beginPath();cx.arc(0,0,r,0,6.2832);cx.fillStyle=g;cx.fill();
    cx.save();cx.rotate(b.rot);cx.beginPath();cx.ellipse(.12*r,.05*r,.42*r,.27*r,0,0,6.2832);cx.fillStyle='rgba(140,150,100,.13)';cx.fill();  
    cx.beginPath();cx.arc(.66*r,0,Math.max(.7,.15*r),0,6.2832);cx.fillStyle='rgba(92,82,56,.78)';cx.fill();cx.restore();  
    cx.beginPath();cx.ellipse(-.36*r,-.42*r,.27*r,.17*r,-.6,0,6.2832);cx.fillStyle='rgba(255,255,255,.92)';cx.fill();  
    cx.beginPath();cx.arc(0,0,r-.3,0,6.2832);cx.lineWidth=.6;cx.strokeStyle='rgba(150,142,112,.38)';cx.stroke();
    cx.restore()}
  function snowPath(dy){cx.beginPath();if(P.bank){cx.moveTo(G.L,AH+2);for(var bi=0;bi<NC;bi++){var bx=Math.min(G.W,bi*COL);cx.lineTo(G.L+bx,G.T+sS(bx)+dy)}cx.lineTo(G.L+G.W,AH+2);cx.closePath();return}  
    cx.moveTo(G.L,G.T+base(0)+dy);for(var i=0;i<NC;i++){var x=Math.min(G.W,i*COL);cx.lineTo(G.L+x,G.T+sS(x)+dy)}for(var j=NC-1;j>=0;j--){var x2=Math.min(G.W,j*COL);cx.lineTo(G.L+x2,G.T+base(x2)+.6+dy)}cx.closePath()}
  function drawSinkingBerry(b){
    if(b.shelfLayer===0)return;
    
    var left=b.x-b.r-2,right=b.x+b.r+2;
    cx.save();cx.beginPath();cx.moveTo(G.L+left,0);
    for(var x=left;x<=right+COL;x+=COL)cx.lineTo(G.L+x,G.T+sS(x));
    cx.lineTo(G.L+x-COL,0);cx.closePath();cx.clip();
    drawBerry(b);cx.restore();
  }

  function flatPath(f,dx,dy){var R=G.R,ox=G.L+dx,oy=G.T+dy,eL=flatEnd(hs(R)),eR=flatEnd(hs(G.W-R)),a=eL.xs,a2=eL.xs+eL.bw,b=G.W-eR.xs,b2=G.W-eR.xs-eR.bw,pts=[],x;
    function tp(x){var y0=base(x);pts.push([x,y0+(flatTop(x)-y0)*f])}
    tp(a);tp(a2);for(x=Math.ceil(a2/COL)*COL;x<b2;x+=COL)tp(x);tp(b2);tp(b);
    cx.beginPath();cx.moveTo(ox+pts[0][0],oy+pts[0][1]);for(var i=1;i<pts.length;i++)cx.lineTo(ox+pts[i][0],oy+pts[i][1]);
    for(x=b;x>a;x-=COL)cx.lineTo(ox+x,oy+base(x)+.8);cx.lineTo(ox+a,oy+base(a)+.8);cx.closePath()}
  function sillPath(f,dx,dy){if(FLAT)return flatPath(f,dx,dy);var R=G.R,n=12,out=[],inn=[],i,x,T,ox=G.L+dx,oy=G.T+dy;
    function arc(side,ph){var s=Math.sin(ph),c=Math.cos(ph),ax=side<0?R-R*s:G.W-R+R*s,ay=R-R*c,t=hs(ax)*f*(1+(P.capFat==null?.6:P.capFat)*s);  out.push([ax+side*s*t,ay-c*t]);inn.push([ax-side*s*.8,ay+c*.8])}
    function cap(side,A,B){var te=Math.hypot(A[0]-B[0],A[1]-B[1]);if(te<1.2){cx.lineTo(ox+B[0],oy+B[1]);return}
      var k=te*(P.capK||.72),ex=side*Math.cos(PHE)*k,ey=Math.sin(PHE)*k+te*(P.capDroop==null?.3:P.capDroop);
      cx.bezierCurveTo(ox+A[0]+ex,oy+A[1]+ey,ox+B[0]+ex,oy+B[1]+ey,ox+B[0],oy+B[1])}
    for(i=0;i<=n;i++)arc(-1,PHE*(1-i/n));
    for(x=R+COL;x<G.W-R-.01;x+=COL){T=hs(x)*f;out.push([x,-T]);inn.push([x,.8])}
    for(i=0;i<=n;i++)arc(1,PHE*i/n);
    cx.beginPath();cx.moveTo(ox+out[0][0],oy+out[0][1]);for(i=1;i<out.length;i++)cx.lineTo(ox+out[i][0],oy+out[i][1]);
    cap(1,out[out.length-1],inn[inn.length-1]);
    for(i=inn.length-2;i>=0;i--)cx.lineTo(ox+inn[i][0],oy+inn[i][1]);
    cap(-1,inn[0],out[0]);cx.closePath()}
   
  function sillShade(){cx.save();cx.beginPath();if(cx.roundRect)cx.roundRect(G.L,G.T,G.W,G.Hh||60,G.R);else cx.rect(G.L,G.T,G.W,G.Hh||60);cx.clip();
    sillPath(1,0,0);cx.shadowColor='rgba(70,60,140,'+(P.shadeA==null?.28:P.shadeA)+')';cx.shadowBlur=P.shadeBlur||7;cx.shadowOffsetY=P.shadeY==null?3:P.shadeY;cx.fillStyle='#fff';cx.fill();cx.restore()}
  function draw(){
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,AW,AH);
    var any=!!P.bank;for(var i=0;i<NC&&!any;i++)if(H[i]>.05){any=true;break}
    if(any&&SILL){sillShade();sillPath(1,.6,1.6);cx.fillStyle=P.snowShade||'#d8d5e8';cx.fill()}  
    else if(any&&!P.bank){snowPath(1.4);cx.fillStyle='rgba(70,86,104,.10)';cx.fill()}
    if(RISO&&any&&!P.bank&&!SILL){snowPath(2);cx.fillStyle=P.snowShade||'#d8d5e8';cx.fill()} 
     
    if(P.trail)moving.forEach(function(b){if(b.ph!=='fall'||!b.tr)return;var n=b.tr.length;for(var k=0;k<n-1;k++){var u=(k+1)/n;cx.globalAlpha=.32*u*u;cx.beginPath();cx.arc(G.L+b.tr[k][0],G.T+b.tr[k][1],b.r*(.45+.45*u),0,6.2832);cx.fillStyle=P.pink||'#e7868c';cx.fill()}cx.globalAlpha=1});
    if(SHELF){
      settled.forEach(function(b){if(b.bury==null&&b.shelfLayer)drawBerry(b)});
      settled.forEach(function(b){if(b.bury!=null)drawSinkingBerry(b)});
    }else settled.forEach(drawBerry);
    moving.forEach(function(b){if(b.ph!=='tug')drawBerry(b)});  
    if(P.bank){snowPath(0);cx.fillStyle=P.bankTop||'#e6e5f0';cx.fill();snowPath(P.bankRim==null?5:P.bankRim);cx.fillStyle='#fff';cx.fill()}  
    else if(any&&SILL){sillPath(1,0,0);cx.fillStyle='#fff';cx.fill();if(P.sillBand!==0){sillPath(P.sillBand||.36,0,0);cx.fillStyle=P.bandCol||'#ebe9f4';cx.fill()}}  
    else if(any&&RISO){snowPath(0);cx.fillStyle='#fff';cx.fill()}
    else if(any){snowPath(0);var gr=cx.createLinearGradient(0,G.T-P.depth-2,0,G.T+2);gr.addColorStop(0,'#ffffff');gr.addColorStop(.55,'#fbfcfd');gr.addColorStop(1,'#e4eaf0');cx.fillStyle=gr;cx.fill();
       
      cx.beginPath();var pen=false;for(var k=0;k<NC;k++){var x=Math.min(G.W,k*COL);if(H[k]>.4){if(pen)cx.lineTo(G.L+x,G.T+sS(x)+.5);else{cx.moveTo(G.L+x,G.T+sS(x)+.5);pen=true}}else pen=false}cx.strokeStyle='rgba(255,255,255,.95)';cx.lineWidth=1;cx.stroke()}
    cx.fillStyle='rgba(80,92,108,.15)';settled.forEach(function(b){if((SHELF&&(b.bury!=null||!b.shelfLayer))||!onSnow(b.x,b.y,b.r))return;cx.globalAlpha=b.alpha;cx.beginPath();cx.ellipse(G.L+b.x+b.ox,G.T+sS(b.x)+.6,b.r*1.15,b.r*.3,0,0,6.2832);cx.fill()});cx.globalAlpha=1;
     
    for(var ly=0;ly<3;ly++){cx.globalAlpha=LA[ly];
      cx.beginPath();flakes.forEach(function(f){if(f.L!==ly)return;cx.moveTo(f.x+.5+f.s,f.y+.7);cx.arc(f.x+.5,f.y+.7,f.s*1.05,0,6.2832)});cx.fillStyle='rgba(105,115,130,.14)';cx.fill();
      cx.beginPath();flakes.forEach(function(f){if(f.L!==ly)return;cx.moveTo(f.x+f.s,f.y);cx.arc(f.x,f.y,f.s,0,6.2832)});cx.fillStyle=P.flakeTint||'rgba(255,255,255,.9)';cx.fill()}cx.globalAlpha=1;
    var bitFill=P.bitTint||'#fff';  
    bits.forEach(function(p){cx.globalAlpha=p.land?.9*Math.max(0,Math.min(1,p.life-p.t)):Math.max(0,1-p.t/p.life);  cx.beginPath();cx.arc(p.x+.4,p.y+.6,p.s*1.05,0,6.2832);cx.fillStyle='rgba(105,115,130,.14)';cx.fill();cx.beginPath();cx.arc(p.x,p.y,p.s,0,6.2832);cx.fillStyle=bitFill;cx.fill()});cx.globalAlpha=1;
  }

  function markBerry(b){
    if(b.id)changedBerries.add(b.id);
    dirty=true;
  }
  function readPile(){
    var raw=storage.getItem(KEY);
    var data=JSON.parse(raw||'null')||{};
    var berries=new Map((data.b||[]).map(function(q,i){
      var id=q[4]||('legacy-'+i);
      var row=[q[0]/(data.w||G.W),q[1],q[2],q[3],id,q[5]||0];
      if(ART)row.push(q[6]);
      return[id,row];
    }));
    
    var prefix=KEY+'.berry.';
    for(var i=0;i<storage.length;i++){
      var key=storage.key(i);
      if(!key||!key.startsWith(prefix))continue;
      var id=key.slice(prefix.length);
      var berry=JSON.parse(storage.getItem(key)||'null');
      if(berry&&(!berries.has(id)||berry[5]))berries.set(id,berry);
    }
    return {raw:raw,data:data,berries:berries};
  }
  function placedBerry(b,q){
    b.x=q[0]*G.W;b.y=q[1];b.rot=q[3]||0;b.ph='rest';b.saved=q;
    if(PHYS&&!SHELF){
      dropBody(b);
      mkBody(b,b.x,b.y,0,0);
      b.body.frictionAir=ROLL_AIR;
      MJ.Body.setAngle(b.body,b.rot);
      MJ.Sleeping.set(b.body,true);
    }
  }
  function applyPile(data,berries){
    var layoutChanged=false;
    if(!snowDirty&&data.h?.length&&data.s){  
      var snow=JSON.stringify(data.h);
      if(snow!==savedSnow){
        savedSnow=snow;
        H=resample(data.h,NC);
        if(PHYS)buildTerr();
        layoutChanged=true;
      }
    }
    (data.o||[]).forEach(function(v,i){
      if(i<N&&!changedSlots.has(i)&&on[i]!==!!v){
        on[i]=!!v;
        if(!reserved.has(i)&&!moving.some(function(b){return b.i===i&&b.ph==='tug'}))RIG.setOn(i,!!v);
      }
    });
    count=Math.max(count,data.c||0,berries.size);
    var local=new Map(settled.concat(moving,queuedDrops).map(function(b){return[b.id,b]}));
    berries.forEach(function(q,id){
      if(SHELF&&!berryOrder.has(id))berryOrder.set(id,berryOrder.size);
      var b=local.get(id);
      if(changedBerries.has(id)||buriedBerries.has(id))return;
      if(q[5]){
        if(b?.ph==='rest'&&b.bury==null){
          if(SHELF)startBury(b);
          else{dropBody(b);settled.splice(settled.indexOf(b),1)}
          layoutChanged=true;
        }
        return;
      }
      if(!b){
        var art=ART&&artById.get(q[6]);
        if(ART&&!art)return;
        b=newB(q[2]);b.id=id;
        if(art)b.art=art;
        placedBerry(b,q);
        settled.push(b);
        layoutChanged=true;
      }else if(b.ph==='rest'&&b.bury==null&&b.saved&&
          (Math.abs(b.saved[0]-q[0])>1e-8||b.saved.slice(1,4).some(function(v,i){return v!==q[i+1]}))){
        placedBerry(b,q);
        layoutChanged=true;
      }
    });
    if(SHELF&&layoutChanged){
      repackShelf(false);
      var buried=false;
      while(checkMax())buried=true;
      if(buried)repackShelf(true);
    }
  }
  function syncPile(){
    try{var state=readPile();applyPile(state.data,state.berries)}catch(e){}
  }
  function storePile(final){
    var pending=final?queuedDrops.length+moving.filter(function(b){return b.localDrop}).length:0;
    if(!pending&&!snowDirty&&!changedBerries.size&&!changedSlots.size&&!buriedBerries.size){dirty=false;return}
    try{
      var state=readPile(),data=state.data,berries=state.berries,next=new Map(berries);
      settled.concat(moving,queuedDrops).forEach(function(b){
        if(!changedBerries.has(b.id))return;
        var q;
        if(b.ph==='rest'){
          // Shelf placement uses the exact geometry to decide whether neighbors overlap.
          q=SHELF?[b.x/G.W,b.y,b.r,b.rot,b.id,0]:
            [+b.x.toFixed(1)/G.W,+b.y.toFixed(1),ART?b.r:+b.r.toFixed(2),ART?b.rot:+b.rot.toFixed(2),b.id,0];
        }else if(newDrops.has(b.id)&&!berries.has(b.id)){
          
          var bp=b.ph==='tug'||!b.ph?RIG.berryPos(b.i):null;
          var r=b.r??(ART?bp.r:Math.max(5.2,bp.r*1.3)),x=bp?bp.x-G.L:b.x;
          var p=SHELF?shelfSpot({r:r},settled.filter(function(c){return c.bury==null&&c.shelfLayer}),x):null;
          if(!p)p=settleStatic(x,r);
          q=[p.x/G.W,p.y,r,(ART&&bp?bp.angle:b.rot)||0,b.id,0];
        }
        if(!q||berries.get(b.id)?.[5])return;
        if(ART)q.push(ART.sprites[b.i]?.id||b.art.id);
        if(newDrops.has(b.id))storage.setItem(KEY+'.berry.'+b.id,JSON.stringify(q));
        b.saved=q;
        next.set(b.id,q);
      });
      function writeBuried(id){
        var q=next.get(id);
        if(q&&!q[5]){
          var buried=q.slice();buried[5]=1;
          storage.setItem(KEY+'.berry.'+id,JSON.stringify(buried));
          next.set(id,buried);
        }
      }
      buriedBerries.forEach(writeBuried);
      
      if(pending){
        var live=Array.from(next.values()).filter(function(q){return !q[5]});
        var excess=Math.min(pending,live.length-P.max);
        for(var i=0;i<excess;i++)writeBuried(live[i][4]);
      }
      var snapshot={
        w:G.W,
        h:!snowDirty&&data.h?.length&&data.s?data.h:H.map(function(v){return Math.round(v*10)/10}),
        s:1,
        b:Array.from(next.values(),function(q){return[q[0]*G.W].concat(q.slice(1))}),
        o:on.map(function(v,i){return changedSlots.has(i)?Number(v):(data.o?.[i]??Number(v))}),
        c:Math.max(count,data.c||0,next.size)
      };
      var raw=JSON.stringify(snapshot);
      if(raw!==state.raw)storage.setItem(KEY,raw);
      if(snowDirty)savedSnow=JSON.stringify(snapshot.h);
      changedBerries.clear();newDrops.clear();buriedBerries.clear();changedSlots.clear();
      snowDirty=dirty=false;
      applyPile(snapshot,next);
    }catch(e){}
  }
  function onStorage(e){
    if(opt.storage||!KEY||e.storageArea!==localStorage)return;
    if(ART&&e.newValue===null&&(e.key===KEY||e.key===null)){
      reset(false);
      setSnow(ART.previewSnow ? .55 : 0);
      if(storage.getItem(KEY))syncPile();
    }else if(e.key&&(e.key===KEY||e.key.startsWith(KEY+'.berry.')))syncPile();
  }
  function save(final){
    if(!KEY)return;
    if(opt.directTouch){storePile(final);return}
    var pile=settled.filter(function(b){return b.bury==null}).map(function(b){
      var q=[+b.x.toFixed(1),+b.y.toFixed(1),ART?b.r:+b.r.toFixed(2),ART?b.rot:+b.rot.toFixed(2)];
      if(ART)q.push(b.art.id);
      return q;
    });
    try{storage.setItem(KEY,JSON.stringify({w:G.W,h:H.map(function(v){return Math.round(v*10)/10}),b:pile,o:on.map(function(v){return v?1:0}),c:count}))}catch(e){}
  }
  function load(){if(!KEY)return;if(opt.directTouch){syncPile();return}var d=null;try{d=JSON.parse(storage.getItem(KEY)||'null')}catch(e){}if(!d)return;
    if(d.h&&d.h.length)H=resample(d.h,NC);var k=d.w?G.W/d.w:1;
    (d.o||[]).forEach(function(v,i){if(i<N&&!v){on[i]=false;if(RIG)RIG.setOn(i,false);else slots[i].style.opacity='0'}});count=d.c||0;
    (d.b||[]).forEach(function(q){var art=ART&&artById.get(q[4]);if(ART&&!art)return;
      var b=newB(q[2]);if(art)b.art=art;
      b.x=q[0]*k;b.y=q[1];b.rot=q[3]||0;b.ph='rest';if(PHYS&&!SHELF){mkBody(b,b.x,b.y,0,0);b.body.frictionAir=ROLL_AIR;MJ.Body.setAngle(b.body,b.rot);MJ.Sleeping.set(b.body,true)}settled.push(b)});
    if(SHELF){if(PHYS)buildTerr();repackShelf(false)}}
  function reset(persist){if(PHYS){moving.forEach(dropBody);settled.forEach(dropBody)}moving=[];settled=[];bits=[];queuedDrops=[];reserved.clear();seen.clear();pending=null;lastTouch=null;growing=false;burying=false;count=0;H=new Array(NC).fill(0);
    changedBerries.clear();newDrops.clear();buriedBerries.clear();changedSlots.clear();berryOrder.clear();snowDirty=false;savedSnow='';
    if(RIG)for(var ri=0;ri<N;ri++){on[ri]=true;RIG.setOn(ri,true)}
    slots.forEach(function(s,i){on[i]=true;s.style.transition='none';s.style.opacity='1';s.style.transform='';s.style.filter=''});if(persist!==false){save();onChange(0)}}
  function setSnow(fr){for(var j=0;j<NC;j++)H[j]=maxH(j*COL)*fr*(.8+.12*Math.sin(j*.21+1.3)+.08*Math.sin(j*.53)+.04*rand());relax();dirty=true;if(PHYS)buildTerr();else if(SHELF)repackShelf(true)}
  function switchStore(key){
    key=artworkKey(key);
    if(key===KEY)return;
    if(KEY){save(true);reset(false)}
    KEY=key;
    setSnow(opt.directTouch?0:.55);load();  
    BUB=[];bubAt=0;macc=0;dirty=buriedBerries.size>0;
  }

  var last=performance.now();
  function pause(value){
    if(paused===value||dead)return;paused=value;
    if(paused)cancelAnimationFrame(raf);
    else{last=performance.now();raf=requestAnimationFrame(loop)}
  }
  function loop(now){if(dead||paused)return;var dt=Math.min(.033,(now-last)/1000)*(P.ts||1);  last=now;var t=now/1000;
    if(queuedDrops.length)queuedDrops=queuedDrops.filter(function(drop){
      drop.delay-=dt*1000;if(drop.delay>0)return true;
      reserved.delete(drop.i);pluck(drop.i,drop.instant,drop.id);return false;
    });
    windStep(now,dt,t);tiltStep(now,dt);
     
    if(RIG)RIG.frame(dt,{W:W,tilt:tilt,t:t},now);  
    else{
    var thEq=-Math.max(-5,Math.min(5,tilt*.22));
    var aa=-60*(th-thEq)-3.2*om-.6*W;om+=aa*dt;th+=om*dt;var ay=-260*(oy-pull)-16*ov;ov+=ay*dt;oy+=ov*dt;
    orn.style.transform='translateY('+oy.toFixed(2)+'px) rotate('+th.toFixed(3)+'deg)';
    if(now>nextBreeze){om+=(rand()-.5)*9;nextBreeze=now+14000+rand()*12000}}
    if(PHYS){  
      moving.slice().forEach(function(b){if(b.ph==='tug'||b.ph==='hang')step(b,dt)});
      terrCheck(now);bubs(now);macc+=dt*1000;var ns=0;var cap=3*Math.ceil(P.ts||1);while(macc>=STEP&&ns<cap){moving.forEach(airStep);MJ.Engine.update(eng,STEP);moving.forEach(function(b){if(b.hopV!=null&&b.body){var vx=b.body.velocity.x*60+b.hopDx;MJ.Body.setPosition(b.body,{x:b.body.position.x,y:b.body.position.y-1});MJ.Body.setVelocity(b.body,{x:vx/60,y:-b.hopV/60});b.hopV=null;b.hopDx=0;b.body.frictionAir=FALL_AIR}});macc-=STEP;ns++}if(ns>=cap)macc=0;
      moving.forEach(syncB);settled.forEach(syncB);
      moving.slice().forEach(function(b){if(b.body)physAfter(b,dt)});
      var kq=Math.exp(-dt*13);settled.forEach(function(b){if(b.sq){b.sq*=kq;if(Math.abs(b.sq)<.005)b.sq=0}});moving.forEach(function(b){if(b.body&&b.sq){b.sq*=kq;if(Math.abs(b.sq)<.005)b.sq=0}})}
    else moving.slice().forEach(function(b){step(b,dt)});
    var k7=Math.exp(-dt*7);
    moving.forEach(function(b){b.ox*=k7;b.oy*=k7});
    settled.slice().forEach(function(b){b.ox*=k7;b.oy*=k7;if(Math.abs(b.ox)<.05)b.ox=0;if(Math.abs(b.oy)<.05)b.oy=0;
      if(b.bury!=null){b.bury+=dt/2.2;b.alpha=Math.max(0,1-b.bury);
        if(SHELF){b.y=b.buryY+(sS(b.x)+b.r-b.buryY)*sm(b.bury);b.alpha=Math.min(1,2*b.alpha)}
        deposit(b.x,.68*b.r*dt);  
        if(b.bury>=1){var i=settled.indexOf(b);if(i>=0)settled.splice(i,1);if(PHYS)dropBody(b);
          if(!SHELF)relayout();
          burying=false;if(checkMax()&&SHELF)relayout()}}});

    var idk=Math.pow(.94,dt*60);
    flakes.forEach(function(f){f.ph+=f.w*dt;f.ix*=idk;f.iy*=idk;
      f.x+=(W*LW[f.L]+Math.cos(f.ph)*f.amp*f.w+f.ix)*dt;f.y+=(f.vy+f.iy)*dt;
      if(f.x>AW+8)f.x-=AW+16;if(f.x<-8)f.x+=AW+16;if(landFlake(f.x,f.y,f.s)||f.y>AH+6)newFlake(f,false)});
    drift(dt);
    for(var bi=bits.length-1;bi>=0;bi--){var p=bits[bi];p.t+=dt;p.vy+=260*dt;if(p.land)p.vy=Math.min(p.vy,40+p.s*18);p.vx+=(W*(p.land?p.k:.4)-p.vx)*Math.min(1,1.3*dt);p.ph+=p.w*dt;p.x+=(p.vx+(p.land?Math.cos(p.ph)*p.amp*p.w:0))*dt;p.y+=p.vy*dt;
      if((p.land&&p.vy>0&&landFlake(p.x,p.y,p.s))||p.t>p.life||p.y>AH+6)bits.splice(bi,1)}
    relax();
    var cnt=on.filter(Boolean).length;
    if(!growing&&cnt<=Math.floor(N/3)){growing=true;lastGrow=now}
    if(growing&&now-lastGrow>=P.regrow*1000){var off=[];on.forEach(function(v,i){if(!v&&!reserved.has(i))off.push(i)});if(off.length){var slot=off[Math.floor(rand()*off.length)];grow(slot,1800);if(opt.directTouch)changedSlots.add(slot);dirty=true}lastGrow=now;if(on.filter(Boolean).length>=N)growing=false}
    draw();
    if(dirty&&now-lastSave>1500){save();lastSave=now;if(!opt.directTouch)dirty=false}
    raf=requestAnimationFrame(loop)}
  var ro=new ResizeObserver(geo);ro.observe(root);if(composer)ro.observe(composer);
  geo();syncFlakes();load();raf=requestAnimationFrame(loop);
  if(opt.directTouch)window.addEventListener('storage',onStorage);
  return{kiss:kiss,invite:invite,answered:answered,reset:reset,gust:gust,fakeTilt:fakeTilt,enableTilt:enableTilt,nudgeAt:nudgeAt,nudgeCircles:nudgeCircles,nudgeBerry:nudgeBerry,
     
    puff:function(x,y,n){n=n||5;for(var i=0;i<n;i++)bit(x+(rand()-.5)*48,y+(rand()-.5)*16,W*.5+(rand()-.5)*30,-6+rand()*14,.6+rand()*1.1,12,true)},  
    freeze:function(){dead=true},  
    surface:function(x){return G.T+sS(x-G.L)},  
    clearSnow:function(){H=new Array(NC).fill(0);if(PHYS)buildTerr();relayout()},
    setSnow:setSnow,resize:geo,switchStore:switchStore,save:save,pause:pause,orient:onOri,
    get gustLevel(){return genv},
    setParam:function(k,v){P[k]=v;if(k==='snow')syncFlakes();if(k==='max'&&checkMax()&&SHELF)relayout()},get params(){return Object.assign({},P)},
    get count(){return count},get onBranch(){return on.filter(Boolean).length},get total(){return N},
    get debug(){return{bub:BLOG.join(' '),phys:PHYS?'matter':'old',bodies:eng?eng.world.bodies.length:0,asleep:settled.filter(function(b){return b.body&&b.body.isSleeping}).length,berries:moving.concat(settled).map(function(b){return[b.ph,Math.round(b.x),Math.round(b.y)].concat(b.st?[b.st.v,b.st.up,b.st.roll,b.st.rest]:[]).concat(b.tx!=null?['T'+Math.round(b.x-b.tx),b.body&&b.body.isSleeping?'z':'~']:[])}),tilt:+tilt.toFixed(1),TA:Math.round(TA),W:Math.round(W),genv:+genv.toFixed(2),lean:+lean.toFixed(2),reduced:reduced,moving:moving.length,settled:settled.length,free:settled.filter(free).length,locked:settled.filter(function(b){return b.lock}).length}},
    get tilt(){return tilt},get wind(){return W},get tiltSource(){return fake?'fake':(gotOri?'gyro':(needAsk&&!oriOn?'ask':'none'))},
    destroy:function(){dead=true;cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('storage',onStorage);window.removeEventListener('deviceorientation',onOri);document.removeEventListener('click',firstTap,true);document.removeEventListener('touchend',firstTap,true);if(RIG)RIG.destroy();else orn.remove();cv.remove()},rig:RIG};
}
window.Mistletoe.runtime.mountMistletoe=mountMistletoe;
})();
