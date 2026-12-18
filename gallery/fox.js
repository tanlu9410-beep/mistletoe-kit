// 示范参考 · 狐狸的月亮。一只睡狐把尾巴往怀里一收，头顶冒出两颗心。
// 这份示范里的日常 · 你在沙发上打盹，总把毯子卷成一弯月亮。我把毯子画成秋叶，给你的尾巴留了个窝。
// harvest 里的三条曲线画月牙，bed 放秋叶。doze 里改尾巴的路径和转角，能换蜷睡的姿势。
(() => {
  'use strict';

  const D = Math.PI / 180;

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

  window.myDesign = {
    form: {name:'harvest',seed:83,arrange:harvest,accent:doze,colors:{
      deep:'#77362D',mid:'#E2782C',ink:'#512D27',berry:'#FFAE29',twig:'#742F23',jump:'#212435',jumpD:'#221D26',cream:'#FFF0C7',mis:'#B53315'}},
    kissAt:.88, stillAt:.93, duration:1.85
  };
})();
