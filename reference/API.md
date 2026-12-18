# 绘画接口

一份画稿是一段普通 JavaScript。设计对象保存在 `window.myDesign` 上，预览会在隔离框中先加载 `window.Mistletoe`。下文用 `M` 简写这个对象，用 `g` 表示 Canvas 2D 画笔。文中的调用只示范写法，[局部改法](recipes.md) 里有能直接运行的整段示范。

前半是配方用的，[gather 参数](#取用一种构图)、[mini 与裁剪框](#画局部)。后半是自画，[arrange、stem 与带挂点的笔](#带挂点的笔)。

## 画幅与坐标

挂绳下的结是 (0, 0)，右为正 x，下为正 y。挂件跟着结摆动。场景层 `ground` 共用结的原点和缩放，方向始终朝向屏幕下方。

| 在哪里画 | 单位 | 怎么换算 |
|---|---|---|
| `gather` 布局、`motion`、`withPartners`、`perform` 的 `before / after`、`pendant` | 格 | 1 格等于 4 绘图单位。前后景原点都是结。 |
| `plant`、`arrange`、`back`、`accent`、`ground`、`bounds` | 绘图单位 | 格点 [5,30] 在这里是 [20,120]。 |
| `fruit` | 果实半径 | 果心 (0,0)，画布每边从 −1.5 到 1.5。 |

配方的静态底图只有 x ∈ [−48,48)、y ∈ [−14,72) 格。`after` 可以画伸出底图的吊饰。另有 `design.bounds=[左,上,宽,高]`，默认 `[-200,-65,400,370]`，用于自绘背景等图层，不会扩建配方底图。聊天外框会自动收小，纪念卡另用自己的 `scale`。我们会在小屏预览里确认摆动范围。

## 取用一种构图

`M.gather(options={})` 返回可再修改的设计。下面是现有引擎的省略值。`bounds`、`fruit`、`back` 等整件属性加在返回值上。传入未识别的配方字段会报错。

| 参数 | 省略值 | 可选值或含义 |
|---|---|---|
| shape | bunch | bunch 垂束、spray 斜枝、pin 胸针、bough 横枝、ring 环、crescent 月牙、heart 心、ball 球、letter 信封 |
| density / seed | 1 / 714 | 疏密 0.15–1.5，影响可用枝叶、花果位置。种子取 1–2147483646 的整数。 |
| style / leafShape | print / classic | print、pixel。叶形 classic、pointed、round、slim 或画笔函数。 |
| palette / colors | lake / {} | ice、lake、wine、fig 或 [色卡名](../guide/6-color.md)。六位十六进制颜色可以覆盖 ink、deep、green、jade、lime、dark、ribbon、shine。 |
| berry / tie | blueberry / check | 果色 blueberry、pearl、ruby、frost。结用 check、velvet、cord、tails、false 或画笔。 |
| flowers / repeat | ['lemon','daisy','daisy'] / true | 最多指定十朵，daisy、lemon、star、plum 或画笔。补花只重复非 lemon 的内置花。 |
| charms / bells / bellColor | [] / 0 / #FFBF41 | bell、star、drop 或画笔。铃数 0–2，先占吊位，铃和挂饰合计最多两个。额外吊件可自己画在独立图层。 |
| pair / perch | bees / leaf | bees、birds、penguins、cats、rabbits、画笔、左右各一项的数组，或 false。落脚装饰用 leaf、daisy、plum、star、画笔或 false。 |
| pairScale | 1 | 伙伴连同裁剪框和局部配饰等比放大，范围 1–2。 |
| tips / motion | [8,8] / flight | 两位都朝右画时，鼻尖离原点 2–8 格。动作见下节。 |
| kissAt / heart | 0.72 / true | 接触时刻 0.1–10 秒。自定义动作时默认关闭心形。 |
| under / over | null / null | 每位伙伴背后和面前的局部画笔，须有伙伴。 |

`pin` 和 `spray` 省略花、结、果色时分别取空数组、false、pearl，伙伴分别为 cats、birds。`gather` 在每种外形上都画一枚固定金橙色挂环，包括 `pin`。设 `tie:false` 会去掉结，挂环仍在。`plant` 或 `arrange` 可以自画别针和挂环形状。只有传给 `gather` 的选项会参与排布。预设的 `form:'frost'` 和配方的 `shape:'letter'` 是两份独立构图。

### 看布局数据

`d.layout` 保存配方的布局，适合读取位置去加景物，例如 `const d=M.gather({shape:'ring'})`。

- `leaves` 每片是 `[x,y,a,len,w,k]`。前两项是叶柄，方向 a 用弧度，长度 len，半宽 w，色阶 k 为 0、1、2。叶尖约在 `[x+len*Math.cos(a), y+len*Math.sin(a)]`。
- `branches` 为 `[x1,y1,x2,y2]`，`berries` 为每簇中心 `[x,y]`。胸针每簇一颗，其余配方每簇三颗。可摘数量以运行时 `onBranch` 为准。
- `seats` 是左右起点，`meet` 是相遇点，`lift` 是抬高量，`charms` 是 `[x,y,kind]`。花和挂件可能占用原本能放果子的位置。

## 画局部

`M.mini(rows,colors)` 将等宽字符串数组变成可用作伙伴、花或吊件的画笔。最多 24 列、20 行，点号透明，其他字符各要一种六位色值，例如 `M.mini(['.x.','xxx','.x.'],{x:'#FDD474'})`。伙伴画一张朝右的小图，另一边会镜像。

自画函数签名是 `(g,信息)=>{…}`。配方画笔共享 `pixel` 和八色数组 `palette`，顺序同上面的 colors。局部坐标已经旋转、平移到对应部位。

- 叶片再收到 `len,width,shade`，从 (0,0) 朝右，width 是全宽。花或栖枝装饰收到 `size`，自画结收到 `width,height`，吊饰另有 `size,t,side`。
- 伙伴及其 `under / over` 收到 `side,phase,contact,t`。side 左 −1 右 +1，phase 从休息的 0 到靠近的 1，contact 表示接触。
- 自定义果子用 `d.fruit=(g,{c,i})=>M.star(g,0,0,1,'#DE6859')`，c 是植株色表，i 从 0 起。不同图案使用不同的稳定 `d.fruitId`，这样旧存档中的外观可以保留。`M.star(g,x,y,r,color)` 在当前坐标系画星。

自定义 `pair` 画笔（包括 `mini`）的局部裁剪框是 `rect(-8,-8,16,15)`，即 x 从 −8 到 8，y 从 −8 到 7，单位为格。耳尖、脚、描边都算在内。超框的围巾或尾巴可放到 `under` 或 `over`，它们跟随同一位伙伴移动，也会受场景本身遮挡。

配方的伙伴位默认约 16 格见方，缩到聊天大小时只有二十几像素，手套、杯子这类小东西不太认得出来。我们想让伙伴大一些时，会给 `gather` 传 `pairScale`（1–2），伙伴以脚为锚（mini 的脚线为局部 y=5，自画伙伴取休息帧裁剪框内的实际墨迹底边，空画笔沿用 y=5），连同裁剪框和 `under / over` 等比放大。两边贴得太近的落脚点会稍微分开，花果和吊件也会避开放大的伙伴。如果放大的伙伴占了花位，我们会试试调小 `pairScale` 或少指定几朵花。放大自画伙伴时，引擎会先以 `phase:0, contact:false, t:Infinity` 量一次左右各自的静止墨迹。自画动作收到的 `tip` 已按倍数换算，`y` 也反映放大后的起笔原点；`tips` 仍是画笔局部的坐标。范稿里的知更、狐狸和啾一口没有用伙伴位，它们用 `arrange` 画枝叶，在 `accent` 里自己画伙伴。我们也可以在 `ground` 里画场景，大小、位置都不受这个伙伴框限制。

## 动作和时间

**开始记账、果子离枝、画面亲到是三个时刻。** 下列时间以秒计。

- 实时挂件收到一个有效新吻，触发 `onDrop` 时，计数加一，`accent(g,{t,c,ringT})` 的 t 从零重新走。此时果子可能还挂着。初次触发前 t 为 `Infinity`。裸 `accent` 触发后会继续走时，收尾要自己画回平时的样子。用 `perform` 包裹后，演出结束会回到 `rest:true`。
- 正常有果可摘时，物理引擎先拉枝约 0.51–0.69 秒，再让果子离枝。果子用尽时还有回长等待。减少动态的设置也会改变表现。`kissAt` 管不到实时离枝或落稳的时刻。
- `kissAt` 标记画面里亲到的时间。配方用它安排靠近的节奏，`perform` 把它交给画笔，纪念卡未填 `stillAt` 时用它留影。裸 `accent` 可和设计属性共用表示接触时间的常量。以 t 减去这个常量，就能得到一盏灯在接触后亮了多久。

休息帧的 `t` 为 `Infinity`。`Number.isFinite(t)` 可区分休息帧和用于计算旋转或位移的演出帧。

- `motion` 可选 flight，或为 ring / heart 选 bend、bough 选 swing、letter 选 peek。自画动作需要伙伴。函数接收 `{i,side,t,phase,x,y,meet,tip,kissAt}`，左边 i=0、side=−1，右边 i=1、side=+1。x、y 为起点，向右为正 x，向下为正 y。两张脸都朝右画，右边自动镜像。水平相碰时，角色中心横坐标可取 `meet[0]+side*tip`，两边的鼻尖就都落在 meet[0]。动作函数返回有限数值 `{x,y,angle}`，angle 用弧度，省略为 0。可附 `phase`（0–1）、`contact`（布尔）。见 [只改动作](recipes.md#我想只改一段动作)。
- `M.perform(d,{before,after,kissAt,stillAt,duration})` 保留原动作，两侧按顺序插入画笔，如 `M.perform(d,{after:M.pendant()})`。时间依次继承设计中已有值，缺省为 0.72、kissAt、`Math.max(2.25,kissAt+1.54)`。stillAt 是留影时刻，须大于 0。演出要覆盖接触和留影。画笔收到 `{t,rest,kissAt,stillAt,duration,layout,c,ringT}`。rest 表示休息。before、after 指绘制顺序，两者都要自己处理出现时间。系统要求减少动态时可直接显示留影帧。
- `M.pendant({at:[0,10],length:14,size:10,ink:'#71412B',draw})` 返回画笔，列出的值是默认值。省略 draw 画星，提供 `draw(g,s)` 时原点已在吊线末端，s 含 size。默认从触发起摆动，延迟用 [局部改法](recipes.md)。
- `M.ease(t,start,end)` 给出 0 到 1 的平滑进度，例如 `M.ease(t,0,.6)`。结束时间要晚于开始。
- `M.withPartners(d,{seats:[[-14,36],[14,36]],meet:[0,42],pair:'birds'})` 在已有设计上加两位伙伴。seats 必填，meet 省略为 [0,42]。画法随设计的 pixel 字段，其余伙伴参数同配方。`heart:true` 能让自定义 `motion` 也保留心形。自定义动作还需要在相遇时给出合适的接触状态。已有伙伴也会保留，包括 `pair:true` 的双兔款（examples/sea-pair.js）。原配方的 `pair` 决定原有伙伴。
  自画枝上的 `bells` 和 `charms` 会从底图实际画出的墨迹寻找挂点，并为伙伴让出空间。找不到合适的挂点时会显示调整吊件数量或座位的提示。

## 自画枝条与已有画稿

### 带挂点的笔

有些东西靠在一起，却各自动。我们把要分开晃的部分分开画，保留每一笔原来的路径。`arrange` 里，结的编号为 0，每笔返回一个新编号。`a` 和 `b` 是起点和末端 `[x,y]`，各笔都用结的坐标。`draw(g,a,b)` 决定笔画的长相，画布边界与 `sheet` 相同。

分出去的小枝挂在主枝上（`stem` 的 `parent` 写主枝），长的枝笔和飘带笔每段只画一次，引擎会自动裁成几节。

| 调用 | 这笔跟谁动 |
|---|---|
| `stem(a,b,draw,parent=0)` | 从结或另一根枝出发。省略 draw 画直枝。 |
| `leaf(parent,a,b,draw)` | 叶根在 a，独立弹动。 |
| `ribbon(parent,[a,b,…],draw)` | 按节点连成一条飘带。`draw(g,a,b,i)` 画相邻两个节点之间的整段，引擎自动分节时会裁切这段笔画。返回末节的编号。 |
| `charm(parent,a,b,draw,label)` | 从 a 吊下，受铃铛的弹簧带动。默认名为「吊饰」。 |
| `sheet(draw,parent=0,label)` | 贴在指定部件上，适合花纹和花朵。省略 parent 时只跟整束摆。 |
| `fruit(x,y,angle,pattern,radius=6.2,parent=0)` | 这组果梗从 parent 长出来，摘果前跟着它走。 |

#### 示范参考 · 把两笔接起来

```js
window.myDesign = {
  form: { seed: 12, arrange({stem,leaf,fruit}) {
    const twig = stem([0,0], [32,56]);
    leaf(twig,[32,56],[84,74],g=>{
      g.fillStyle = '#407867';
      g.fill(new Path2D('M32 56 Q82 44 84 74 Q55 84 32 56'));
    });
    fruit(32,56,0,[[-7,12],[6,18]],7,twig);
  }},
  ground(g,{part}) {
    part('石头',p=>{
      p.fillStyle = '#75898c';
      p.beginPath();
      p.ellipse(6,120,22,13,0,0,Math.PI*2);
      p.fill();
    });
  }
};
```

### 挂件和场景

`accent(g,state)` 画挂件前景，`ground(g,state)` 最后画场景。水面、地面、伙伴放在场景里，可以按 `state.t` 自己动。两层都能用 `state.point(id,[x,y])` 得到挂点此刻在本层的位置。`id` 是那一笔的编号，`[x,y]` 是静止时的坐标。长枝会按静止坐标选取挂点所在的那一节。花还挂着时每帧取一次，脱离时记下当帧的位置作为起点。新吻会重置起点。

`state.part('名字', p=>{…})` 让自检单独量这个小件。回调收到画笔 p，用于画完整轮廓、颜色和描边。静态花朵可以由 `sheet(draw,枝号,'花')` 标记。绳子和吊饰分开画时，短边就能只量吊饰。

引擎在挂载时会试画静止、亲到、留影以及动作过程中的若干帧。绘图函数只负责画。`makeGround()` 或 `makeAccent()` 可返回带状态的绘图函数，试画、聊天和纪念卡各用一份状态。

### 自画底图的边界

`arrange({sheet,piece,fruit,…})` 是组装函数。这里用绘图单位，原点在结。每次调用 `sheet(g=>{…})` 都新建一张 384 × 344 的静态底图，横向 [−192,192)，纵向 [−56,288)。实际缓冲区是两倍像素。边缘要给描边留宽度，超出的笔画会被裁掉，调大 `bounds` 也找不回来。

`piece(x,y,angle,r,draw)` 有自己的局部画布，以 (x,y) 为轴，先旋转 angle 度，再绘制。每边离轴 r 个绘图单位，半径向上取整。画笔从 `arrange` 取，例如 `path`、`oval`。`fruit` 登记独立的果子。后画的图层若盖住果子，它就无法被摘下。长枝越过底图边界时，可以分件画，或让前景画笔接过去。

#### 示范参考 · 多留一段下摆

```js
const M = Mistletoe;
const d = M.gather({shape:'spray',pair:false});
d.bounds = [-212,-72,424,456];
window.myDesign = M.perform(d,{after:M.pendant({at:[0,44],length:35})});
```

### 内置画稿和 plant

可直接用 `window.myDesign={form:'wreath'}`。内置 form 有 sprig（省略值）、wreath、ball、globe、noel、frost、harvest、citrus、bouquet。`M.forms` 是构图表。植株的 `colors` 与配方色表分开，可用 deep、mid、jump、jumpD、cream、mis、ink、gold、goldD、berry、grain、twig 及该 form 的扩展颜色。`M.resolvePalette(M.forms.wreath,{berry:'#FFE1BD'})` 合并基础色 `M.strawberry`、构图色和覆盖色。

#### 示范参考 · 用枝端接住果子

```js
const M = Mistletoe;
const d = {form:{},bow:false,seed:17,plant({stem,leaf,berries}){
  const main = stem([0,0],[0,68],6);
  for (const side of [-1,1]) {
    const b = stem([0,68],[side*62,106],4,main);
    leaf(b,side<0?175:5,58,25);
    leaf(b,side<0?136:44,52,21);
    berries(b,3,1);
  }
}};
window.myDesign = M.withPartners(d,{seats:[[-15,23],[15,23]],meet:[0,21],pair:'birds'});
```

- `plant({stem,leaf,berries,rand})` 得到一套绘图工具。`stem(起点,终点,宽=4,父枝编号=-1)` 返回枝编号。`leaf(枝编号,角度,长度,宽度,叶形)` 从枝端伸出，这里用度数，默认宽为长度的 36%–49%，默认叶形 classic。`berries(枝编号,颗数=2,比例=1)` 安排可掉落的果子，至少留一颗。`rand(小,大)` 由 seed 决定，plant 默认 seed 为 17。
- 在成品上加静态背景用 `back(g,{c})`，逐帧前景用 `accent(g,{t,c,ringT})`。`makeAccent:()=>绘图函数` 可为每次挂载单独保存状态，此时 `accent` 保持未定义。自己写 accent 会接替原动作。仅叠加一层时可用 perform。
- 维护旧画稿时，`M.compose([0,0],{form:'wreath'})` 返回 rig、c、recipe、built、form。`M.garden([0,0],17,{})` 返回 plant 工具及 finish()。`M.brush.rng(17)` 返回可重复的随机函数。使用 `arrange` 的插画可查 [画笔实现](../engine/florist.js)，调用 `sheet(draw)` 绘制固定底图，`fruit(x,y,角度,相对位置列表,半径)` 添加独立果实。

## 交给宿主

`M.frame` 挂上作品，`M.frameCard` 打开纪念卡，`M.frameEnvelope` 创建信封。参数、事件和完整接入示范见 [宿主接入](../host/HOST.md) 与 [纪念卡](../host/KEEPSAKE.md)。画稿只负责返回设计对象。

- 摸到雪面上一颗外露的果子时，隔离挂件会自动把它往手指的反方向推。摸空时，输入框照常接收手势。
- 挂件的 `enableTilt()` 在宿主的点按处理里调用，返回 `Promise<boolean>`。需要权限的设备（如 iOS）由宿主页面请求，准许后挂件随手机倾斜滚果。
- `onRing({reason})` 的原因是 `'heavy'`（重吻）、`'ring'`（单独摇铃）、`'kiss'`（普通吻带动铃）或 `'touch'`（碰枝带动铃）。宿主可据此决定何时出声。卡片回放的 `accent` 和 `ground` 也会收到 `ringT`。
