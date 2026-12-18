// Gallery navigation and source loading. The host never evaluates artwork.
window.Preview = (() => {
  const home = new URL('../', document.currentScript.src);
  const titles = {
    july: ["七月碰头", "花拱", "我这边的吸管怎么自己跑过去了？", "#B5D9DE", "果然是你。", "蓝莓味的。"],
    ridge: ["半山灯", "斜长枝", "两点光各走半程，在山腰碰成星。", "#B9D4DF", "你留的灯我看见了。", "我这盏也亮了。"],
    fox: ["狐狸的月亮", "月牙", "你睡着了。那我亲轻一点。", "#F3CE9F", "明明没睁眼，", "尾巴却动了一下。"],
    sea: ["海边", "圆环", "日落时，海里亮起另一片星空。", "#A7CBD5", "潮水把岸边的光，", "一直带到了天边。"],
    robin: ["雪夜知更", "垂束", "轻一点，叶子上还存着雪。", "#C9D9DE", "你头上有雪。", "我也是。"],
    noel: ["啾一口", "心形", "门口的铃又响了。", "#C5DFD5", "这次我听清了。", "是你亲了我一下。"],
  };
  async function read(name='own',{allowMissing=false}={}){
    if (!['http:','https:'].includes(location.protocol)) throw Error('交互预览使用 HTTP 或 HTTPS。我们在包根目录用 python3 -m http.server 8000 --bind 127.0.0.1 启动本机服务，地址是 http://127.0.0.1:8000/。');
    if(name!=='own'&&!Object.hasOwn(titles,name)) throw Error('画册里没有这个名字。');
    const path=name==='own'?'my-design.js':'gallery/'+name+'.js';
    const res=await fetch(new URL(path,home),{cache:'no-store',credentials:'omit',redirect:'error'});
    if(name==='own'&&allowMissing&&res.status===404)return null;
    if(!res.ok)throw Error(path+' · HTTP '+res.status);
    const src=await res.text();
    return src.replace(/\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g,'').trim()?src:null
  }
  return {titles,read,empty:'画纸还是空的。我们把自己的画稿写在 my-design.js 里，也可以用一份 gallery 范稿起笔。保存后，刷新就能看到画稿。'};
})();
