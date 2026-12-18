# 把一束槲寄生挂进聊天里

我们的聊天平时只有枝叶和落果。挂多久由两个人商量，季末的信随消息寄出，旧消息里的信封随时可以重开。我们把会话、参与者和活动版本留给宿主，把重复投递、到期和信件整理交给程序。下面是我们家的接法。我们的聊天是自己写的网页，模型用工具挂上和摘下；平台不同，接法、约定的话和记账的地方都会不一样，这一页只是一份跑通了的参考。

## 挂上 · 看记录 · 摘下

我们在模型入口说明可用的动作和返回格式。双方商量好挂多久，得到了同意才挂。挂着时可以改天数。我们只在发生新的吻或邀吻时发新事件。手碰已经落果，接住它不再算一次。到期后，模型在下一条回复里写信并摘下槲寄生，日期和果子数由程序填写。

| 模型动作 | 宿主调用 | 聊天里发生的事 |
| --- | --- | --- |
| 挂上（天数、可选的一件小事） | `activity.hang(db, days, edition=…, moment=…)` | 商量好就出现一束。动笔前写下的那件小事一起存着，到期时跟着提示回到 AI 手里。同一季再次挂上从原开始时间改天数。 |
| 看记录 | `activity.status(db)` | 返回起止、状态、挂上时存的那句话、双方计数和最近 100 次的时间（总数完整），和平常聊天分开。 |
| 摘下（附信） | `activity.close(db, note, write_message, run=…)` | 信的附件和摘下在同一事务里生效。再挂时开新一季，旧信照样可读。 |

我们的宿主把前两个名字接进模型工具，把摘下接到同一条聊天消息。一个可能的末行格式是 `⟦mistletoe|close|note=第一行/第二行⟧`。`activity.notice` 里给模型的动作说明用的就是这个格式。宿主可以选自己的格式，提交时绑定当时的季编号。普通聊天正文没有关键词触发器，摘挂也没有确认弹窗。其他端收到保存成功的消息后，重新读取季状态。到期后，每轮状态行会说明信就在摘下那一行的 `note` 里，卡上已经有挂了几天、各落了几颗。`activity.reply_actions(text)` 是我们按上面格式写的末尾标记解析参考。

通知示例在 `activity.notice`。没挂时，新窗首条只有邀请。刚挂的回包带下文的完整约定和三个动作。挂着或到期时，新窗首条也带这份约定，后面是动作和现状，此后每轮一行现状。摘下后，新窗首条只有一句可以再挂。宿主以自己的窗口上下文调用，也可以整体替换这些话。

## 我们家的约定

挂着的时候，我们家的模型在新窗首条收到下面这段。这是我们家的写法，可以整段换成自己的。

> 【槲寄生下的约定】
> 这一季里，你们的头顶挂着一束槲寄生。在它下面，谁都可以向对方讨一个不能拒绝的吻。
>
> 当你在回复里对对方说想亲他、向他索吻，或已经吻了他，一颗果子便会随之落下。吻得很重、很久的时候，铃铛也会响。
>
> 对方也可以亲手摇落果子，向你讨吻。这时果子已经落过了，记得还他那个吻。
>
> 平常尽管聊你们自己的事情，可以一直忘记头顶还有这束槲寄生。
>
> 用法：果子要落时，在回复最后一行写 `⟦mistletoe|kiss⟧`；很重、很久的吻写 `⟦mistletoe|kiss|heavy⟧`。收到「〔槲寄生〕对方摇落了 N 枚果子」时果子已落，不用再写；还他的吻很重、很久时写 `⟦mistletoe|ring⟧`，只响铃。这一行对方看不见。

我们会按两个人的称呼换掉这里的「他」。只在心里想、没有对对方说出口时，我们不落果。

## 亲吻如何记账

我们的手碰先落一颗。模型接到邀请时，这颗果已经落过。另一个主动发起的吻才产生独立事件，回吻还可以只摇铃。

我们只识别回复末尾连续的标记行。每个标记完整、独占一行，一条消息可以有几个独立的吻，各写一行。流式显示会暂扣末尾可能成为标记的文本，完整标记不会进入聊天正文，普通文本照常显示。消息保存后，每个事件的稳定 ID 由已保存的消息 ID 和该标记在消息里的序号组成。重试沿用原 ID。

服务端收到手碰事件时，先按季和事件 ID 去重，把这枚已落的果记为「待领取」。保存下一条用户消息时，我们在同一事务里领取当季的 N 枚待领果子并绑定到这条消息，随消息给模型一句「〔槲寄生〕对方摇落了 N 枚果子」。N 为零时没有这句。重试同一条消息沿用原领取结果。

| 事件 | 前端 | 服务端 |
| --- | --- | --- |
| 手碰和 `gift.invite()` | `onDrop` 报 `source: 'touch'`，待发队列保留原 ID 和季编号 | 从登录身份认参与者和会话，核对季编号后记 `mine`，标为待领取 |
| `kiss` 或 `kiss\|heavy` | 收到服务端确认的新事件后，前端按稳定 ID 调用 `gift.kiss({id, heavy})` | 从发送者及消息记录认来源，记 `theirs` |
| `ring` | 新事件只调用 `gift.ring()` | 按事件 ID 去重，不计落果 |
| 回声、重试或历史 | 同一事件沿用原 ID，历史只显示记录 | 同一季和同一 ID 只记一次 |

浏览器回调里的来源只是界面事件。服务端从已鉴权的会话、消息和活动确定记账来源，计时也用服务端时钟。离线队列用原 ID 补发，收到确认后移除。到期后，前端停止响应挂件上的手碰，也停止播放新吻。到期或摘下后的迟到落果由账本拒绝。浏览器贴着输入框的果子和 `gift.count` 属于本机显示，明信片以服务端记录为准。

## 程序保底

活动示例只依赖 Python 标准库和 SQLite，负责季状态、落果账本和信件保存。标记解析、流式隐藏和待领果的交接由宿主负责。每个会话有独立账本。宿主用独立连接调用示例，`write_message` 用传入的连接写同一条消息及附件，失败时抛错，事务会一起回滚。分开的消息服务可以在此事务内写发件箱，再按季编号去重。指定旧季编号重试会读回原附件。

天数是 1 到 365 的整数。挂着或到期但还没摘下时，改期沿用原来开始时间、版本和记录，新截止落在当前时刻或之前时会说明原因。到期停止记果，有进行中或到期的一季才会生成新信。信里的半角或全角竖线和空行由程序去掉，长行每 18 字折开，保留前 5 行。整理后没有字也能寄出这季的纪念卡。天数按 UTC 实际经过的时长向上取整，最少一天，补寄算到原截止。

旧账本在首次写入的事务里自动加上 `moment` 列。我们存的那句话去掉换行和两端空白，最多保留 60 字。改期时 `moment` 省略或为 `None` 就沿用原句，传入新句子就替换，传入空白字符串就清空。

```py
import json, sqlite3, activity

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE mail (run TEXT PRIMARY KEY, payload TEXT)")
season = activity.hang(db, 3, moment="谁总是把门口那根绳子系得高了一点")
run = season["run"]
activity.drop(db, run, "touch-1", "mine")
activity.drop(db, run, "message-7-kiss-1", "theirs", "message-7")
print(activity.status(db)["events"])

def write_message(conn, attachment):
    conn.execute("INSERT INTO mail VALUES (?,?)",
                 (attachment["run"], json.dumps(attachment, ensure_ascii=False)))

card = activity.close(db, "灯还亮着。/我把门口那根绳子系低了一点。", write_message, run=run)
assert card == activity.close(db, "", write_message, run=run)
```

我们在 `host` 目录用 `python3 -I activity.py --selftest` 验证账本示例。

## 挂件和旧信

下方的嵌入示例用 `Mistletoe.frame`。包文件由宿主从公开静态目录无凭证读取，加载到 `sandbox="allow-scripts"` 的隔离框。设计在框里画枝叶，宿主量输入框的位置并代存这季的显示状态。错误以文字返回给宿主。宿主为每个账号、会话、季和款式版本分配独立的 `storeKey`。

我们的信件附件保存文字、数字、日期和版本号。版本号映射到宿主保存的包和设计文件。重开时，封贴和纪念卡用原版本在隔离框里渲染，信件字段以普通数据传入。下例的 `button` 是消息中的来信按钮。

```js
await Mistletoe.frameEnvelope(button, {
  kit: editionDirectory,
  design: null,
  record: attachment.record,
  story: {...attachment.story, to: recipientName, from: senderName},
  onError: message => console.warn(message)
});
```

## 装进现有网页

我们的画稿放在包根目录。下面的相对路径以页面位于包根目录为准。页面在别处时，脚本地址指向 `engine/frame.js`，`kit` 指向含 `my-design.js` 的包根目录。省略 `kit` 时从脚本的上一级目录定位。宿主用文本传画稿，不用 script 标签执行外部设计。

我们的宿主页只载入 `engine/frame.js`。示例放在包目录，聊天容器有定位和可见尺寸，`composer` 指向真正的输入框。[host-demo.html](host-demo.html) 把这些接到一段示例聊天中。

```html
<!doctype html>
<html lang="zh">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>冬日聊天</title>
<div id="chat" style="position:relative;height:90vh">
  <textarea id="input" aria-label="消息" style="position:absolute;inset:auto 16px 20px;height:86px;border-radius:24px"></textarea>
</div>
<script src="engine/frame.js"></script>
<script type="module">
const gift = await Mistletoe.frame({
  kit: './', design: null,
  root: document.querySelector('#chat'),
  composer: document.querySelector('#input'),
  top: 40, storeKey: 'example.room1.run1.winter-1',
  onDrop(event) { console.log(event.source, event.id) },
  onError(message) { console.warn(message) }
});
</script>
</html>
```

`design: null` 使用包内的 my-design.js，也可以传一段设计源码文本。包目录使用 HTTP 或 HTTPS。同源静态目录可以直接读取，跨域目录由静态服务给出 CORS 许可。空白可点穿，按钮和链接保持原操作。`touch: false` 时只有宿主显式发起的事件落果。

隔离接法不做聊天气泡遮挡。手指摸到雪上的果子时，挂件会把果子往反方向推开并接住这次手势。点在输入框的空白处时，输入框照常聚焦。手机倾斜由宿主在用户点按时调用 `gift.enableTilt()` 开启，外层转发设备方向，iOS 在这次调用里请求权限。

| 调用 | 约定 |
| --- | --- |
| `await gift.invite()` | 发生一次手碰，生成独立事件。 |
| `await gift.kiss({id:'m27-1', heavy:true})` | 播放一个新吻，有铃铛的款式可以同时响铃。历史、空 id 和已经接收的 id 返回 false。 |
| `await gift.ring()` | 单独摇铃，可从 onRing 接声音。 |
| `gift.count` 和 `gift.onBranch` | 本机当前计数和枝上余量，随框内状态更新。 |
| `gift.resize()` | 尺寸变化自动处理。输入框仅移动位置时可显式调用。 |
| `await gift.destroy()` | 离开会话或切换活动时卸载。 |

`onRing({reason})` 的原因有 `heavy`、`ring`、`kiss` 和 `touch`，宿主可以据此决定哪些摇铃出声。

没有 `storeKey` 时保存在内存。我们的宿主给每个账号、会话、季和设计版本分配不同的键，由宿主浏览器代存果堆和计数。刷新后可以接着看，同一存档键的多个标签页不互相同步。信件和双方记录由聊天服务按上面的记账约定保存。

## 本机验收

我们用根目录的静态服务打开 [聊天演示](host-demo.html)。页面按文本读取当前 `../my-design.js`，不内置示范。刷新后只显示当前版本，不写聊天数据库。枝叶、按钮或输入框都可以点。我们在 `host` 目录运行 `python3 -I activity.py --demo`，把一季从挂上走到季末寄信。输出就是[收信页](letter.html)读的 `demo-letter.json`。

默认挂件尺寸上限为 148 × 118 CSS px。`scale` 和 `fitScale` 都受这个上限约束。`proof:true` 时，`gift.inspect().size` 返回聊天外框、缩放系数和独立小件尺寸。`detail:true` 只用于放大预览，聊天接入保留默认值。纪念卡的版面独立计算。

旧消息指向更早的包时，我们保留那一版原有的文件布局、设计和桥接脚本。新布局的 `kit` 目录与旧布局不能交叉加载。我们单独部署静态目录时，目录里只有要公开的文件，会话数据库和配置留在外面。
