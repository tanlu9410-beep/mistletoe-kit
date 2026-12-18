window.paperBoat={
  form:{},                         // 从空构图起笔
  colors:{deep:'#26519B',mid:'#67BFD6',jump:'#EF5746',jumpD:'#B93537',
          berry:'#FFE4A1',mis:'#EC925F',grain:.8},
  tails:[[58,-56,9,0],[47,51,7,1]],
  plant({stem,leaf,berries}){
    // 先搭两条向外弯的枝子，把中间留给船。坐标从结心算起。
    for(const side of [-1,1]){
      let p=[0,0], parent=-1;
      for(const [u,v,a,n] of [[43,23,12,1],[72,46,38,0],[83,82,70,3],[78,116,106,1],[53,145,145,2]]){
        const q=[side*u,v+(side>0?4:0)];
        const b=stem(p,q,5,parent);
        const angle=side>0?a:180-a;
        leaf(b,angle-26,43,18);
        leaf(b,angle+28,36,16);
        if(n)berries(b,n,1.2);
        parent=b;p=q;
      }
    }
  },
  accent(ctx,{t,c}){
    // t 是收到新事件后的秒数。静止时是 Infinity。
    const wave=t<1.25?Math.sin(t/1.25*Math.PI):0;
    ctx.translate(0,107-22*wave);
    ctx.rotate(-.07+.24*wave);
    function print(d,ink){ctx.fillStyle=ink;ctx.fill(new Path2D(d))}
    print('M-50 -7 L-24 25 25 24 49 -7 0 3Z',c.jumpD);
    print('M-25 3 L-3 -32 25 4Z',c.cream);
    print('M-3 -32 L-3 3 25 4Z',c.berry);
    print('M-49 -10 L25 22 -24 22Z',c.jump);
    print('M50 -11 L25 22 -13 21Z',c.jump);
    print('M-24 22 L2 10 11 14Z',c.jumpD);
    if(wave)for(const [x,y] of [[-33,-25],[28,-38],[8,-53]]){
      Mistletoe.star(ctx,x,y,wave*7,c.berry);
    }
  }
};
