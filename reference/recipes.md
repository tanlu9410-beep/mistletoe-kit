# 局部改法

我们从想改的那一处下手。下面五个示范各是一份完整的 `my-design.js`，我们一次试一段。改自己的画稿时，我们沿用原来的设计对象，只借需要的几行。参数见 [绘画接口](API.md)。

## 我想亲到才晃一下

吊坠起初停着，到接触那一刻才开始计时。

```js
const M = Mistletoe;
const d = M.gather({shape:'ring',motion:'bend',pair:'rabbits',heart:false});
const charm = M.pendant({at:[0,3],length:12,size:8});
window.myDesign = M.perform(d,{
  after(g,s){
    charm(g,{...s,t:s.rest || s.t<s.kissAt ? Infinity : s.t-s.kissAt});
  }
});
```

## 我想给果子换图案

这枚果子画成带亮边的红星，挂在枝头和落下来用同一幅图。

```js
const M = Mistletoe;
const d = M.gather({shape:'crescent',palette:'ice',pair:false});
d.fruitId = 'little-red-star-v1';
d.fruit = (g,{i})=>{
  M.star(g,0,0,1.24,'#71374A');
  M.star(g,0,0,.98,i%2?'#FF795F':'#DF4051');
  M.star(g,-.18,-.24,.28,'#FFF8CC');
};
window.myDesign = d;
```

## 我想只改一段动作

左边先探身，右边等一小会儿再跃过来。我们把靠近和回去分开算，两个鼻尖在同一时刻碰到。

```js
const M = Mistletoe;
window.myDesign = M.gather({
  shape:'bough',pair:'birds',kissAt:.9,
  motion({i,side,x,y,meet,tip,t,kissAt}){
    const u = M.ease(t,i ? .38 : 0,kissAt)*(1-M.ease(t,1.14,1.85));
    const hop = Math.sin(Math.PI*u)*(i?6:2);
    return {x:x+(meet[0]+side*tip-x)*u,y:y+(meet[1]-y)*u-hop,
            phase:u,contact:u>.98};
  }
});
```

## 我想换一对伙伴

配方用数组给左右两边各选一位伙伴，数组项也可以是自己画的 [小图](API.md#画局部)。换好后，我们先看鼻尖和脚的位置。伙伴在聊天大小里看不清时，我们会试试 `pairScale`。

```js
window.myDesign = Mistletoe.gather({
  shape:'bough', motion:'swing', pair:['penguins','rabbits'],
  palette:'ice',berry:'pearl',tie:false,flowers:[]
});
```

## 我想在叶面上积一点雪

雪积在朝上的一小段叶缘。接触后积雪才松动，飘落一段再淡出。我们只借一部分叶子，给脸留位置。

```js
const M = Mistletoe;
const d = M.gather({shape:'bunch',pair:'birds',palette:'ice',flowers:[]});
const snow = d.layout.leaves.filter(([x,y,a],i)=>y<25 && i%3===0 && Math.abs(Math.cos(a))>.45);
window.myDesign = M.perform(d,{duration:2.6,after(g,s){
  g.fillStyle='#FFFDF4';
  snow.forEach(([x,y,a,len,w],i)=>{
    const start=s.kissAt+.08*(i%4);
    const u=s.rest?0:M.ease(s.t,start,start+1.1);
    const dx=Math.cos(a)*len*.56, dy=Math.sin(a)*len*.56;
    g.save();
    g.translate(x+dx+u*2,y+dy-w*.55+u*u*18);
    g.globalAlpha=1-M.ease(u,.55,1);
    g.beginPath();
    g.ellipse(0,0,Math.max(.7,len*.18*(1-u)),.62,a,0,Math.PI*2);
    g.fill(); g.restore();
  });
}});
```

## 我想只练一个部件

下面十个旧练习用于单独观察造型。我们在 [整包自检](../check.html?full) 的引擎加载后，从浏览器开发者工具的顶层控制台运行其中一行。返回值提供练习数据和图像，可展开查看 `svg` 等字段。练习工具只在这张测试页加载。我们交付画稿时用上面的绘画接口。

| 练习 | 观察哪里 | 示范调用 |
|---|---|---|
| 枝条 | 一长一短从同一处生长，空着的一枝给下一簇让路。 | `Mistletoe.studies.branch({seed:7})` |
| 叶片 | 宽度在中点以后放开，亮面偏向一边。 | `Mistletoe.studies.leaf({len:50,width:21,deg:-12,amp:1.6})` |
| 果簇 | 果心聚在一个枝头，左上留一点白。 | `Mistletoe.studies.berries({n:3,size:1,seed:41})` |
| 蝶结 | 两耳一高一低，褶只压在靠里的地方。 | `Mistletoe.studies.bow({name:"bowA"})` |
| 飘带 | 两条飘带长短错开，中间的挂件有空间。 | `Mistletoe.studies.ribbons({name:"clothA"})` |
| 吊件 | 挂绳从结心背后穿出，两端都要搭住。 | `Mistletoe.studies.charm({name:"bellA"})` |
| 色板 | 枝叶、结、果实分开摆，缩小后还能认出各自的形状。 | `Mistletoe.studies.palette({form:"sprig",colors:{berry:"#F64145"}})` |
| 纸纹 | 暗点加深墨色，浅点露一点纸，空白处保持干净。 | `Mistletoe.studies.texture({seed:31,colors:{grain:.72}})` |
| 投影 | 透明处透出底色，影子贴着当下的轮廓。 | `Mistletoe.studies.shadow({dx:7,dy:1,alpha:.24})` |
| 布局 | 动作会经过的地方留空，枝条沿着这块空地围起来。 | `Mistletoe.studies.layout({form:"wreath",seed:17})` |
