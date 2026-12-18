// 示范参考 · 啾一口。两只小鸟像一对金铃，顺着吊绳摆到一起，碰一下嘴。
// 我们总爱挤着进门，把门口的两只风铃撞到一起。我把两根绳系在同一个结上，枝叶顺着它们荡过的弧线围成一颗心。
// noel 里的 curve 排松枝。birds 里的 x、y 定鸟铃的安放位置和摆幅，v 控制靠拢和分开。
(() => {
  'use strict';

  const D = Math.PI / 180;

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

  window.myDesign = {
    form: {name:'noel',seed:374,arrange:noel,accent:birds,colors:{
      deep:'#12675D',mid:'#4FAC75',ink:'#133F45',berry:'#FF5143',twig:'#8E3328',jump:'#EA253A',jumpD:'#941933',cream:'#FFF8D7',gold:'#FFC23B',goldD:'#AC561D',mis:'#AB2632'}},
    kissAt: .53, stillAt: .7, duration: 1.45
  };
})();
