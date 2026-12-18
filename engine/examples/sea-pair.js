// Paired charms. Coordinates are in the drawing, before UI scaling.
(function () {
  'use strict';
  // Two sea slugs, facing right. The pendant on the right is mirrored.
  var BODY='M92 240 C84 240 82 230 85 220 C90 198 115 176 160 175 C205 174 232 192 236 218 C238 232 234 240 226 240 Z';
var EYES='<g fill="#2e2426" class="mt-eyes"><rect x="191" y="200" width="9" height="20" rx="3"/><rect x="212" y="200" width="9" height="20" rx="3"/></g>';
function ear(x,y,r,h,fill,stripe){return'<g transform="translate('+x+' '+y+') rotate('+r+')"><rect x="-6" y="-'+h+'" width="12" height="'+(h+2)+'" rx="6" fill="'+fill+'"/>'+stripe+'</g>'}
function pandaslug(){
  var spots=[[124,210,3.4],[148,192,2.2],[163,221,2.8],[140,227,1.7],[173,199,1.8],[104,224,2.3],[118,196,1.5],[228,226,1.6],[95,212,1.4]].map(function(s){return'<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+(s[2]*1.25)+'"/>'}).join('');
  var gill='<g transform="translate(113 202)" fill="#6b4636">'+[[-62,28],[-37,32],[-12,35],[13,34],[38,30]].map(function(g){return'<rect x="-3.5" y="-'+g[1]+'" width="7" height="'+(g[1]+1)+'" rx="3.5" transform="rotate('+g[0]+')"/>'}).join('')+'</g>';
  var st='<g stroke="#7a676b" stroke-width="2.2" stroke-linecap="round"><line x1="-3" y1="-22" x2="3" y2="-23"/><line x1="-3" y1="-14" x2="3" y2="-15"/></g>';
  return gill+'<path d="'+BODY+'" fill="#fbf7f2"/><path d="M86 231 H236 V241 H86Z" fill="#efe6de" clip-path="url(#mtBody)"/><g fill="#2e2426">'+spots+'</g>'+
    ear(196,184,-16,32,'#2e2426',st)+ear(217,188,17,30,'#2e2426',st)+EYES}
function leafsheep(){
  /* 叶羊 Costasiella：背上一丛绿色尖叶（会光合作用），叶尖一点紫；身子白里透绿；两只小角白色带紫尖 */
  var cer=[[102,214,-60,36],[117,197,-38,44],[136,185,-15,48],[156,180,7,47],[174,183,28,40]];
  var g='';cer.forEach(function(c,i){var L=c[3],h=12.5;var d='M0 0 C'+(h*.9)+' -'+(L*.2)+' '+(h*1.05)+' -'+(L*.55)+' 0 -'+L+' C-'+(h*1.05)+' -'+(L*.55)+' -'+(h*.9)+' -'+(L*.2)+' 0 0Z';
    var dl='M0 0 C'+(h*.9)+' -'+(L*.2)+' '+(h*1.05)+' -'+(L*.55)+' 0 -'+L+' L0 0Z';
    g+='<g transform="translate('+c[0]+' '+c[1]+') rotate('+c[2]+')"><path d="'+d+'" fill="'+(i%2?'#7fb34f':'#8cc25a')+'"/><path d="'+dl+'" fill="#b4d98a"/><path d="M-3.6 -'+(L*.78)+' Q0 -'+(L*.86)+' 3.6 -'+(L*.78)+' L0 -'+L+'Z" fill="#9a5aa6"/></g>'});
  var st='<rect x="-6" y="-30" width="12" height="8" rx="4" fill="#9a5aa6"/>';
  return'<path d="'+BODY+'" fill="#f1f4e4"/><path d="M86 231 H236 V241 H86Z" fill="#e2e9cf" clip-path="url(#mtBody)"/>'+
    '<g fill="#a9c97c" opacity=".55"><circle cx="200" cy="228" r="2"/><circle cx="214" cy="232" r="1.6"/><circle cx="226" cy="222" r="1.5"/><circle cx="186" cy="232" r="1.4"/></g>'+
    g+ear(200,188,4,30,'#f6f1f6',st)+ear(220,192,30,28,'#f6f1f6',st)+EYES}

  function sprite(body) {
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="384" height="256" viewBox="64 122 192 128">' +
      '<defs><clipPath id="mtBody"><path d="' + BODY + '"/></clipPath></defs>' + body + '</svg>');
    return im;
  }

  const clamp = x => Math.max(0, Math.min(1, x));
  function ease(t) { const x=clamp(t); return x*x*(3-2*x); }
  const lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heart = new Path2D('M0 7C-2 5-10 0-7-5Q-4-10 0-5Q4-10 7-5C10 0 2 5 0 7Z');

  // The two long leaves in the cyanstrawberry arrangement share a fork.
  // Select by tip in the drawing's local space, independent of skeleton numbering.
  function makeLeafPair({bones,leaves,origin,red,left=leafsheep(),right=pandaslug(),scale=.30}) {
    const perches=[[-88,204,.84],[45,224,.64]].map(([x,y,u],i)=>{
      const id=bones.findIndex(b=>b.kind==='leaf' &&
        Math.hypot(b.e[0]-origin[0]-x,b.e[1]-origin[1]-y)<2);
      if(id<0)return null;
      const leaf=bones[id], branch=bones[leaf.par], blade=leaves.find(it=>it.b===id);
      return {id,blade:blade.p,stem:leaf.par,fork:branch.par,u,s:i?1:-1,im:sprite(i?right:left),
        others:bones.flatMap((b,j)=>b.par===leaf.par&&j!==id?[j]:[])};
    });
    if(!perches.every(Boolean)||perches[0].fork!==perches[1].fork)return null;
    let age=Infinity,hold=0,pull=0,from=0,squish=0,reach=0;
    function kiss(){
      if(age<hold){hold=Math.max(hold,age+.55);return}
      from=pull;age=0;hold=1.03;
    }
    function reset(){age=Infinity;hold=pull=from=squish=reach=0}
    function step(dt){
      age+=Math.min(.05,Math.max(0,dt));
      const t=age-.50, r=age-hold;
      const near=lowMotion?ease(age/.5):.70*ease(age/.41)+.30*ease((age-.41)/.09);
      const bounce=lowMotion||r<=.42||r>=.88?0:.066*Math.sin((r-.42)*16)*Math.exp(-7*Math.max(0,r-.52))*ease((r-.42)/.1)*(1-ease((r-.64)/.24));
      pull=age<.50?from+(1-from)*near:1-ease(r/.47)-bounce;
      squish=!lowMotion&&t>0&&t<.20?Math.sin(t/.20*Math.PI)*Math.exp(-5*t):0;
      reach=lowMotion?0:ease(r/.26)*(1-ease((r-.31)/.26));
    }
    const angleDiff=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const bearing=b=>Math.atan2(b.uy,b.ux);
    // Solve a two-link chain to the belly's contact point on each leaf.
    // Only pose display transforms. Spring velocities continue underneath.
    function pose(B,ap,mul,rotAt) {
      const parent=B[perches[0].fork];
      const [fx,fy]=ap(parent.M,...parent.e);
      const mx=fx+6, my=fy+116;
      for(const a of perches){
        const leaf=B[a.id],stem=B[a.stem],s=a.s;
        const dx=mx+s*76*scale*(1-.10*squish)-fx;
        const dy=my-fy-1.4*squish;
        const l=stem.L,m=leaf.L*a.u;
        const cos=(dx*dx+dy*dy-l*l-m*m)/(2*l*m);
        const elbow=s*Math.acos(Math.max(-1,Math.min(1,cos)));
        const target=Math.atan2(dy,dx)-Math.atan2(m*Math.sin(elbow),l+m*Math.cos(elbow));
        const stemTurn=angleDiff(target-bearing(stem)-stem.phi)*pull;
        const leafTurn=angleDiff(target+elbow-bearing(leaf)-leaf.phi)*pull;
        if(pull) {
          const spin=rotAt(fx,fy,stemTurn);
          stem.M=mul(spin,stem.M);
          for(const id of a.others)B[id].M=mul(spin,B[id].M);
          const joint=ap(stem.M,...stem.e);
          leaf.M=mul(rotAt(...joint,leafTurn-stemTurn),mul(spin,leaf.M));
        }
        a.matrix=leaf.M;
        a.localX=leaf.p[0]+leaf.ux*m;
        a.localY=leaf.p[1]+leaf.uy*m;
        [a.x,a.y]=ap(a.matrix,a.localX,a.localY);
        a.tilt=(s*.13+leaf.phi*.56)*(1-pull)+s*.18*reach;
      }
    }
    function draw(ctx){
      if(!perches.every(a=>a.matrix&&a.im.complete&&a.im.naturalWidth))return;
      for(const a of perches) {
        ctx.save();
        // Follow the actual blade and clip the soft contact shadow to its edges.
        ctx.save();
        ctx.transform(...a.matrix);
        ctx.clip(a.blade);
        ctx.translate(a.localX,a.localY);
        ctx.rotate(a.tilt-Math.atan2(a.matrix[1],a.matrix[0]));
        ctx.fillStyle='rgba(22,50,60,.36)';
        ctx.beginPath();ctx.ellipse(0,2,22,3.1,0,0,Math.PI*2);ctx.fill();
        ctx.restore();
        ctx.translate(a.x,a.y);
        ctx.rotate(a.tilt);
        ctx.translate(-a.s*4.6*reach,-8);
        ctx.scale(-a.s*scale*(1-.10*squish+.105*reach),scale*(1+.10*squish-.05*reach));
        ctx.drawImage(a.im,-96,-88,192,128);
        ctx.restore();
      }
      if(age>=.50&&age<1.22){
        const t=(age-.5)/.72,k=lowMotion?1:ease(t/.18)*(1+.14*Math.sin(8*t));
        const [l,r]=perches;
        ctx.save();
        ctx.translate((l.x+r.x)/2,(l.y+r.y)/2-34-(lowMotion?0:16*t));
        ctx.scale(k,k);ctx.globalAlpha=1-ease((t-.6)/.4);
        ctx.fillStyle='#fff4da';ctx.translate(-1.6,1);ctx.fill(heart);
        ctx.fillStyle=red;ctx.translate(1.6,-1);ctx.fill(heart);
        ctx.restore();
      }
    }
    return {kiss,reset,step,poseLeaves:pose,draw,pictures:perches.map(a=>a.im)};
  }
  window.Mistletoe.seaPair=makeLeafPair;

})();