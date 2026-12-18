// A little cat in twelve columns. The right cheek reaches the last column.
// Draw against the background colour, then check the eyes on the actual page.
((M)=>{
 const coat={K:'#332C4A',W:'#FFF6DA',P:'#FA9687',G:'#E9B563'};
 const rest=[
  '...K.....K..',
  '..KWK...KWK.',
  '..KPWKKKWPK.',
  '..KWWGGWWWK.',
  '.KWWWGWWWWWK',
  '.KWWWWWWKWWK',
  'K.KWWWPWWWWK',
  'KKKWWWWWWWKK',
  '.KWWWWWWKK..',
  '.KKKKKKKK...'
 ];
 const cuddled=rest.slice();
 cuddled[4]='.KWWWGWWKWWK';
 cuddled[5]='.KWWWWWKWKWK';
 const a=M.mini(rest,coat),b=M.mini(cuddled,coat);
 const ginger={...coat,W:'#FFC081',G:'#F6794D',P:'#EF605C'};
 const red=M.mini(rest,ginger),redKiss=M.mini(cuddled,ginger);
 M.postCats=(g,s)=>(s.side<0?(s.contact?b:a):(s.contact?redKiss:red))(g,s);
 M.kittens=M.gather({
   shape:'ring',style:'pixel',palette:'fig',berry:'pearl',tie:'cord',
   flowers:['plum','daisy'],pair(g,state){(state.contact?b:a)(g,state)}
 })
})(window.Mistletoe);
