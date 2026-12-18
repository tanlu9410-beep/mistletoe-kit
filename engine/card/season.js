// Wrap the existing public drop/ring callbacks. No storage, parsing or network.
((M)=>{
  const date = () => {
    const d = new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  function validate(r){
    const day=s=>typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
      Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
    if(!r || !day(r.start)||!day(r.end)||r.end<r.start)throw RangeError('活动起止日期无效');
    if(![r.mine,r.theirs,r.bells??0,r.mine+r.theirs].every(x=>Number.isSafeInteger(x)&&x>=0))
      throw RangeError('双方果数需要非负整数');
    if(r.days!=null&&(!Number.isSafeInteger(r.days)||r.days<1))throw RangeError('活动天数需要正整数');
    const {start,end,mine,theirs,bells=0,days}=r;
    return Object.freeze({start,end,mine,theirs,bells,...(days==null?{}:{days})});
  }
  function season({start=date(),mine=0,theirs=0,bells=0}={}){
    validate({start,end:start,mine,theirs,bells});
    return {
      onDrop(e){
        if(e.source==='touch')mine++;
        else if(e.source==='kiss')theirs++;
        else throw Error('未知的落果来源');
      },
      onRing(){bells++},
      snapshot(end=date()){return validate({start,end,mine,theirs,bells})}
    };
  }
  M.season=season;M.validateSeason=validate;
})(window.Mistletoe);
