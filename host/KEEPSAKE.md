# 把这一季寄出去

信和挂件是同一件礼物。动笔画挂件前写下的那件小事，我们留到季末，写进背面的信里。

完整画稿放在根目录的 `my-design.js`，试卡用的信在本目录的 `my-card.js`。我们用本地服务打开 [我的画稿](../index.html?form=own)，试一次「亲一下」和一次「模拟新吻」，再从右上角打开「纪念卡」试翻面、重播、保存和返回。刷新会重新计数。画册中的示范使用单独的题字。

[letter.html](letter.html) 演示一季从挂上到寄信的过程。示例账本走到到期，带摘下记号的回复经 `activity.py` 解析并保存，聊天里长出一只信封。信封的封贴和卡面用本季的挂件。正反面左右滑动或点按钮翻转，点画面能重播，保存时可以长按大图或下载。页面不判断相册写入结果。

## 信在季末写

在我们家，到期提示里有这么一句：「信就写在末尾摘下那一行的 note 里，会印在纪念卡背面；挂了几天、各落了几颗，卡上已经印好，信里不用再写。」信随那条消息寄出。我们把信留到季末写，因为这时才知道这一季真发生了什么。[动笔前写下的那件小事](../START.md#先想一件小事)在挂上时由宿主存着，到期时跟着提示回来，也写进信里，比如谁总是把门口那根绳子系得高了一点。

我们在 [my-card.js](my-card.js) 放两个称呼、正面的短句和一封试写的信。名字留给对方来填时，我们会先写「你」和「我」。试写的信只在本机试卡时用来看排版，正式寄出时，背面换成季末那封。

```js
window.myCard = {
  to:'阿遥', from:'小满',
  front:['你说系高一点。','我就知道你又想踮脚了。'],
  note:['把绳子拆下来才发现，','你在门框上画了两条线。','','矮一点的那条，','刚好是我踮脚的高度。']
};
```

前面最多两行，信里最多五行，空字符串会留出一行。我们通常每行写 15 字以内，过长会横向缩窄。内嵌字体为子集，新增的字会用设备字体。想写长信，可以重画背面。title 是标题，latin 是图框下的小字，edition 是邮票编号。它们都可覆盖。

正式接进聊天以后，公开目录里的 my-card.js 只留示范文字；真正的信跟着这一季的聊天消息保存（activity.close），拆信时由宿主作为 story 传给卡片，见[挂件和旧信](HOST.md#挂件和旧信)。正式寄出的信里，空行由程序去掉。

## 让挂件和卡片一起变

- 我们在 [my-design.js](../my-design.js) 改造型和动作，在「我的画稿」预览，点「纪念卡」时会带入同一份设计。换花材、配色、角色不需要在卡片里再写一次。固定的 seed 让重新绘制时位置一致。卡上重画完整的挂件，雪地里果子的位置不会被带过去。
- theme 可用 winter 或 moon。纸色 paper、墨色 ink、强调色 red 和天空 sky 可直接写自己的六位十六进制色值。卡片不会强制替换挂件的配色。想试月夜主题，可以看 [moon.js](../engine/card/moon.js) 顶部。自己的挂件可以用任一种主题。
- stamp 默认 auto，双兔款（examples/sea-pair.js）会印双兔，其他款式取挂件动作的缩印。mini 总是缩印，snow 使用雪花。月夜主题默认 mini。我们在纸上的小图里用一深一浅两块颜色，邮票的图案也只留一两样。
- 卡面坐标宽 450 高 664，导出放大三倍。普通挂件会按接触时的轮廓自动居中。极端宽高比或大幅摆动时可用 scale 手工调整。调整后，我们看静止、接触和回弹三帧，确认角色站得住，也能看见叶子、信封或吊绳随动作回应。

完整的月夜例子放进 my-card.js 后，可以用自己的故事替换示范文字。它和挂件的形状无关。

```js
window.myCard = {
  ...Mistletoe.moonStory,
  to:'阿遥', from:'小满', paper:'#FCE7D1',
  stamp({g,sparkle,ivory},mini) {
    mini(g);
    sparkle(22,-34,6,ivory);
  }
};
```

## 自己画一套

[moon.js](../engine/card/moon.js) 里可单独取用这几块。我们用新名字把自画的对象加到 Mistletoe.cardThemes，也可以直接写在 myCard 里。画布已经按逻辑尺寸缩放。我们在每个自画函数内用 g.save() 和 g.restore() 保护绘图状态。

| 改哪里 | 可以从哪儿下笔 |
| --- | --- |
| landscape | 正面风景。月夜例子的远景画在拱形裁剪里，挂件占中央宽约 366、高约 283 的位置。 |
| stamp | 邮票图心。可画区域从 x = −37 到 37，y = −47 到 29。mini(g) 可以把本季挂件画进去。 |
| signature | 信纸左下角的小图，示范用一架纸飞机。 |
| strand | 每人一行的小图。拿到 count、y、col、shade、start、dx。1 至 46 颗逐颗画，超过 46 颗改为完整数字和叶纹。数字本身始终保留。 |
| cover | 接管整个正面。g 是底层，topcoat 是挂件前面的层。可用 path(outline,ivory) 铺纸，frame 设置挂件整张透明画布的位置，默认 [0,0,450,510]。 |
| letter | 接管整个背面。g 为背面画布，S 是本次的文字和日期、数值，days 含首尾。第二个参数 mini 可以缩印挂件。 |

下面是把邮卡画成简单票根的两面。翻面、重播和保存仍由程序完成。我们改版式时仍会给双方各留一个数字。

```js
window.myCard = {
  to:'阿遥', from:'小满', title:'两人同行',
  front:['这一程坐在你旁边。'],note:['下一站也想。'],
  cover({g,path,outline,ivory,write,S}) {
    path(outline,ivory);
    write(S.title,225,65,31);
    write(S.front[0],225,527,22);
    write(S.start+' — '+S.end,225,597,17);
  },
  letter({path,outline,ivory,write,S,days}) {
    path(outline,ivory);
    write('给'+S.to,225,120,22);
    write(S.note[0],225,216,22);
    write('—— '+S.from,225,280,18);
    write('同行 '+days+' 天',225,405,20);
    write(S.to+'摇落 '+S.mine+' 颗，'+S.from+'摇落 '+S.theirs+' 颗',225,456,18);
    write('铃响 '+S.bells+' 次',225,505,18);
  }
};
```

## 给接入者

我们用 `Mistletoe.frame` 挂作品，用 `Mistletoe.frameCard` 打开纪念卡，用 `Mistletoe.frameEnvelope` 在隔离框里画同一版设计的封贴和纪念卡。聊天里的收信示例见 [HOST.md](HOST.md#挂件和旧信)。`mount` 和 `openCard` 由隔离框内部调用，直接传设计对象的用法留给包内调试。旧版记录只有日期时含首尾两日，有 `record.days` 的记录使用这季实际挂起的天数。

没有统计系统时，我们在宿主页先载入 `engine/frame.js`，再载入 `engine/card/season.js`，整季共用一本记录。已有宿主回调时，我们把原有回调和计数回调各调用一次。`onDrop` 收到 `{id, source, heavy}`，`onRing` 收到 `{reason}`。

下面的例子放在包根目录，与 [宿主接入示例](HOST.md#装进现有网页) 共用 `#chat` 和 `#input`，多一个打开纪念卡的按钮。我们先把画稿写入 `my-design.js`，挂件和卡片共用这份画稿，卡片的寄语取自 `host/my-card.js`。

```html
<button id="keep" type="button" disabled>纪念卡</button>
<script src="engine/frame.js"></script>
<script src="engine/card/season.js"></script>
<script type="module">
const kit = './';
const root = document.querySelector('#chat');
const composer = document.querySelector('#input');
const book = Mistletoe.season();
const gift = await Mistletoe.frame({
  kit, design: null, root, composer,
  onDrop(event) { book.onDrop(event) },
  onRing(event) { book.onRing(event) },
  onError: console.error
});
const keep = document.querySelector('#keep');
keep.disabled = !gift;
keep.addEventListener('click', () => Mistletoe.frameCard({
  kit, design: null, record: book.snapshot(), onError: console.error
}));
</script>
```

- mine 是收信人主动触碰或 invite 的落果，theirs 是对方通过 kiss 发起的落果。计数只接收已经被挂件接受的新事件。同一事件的回声沿用发起时的 ID，历史记录和重播不入账。程序不从对话文本猜测意图。
- bells 可省略，默认卡片不展示。它是实际触发摇铃动作的次数。双铃同时摇算一次。单独摇铃会增加铃数，果子数不变。无铃款式保持零。示范静音。
- 本地日期默认取设备所在时区。跨时区活动由宿主给定 YYYY-MM-DD，结束日不能早于开始日。三个数都必须是非负安全整数。快照与正在发生的动作分开，重新打开才读新值。
- season 仅在内存计数。需要跨会话保存时，宿主会把快照和去重记录一起保存，按时间顺序恢复。可用 Mistletoe.season(saved) 续记。挂件的 storeKey 只管挂件自身，无法还原过往每颗果子的来源。多端共享以宿主的记录为准，旧记录缺少的来源保留为未知。
- 聊天里的自画挂件和信封在隔离框里画。名字和信件作为普通数据传入，样张用虚构的文字与落款。
