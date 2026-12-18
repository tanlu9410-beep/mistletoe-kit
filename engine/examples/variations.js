// Paste a design into my-design.js or load this file and use one of the objects.
window.variations={
  // Use the bouquet's greenery and bells, then tie on the floral library's gingham bow.
  picnic:{
    form:'bouquet',
    colors:{berry:'#465AB7',mis:'#2A3062',jump:'#3567BC',jumpD:'#1E4075'},
    arrange(art){
      Mistletoe.forms.bouquet.arrange({...art,opts:{...art.opts,bow:false}});
      art.bow(0,2,-4,.87,'gingham');
    }
  },
  red:{form:'sprig',colors:{berry:'#F64145',mis:'#F6A14C'}},
  round:{
    form:'sprig',
    leaf({x,y,len,angle}){
      // Keep the original base and tip. Inflate the blade near the tip.
      return Mistletoe.brush.leaf(Mistletoe.brush.rng(74),x,y,len,len*.57,angle,1.6);
    }
  },
  stars:{
    form:'wreath',fruitId:'star-1',
    fruit(ctx,{c,i}){
      // A unit of 1 is one radius. Leave room inside ±1.5 for slip.
      Mistletoe.star(ctx,0,0,1.4,c.jumpD);
      Mistletoe.star(ctx,0,-.06,1.1,i%3?c.gold:'#FF855E');
      Mistletoe.star(ctx,0,0,.4,'#FFFFFF');
    }
  }
};
