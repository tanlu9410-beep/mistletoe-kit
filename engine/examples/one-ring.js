// Three stories on the same circle. Pick any entry in my-design.js, e.g.
// window.myDesign = Mistletoe.rings.midnight
((M)=>{
  const lemon=M.gather({
    shape:'ring',palette:'lake',seed:355,tie:'check',berry:'blueberry',
    pair:'bees',perch:'daisy',flowers:['lemon','lemon','daisy','daisy']
  });

  // A homemade acorn stamp. Use the *same* local coordinates for the cap and face.
  const hat=M.mini([
    '......K....','.....KTK...','..KKKKKKK..','.KTTTTTTTK.',
    'KTYTYTYTYTK','KKKKKKKKKKK'
  ],{K:'#442644',T:'#A65B33',Y:'#FFC156'});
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
  const chestnut=M.gather({
    shape:'ring',style:'pixel',palette:'wine',seed:228,tie:false,
    colors:{ink:'#5C3240',deep:'#883C31',green:'#C35833',jade:'#E18B33',lime:'#FFDC6D'},
    berry:'ruby',pair:acorn,perch:'leaf',flowers:['star','star','star'],repeat:false
  });

  // No pair. A little moon swings on its own hinge when a berry drops.
  const midnight=M.gather({
    shape:'ring',palette:'fig',seed:408,berry:'pearl',pair:false,tie:'cord',
    flowers:['star','star','star','star'],repeat:false,
    colors:{ink:'#242347',deep:'#253569',green:'#38558B',jade:'#6F83C6',lime:'#B7DFF7'}
  });
  midnight.accent=(g,{t})=>{
    const wave=t<2?Math.sin(t*Math.PI*2)*(1-t/2):0;
    g.save();g.scale(4,4);g.translate(0,5);g.rotate(wave*.38);
    g.strokeStyle='#A67840';g.lineWidth=.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,15);g.stroke();
    const crescent=new Path2D('M0 15C-14 16 -16 33 -4 37Q7 41 12 29C2 34 -6 25 0 15Z');
    g.fillStyle='#FFDB77';g.fill(crescent);g.strokeStyle='#753B51';g.lineWidth=.85;g.stroke(crescent);
    g.fillStyle='#FFF3AE';g.fill(new Path2D('M-2 17Q-14 23 -6 33Q-10 25 -2 17'));
    M.star(g,6,22,3+Math.abs(wave)*2,'#F69744');M.star(g,6,22,1.8,'#FFF9D9');
    g.restore();
  };
  M.rings={lemon,chestnut,midnight}
})(window.Mistletoe);
