# 画法

**我们先定一种画法，伙伴、叶子、果子、吊饰都用它画。** 缩到聊天大小后，我们会把伙伴的轮廓和旁边的叶缘放在一起看。线的粗细、色块的大小和明暗的分法能看出它们出自同一张画吗？

下面的四组练习沿用同一条枝。像素与套印可以直接选，线描和剪纸可以借配方放置枝叶和果子，再换掉它们的画笔。完整作品里还可以自己画整束，连动作一起设计。

![同枝四种笔触，上排像素与套印，下排线描与剪纸](hand.webp)

## 示范参考 · 像素

一格的变化就能让眼睛闭上，适合小表情和明灭的光。我们在一组等宽的格子里先分出明暗，再点最亮的一格。伙伴也沿格子落笔。

```js
window.myDesign = Mistletoe.gather({
  shape:'spray', style:'pixel', seed:27, palette:'lake',
  pair:false, tie:false, berry:'pearl', flowers:[]
});
```

## 示范参考 · 套印

套印适合表现枝叶的厚薄。我们先画深色的底，再叠主色。亮面向一边偏一点，叶柄仍然接在枝上。

```js
window.myDesign = Mistletoe.gather({
  shape:'spray', style:'print', seed:27, palette:'lake',
  pair:false, tie:false, berry:'pearl', flowers:[]
});
```

## 示范参考 · 矢量线描

我们勾清外沿，内部只留一根短叶脉。[雪夜知更](../gallery/robin.js) 的翅尖、白果弧线和小铃铛都用同一支蓝墨笔。

```js
window.myDesign = Mistletoe.gather({
  shape:'spray', style:'print', seed:27, palette:'lake',
  pair:false, tie:false, berry:'pearl', flowers:[],
  leafShape(g,{len:l,width:w,palette:p}){
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(l*.4,-w*.55,l*.94,-w*.6,l,0);
    g.bezierCurveTo(l*.94,w*.52,l*.4,w*.45,0,0);
    g.fillStyle='#FCF4DA';g.fill();
    g.moveTo(0,0);g.lineTo(l*.68,0);
    g.strokeStyle=p[0];g.lineWidth=.5;g.stroke();
  }
});
window.myDesign.fruitId='ink-berry';
window.myDesign.fruit=g=>{
  g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fillStyle='#FCF4DA';g.fill();
  g.moveTo(-.6,0);g.quadraticCurveTo(-.5,.7,.4,.48);
  g.strokeStyle='#243854';g.lineWidth=.22;g.stroke();
};
```

## 示范参考 · 剪纸

我们沿一条折痕把一片叶子分成两个纯色面，前后层靠轮廓分开。在这份[剪纸练习](paper.js)里，前袋挡住信纸，纸心要等信升起来才看得见。

![剪纸遮挡练习，左为静止，右为纸心升起时](paper.webp)

```js
window.myDesign = Mistletoe.gather({
  shape:'spray', style:'print', seed:27, palette:'lake',
  pair:false, tie:false, berry:'pearl', flowers:[],
  leafShape(g,{len:l,width:w,palette:p,shade:k}){
    for (const s of [-1,1]){
      g.beginPath();g.moveTo(0,0);g.lineTo(.55*l,s*w*.46);
      g.lineTo(.83*l,s*w*.36);g.lineTo(l,0);g.closePath();
      g.fillStyle=p[k+(s<0?2:1)];g.fill();
    }
  }
});
window.myDesign.shadow=false;window.myDesign.colors.grain=0;
window.myDesign.fruitId='fold-berry';
window.myDesign.fruit=g=>{
  g.fillStyle='#ABD1C7';g.fill(new Path2D('M-1 0L-.5 -1H.6L1 0L.5 .9H-.6Z'));
  g.fillStyle='#FFF6D8';g.fill(new Path2D('M-1 0L-.5 -1H.6L1 0L.1 .34Z'));
};
```

四段都是可单独替换画稿的笔触练习。我们画正式作品时，会为这件礼物另选外形和相遇方式。
