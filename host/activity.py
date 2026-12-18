"""Small SQLite season ledger for a host. See HOST.md for the integration."""
from contextlib import closing, contextmanager
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import sqlite3
from tempfile import TemporaryDirectory
import unittest
from uuid import uuid4


# Quoted agreement in HOST.md, without Markdown formatting.
AGREEMENT = """【槲寄生下的约定】
这一季里，你们的头顶挂着一束槲寄生。在它下面，谁都可以向对方讨一个不能拒绝的吻。

当你在回复里对对方说想亲他、向他索吻，或已经吻了他，一颗果子便会随之落下。吻得很重、很久的时候，铃铛也会响。

对方也可以亲手摇落果子，向你讨吻。这时果子已经落过了，记得还他那个吻。

平常尽管聊你们自己的事情，可以一直忘记头顶还有这束槲寄生。

用法：果子要落时，在回复最后一行写 ⟦mistletoe|kiss⟧；很重、很久的吻写 ⟦mistletoe|kiss|heavy⟧。收到「〔槲寄生〕对方摇落了 N 枚果子」时果子已落，不用再写；还他的吻很重、很久时写 ⟦mistletoe|ring⟧，只响铃。这一行对方看不见。"""


@contextmanager
def transaction(db):
    if db.in_transaction:
        raise ValueError("槲寄生账本使用独立事务")
    db.execute("BEGIN IMMEDIATE")
    try:
        db.execute("""CREATE TABLE IF NOT EXISTS sprig_runs (
            id TEXT PRIMARY KEY, edition TEXT, start TEXT, until_at TEXT, card TEXT, moment TEXT)""")
        if not any(column[1] == "moment" for column in db.execute("PRAGMA table_info(sprig_runs)")):
            db.execute("ALTER TABLE sprig_runs ADD COLUMN moment TEXT")
        db.execute("""CREATE TABLE IF NOT EXISTS sprig_events (
            run TEXT, event TEXT, side TEXT, ts TEXT, ref TEXT,
            PRIMARY KEY (run,event))""")
        yield
        db.commit()
    except BaseException:
        db.rollback()
        raise


def utc_time(at=None):
    at = datetime.now(timezone.utc) if at is None else at
    if at.utcoffset() is None:
        raise ValueError("活动时间需要时区")
    return at.astimezone(timezone.utc)


def stamp(at):
    return at.isoformat(timespec="microseconds")


def latest(db):
    # Old ledgers remain readable before a write transaction migrates them.
    columns = {column[1] for column in db.execute("PRAGMA table_info(sprig_runs)")}
    if not columns:
        return None
    # The host gives each conversation its own ledger. Row order also covers date-only starts from early versions.
    moment_column = "moment" if "moment" in columns else "NULL"
    return db.execute(f"SELECT id,edition,start,until_at,card,{moment_column} "
                      "FROM sprig_runs ORDER BY rowid DESC LIMIT 1").fetchone()


def _status(db, row, at):
    if row is None:
        return {"state": "idle", "events": [], "event_total": 0, "moment": None}
    run, edition, start, end, card, moment = row
    total, mine = db.execute(
        "SELECT COUNT(*), COUNT(CASE WHEN side='mine' THEN 1 END) FROM sprig_events WHERE run=?",
        (run,),
    ).fetchone()
    recent = db.execute(
        "SELECT event,side,ts,ref FROM sprig_events WHERE run=? ORDER BY rowid DESC LIMIT 100",
        (run,),
    ).fetchall()
    rows = [dict(id=e, side=s, time=t, ref=r) for e,s,t,r in reversed(recent)]
    state = "closed" if card else "due" if stamp(at) >= end else "active"
    return dict(state=state, run=run, edition=edition, start=start, until=end, moment=moment,
                mine=mine, theirs=total-mine, events=rows, event_total=total,
                card=json.loads(card) if card else None)


def status(db, *, at=None):
    """Read the latest season and up to 100 events in one read snapshot."""
    if db.in_transaction:
        raise ValueError("槲寄生账本使用独立事务")
    db.execute("BEGIN")
    try:
        return _status(db, latest(db), utc_time(at))
    finally:
        db.execute("ROLLBACK")


def start_time(value):
    value = datetime.fromisoformat(value)
    # In early versions, the start was stored as a date, without the time of day.
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value


def hang(db, days, *, edition="winter-1", moment=None, at=None):
    """Hang a season or change its end relative to its original start."""
    if type(days) is not int or not 1 <= days <= 365:
        raise ValueError("天数范围是 1 到 365 的整数")
    replace_moment = moment is not None
    if replace_moment:
        if not isinstance(moment, str):
            raise ValueError("那件小事需要用文字记录")
        moment = "".join(moment.splitlines()).strip()[:60].rstrip() or None
    with transaction(db):
        at = utc_time(at)
        current = latest(db)
        created = current is None or current[4] is not None
        if created:
            run = uuid4().hex
            end = at + timedelta(days=days)
            db.execute("INSERT INTO sprig_runs (id,edition,start,until_at,moment) VALUES (?,?,?,?,?)",
                       (run, edition, stamp(at), stamp(end), moment))
        else:
            run, _, start, _, _, previous_moment = current
            end = start_time(start) + timedelta(days=days)
            if end <= at:
                raise ValueError("从挂上的时间算，结束时间会落在现在或更早")
            db.execute("UPDATE sprig_runs SET until_at=?, moment=? WHERE id=?",
                       (stamp(end), moment if replace_moment else previous_moment, run))
        result = _status(db, latest(db), at)
        if created:
            result["notice"] = notice(result, just_hung=True)
        return result


def drop(db, run, event, side, ref=None, *, at=None):
    """Record an authenticated event once. Retries and echoes share an ID."""
    if not isinstance(event, str) or not event.strip() or side not in ("mine", "theirs"):
        raise ValueError("落果记录需要事件编号和发起方")
    with transaction(db):
        ts = stamp(utc_time(at))
        return bool(db.execute("""INSERT OR IGNORE INTO sprig_events
            SELECT id,?,?,?,? FROM sprig_runs WHERE id=? AND card IS NULL AND until_at>?""",
                               (event, side, ts, ref, run, ts)).rowcount)


def letter_lines(note):
    lines = note.split("/") if isinstance(note, str) else note if isinstance(note, (list, tuple)) else ()
    result = []
    for line in lines:
        if not isinstance(line, str):
            continue
        for part in line.replace("|", "").replace("｜", "").splitlines():
            part = part.strip()
            for offset in range(0, len(part), 18):
                chunk = part[offset:offset+18].strip()
                if chunk:
                    result.append(chunk)
                if len(result) == 5:
                    return result
    return result


def close(db, note, write_message, *, run=None, at=None):
    """Save the letter and end the season in the same transaction."""
    with transaction(db):
        explicit_run = run is not None
        current = latest(db) if not explicit_run else db.execute(
            "SELECT id,edition,start,until_at,card,moment FROM sprig_runs WHERE id=?", (run,)).fetchone()
        if current is None:
            return None
        run, edition, start, end, card, _ = current
        if card:
            # An explicit original run makes a retry idempotent across seasons.
            return json.loads(card) if explicit_run else None
        at = utc_time(at)
        began = start_time(start)
        ended = max(began, min(at, datetime.fromisoformat(end)))
        elapsed = ended - began
        days = max(1, elapsed.days + int(bool(elapsed.seconds or elapsed.microseconds)))
        result = _status(db, current, at)
        data = dict(type="mistletoe_card", run=run, edition=edition,
                    story={"note": letter_lines(note)},
                    record=dict(start=began.date().isoformat(), end=ended.date().isoformat(),
                                days=days, mine=result["mine"], theirs=result["theirs"]))
        encoded = json.dumps(data, ensure_ascii=False)
        db.execute("UPDATE sprig_runs SET card=? WHERE id=? AND card IS NULL", (encoded, run))
        write_message(db, json.loads(encoded))
        return data


def notice(result, *, first_in_window=False, just_hung=False):
    """Sample text for the host to show the model alongside its action definitions."""
    state = result["state"]
    if state == "idle":
        return "有了想一起挂槲寄生的念头，可以商量挂几天。" if first_in_window else ""
    if state == "closed":
        return "上一季已摘下，信也寄出了。想再挂时可以商量开新一季。" if first_in_window else ""

    actions = ("槲寄生下，手碰或一个新吻都会落一颗果。对方手碰时果子已经落下，"
               "回吻可以只摇铃。挂上可以开季或改天数。挂上时可以把动笔前写下的那件小事一起交给宿主，到期时它会跟着提示回来。"
               "看记录会列出双方落果的时间。"
               "摘下时，在回复末尾单独写一行 ⟦mistletoe|close|note=第一行/第二行⟧，note 里就是信，用 / 分行，最多五行，随这条消息寄出。")
    introduction = AGREEMENT + "\n\n" + actions
    if just_hung:
        return introduction
    counts = f"双方落果 {result['mine']} / {result['theirs']} 颗。"
    if state == "due":
        summary = ("这一季已到期，不再落果。这次回复时摘下它，给对方写一封信。"
                   "信就写在末尾摘下那一行的 note 里，会印在纪念卡背面；挂了几天、各落了几颗，卡上已经印好，信里不用再写。")
        moment = result.get("moment")
        if moment:
            summary += f"挂上时写下的那件小事：「{moment}」。"
    else:
        summary = f"挂到 {result['until']}。"
    return (introduction + "\n" if first_in_window else "") + summary + counts


_REPLY_ACTION = re.compile(r"⟦mistletoe\|(?:(kiss)(\|heavy)?|(ring)|close\|note=([^⟦⟧]*))⟧")


def reply_actions(text):
    """Read consecutive standalone markers at the end of a reply."""
    lines = text.rstrip().splitlines(keepends=True)
    actions = []
    while lines:
        match = _REPLY_ACTION.fullmatch(lines[-1].strip())
        if match is None:
            break
        kiss, heavy, ring, note = match.groups()
        if kiss:
            actions.append({"act": "kiss", "heavy": bool(heavy)})
        elif ring:
            actions.append({"act": "ring"})
        else:
            actions.append({"act": "close", "note": note})
        lines.pop()
    actions.reverse()
    return "".join(lines).rstrip(), actions


def demo_season():
    """Run a fictional three-day season and return the closing chat message."""
    start = datetime(2026, 12, 14, 13, tzinfo=timezone.utc)
    moment = "谁总是把门口那根绳子系得高了一点"
    replies = (
        "这个吻还你。\n⟦mistletoe|ring⟧",
        "想亲你一下。\n⟦mistletoe|kiss⟧",
        "再亲一下。\n⟦mistletoe|kiss|heavy⟧\n⟦mistletoe|kiss⟧",
    )
    reply = (
        "好。\n"
        "等一下，还有封信没给你。\n"
        "⟦mistletoe|close|note=把绳子拆下来才发现，/你在门框上画了两条线。/矮一点的那条，/刚好是我踮脚的高度。⟧"
    )

    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE mail (run TEXT PRIMARY KEY, body TEXT, attachment TEXT)")
        run = hang(db, 3, moment=moment, at=start)["run"]
        for number in (1, 2):
            drop(db, run, f"touch-{number}", "mine", at=start + timedelta(minutes=number))

        for number, message in enumerate(replies, 1):
            message_id = f"message-{number}"
            at = start + timedelta(hours=18 * number)
            _, actions = reply_actions(message)
            for index, action in enumerate(actions, 1):
                # A ring on its own does not add a season event.
                if action["act"] == "kiss":
                    drop(db, run, f"{message_id}-{index}", "theirs", message_id, at=at)

        due = start + timedelta(days=3, minutes=1)
        due_notice = notice(status(db, at=due), first_in_window=False)
        if "信就写在末尾摘下那一行的 note 里" not in due_notice:
            raise RuntimeError("示例季末缺少写信提示")
        if moment not in due_notice:
            raise RuntimeError("示例季末缺少挂上时写下的那件小事")
        visible, (action,) = reply_actions(reply)

        def write_message(conn, attachment):
            conn.execute("INSERT INTO mail VALUES (?,?,?)",
                         (attachment["run"], visible, json.dumps(attachment, ensure_ascii=False)))

        attachment = close(db, action["note"], write_message, run=run, at=due)
    return {"reply": reply, "visible": visible, "attachment": {**attachment, "run": "demo"}}


class SelfTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("CREATE TABLE mail (run TEXT PRIMARY KEY, payload TEXT)")
        self.at = datetime(2026, 12, 14, 23, tzinfo=timezone.utc)

    def write(self, db, data):
        db.execute("INSERT INTO mail VALUES (?,?)", (data["run"], json.dumps(data)))

    def test_days_and_reschedule(self):
        for days in (0, 366, True, 2.5, "3"):
            with self.assertRaisesRegex(ValueError, "1 到 365"):
                hang(self.db, days, at=self.at)
        initial = hang(self.db, 1, at=self.at)
        changed = hang(self.db, 365, at=self.at+timedelta(hours=2), edition="other")
        self.assertEqual((changed["run"], changed["start"], changed["edition"]),
                         (initial["run"], initial["start"], initial["edition"]))
        self.assertEqual(changed["until"], stamp(self.at+timedelta(days=365)))
        with self.assertRaisesRegex(ValueError, "现在或更早"):
            hang(self.db, 1, at=self.at+timedelta(days=1))
        self.assertEqual(status(self.db, at=self.at)["until"], changed["until"])

    def test_moment_saved_preserved_replaced_and_cleared(self):
        initial = hang(self.db, 1, moment="  门口\r\n那根绳子  ", at=self.at)
        self.assertEqual(initial["moment"], "门口那根绳子")
        self.assertEqual(status(self.db, at=self.at)["moment"], initial["moment"])
        changed = hang(self.db, 2, at=self.at)
        self.assertEqual((changed["run"], changed["moment"]), (initial["run"], initial["moment"]))
        changed = hang(self.db, 3, moment="雪" * 61, at=self.at)
        self.assertEqual((changed["run"], changed["moment"]), (initial["run"], "雪" * 60))
        self.assertEqual(status(self.db, at=self.at)["moment"], "雪" * 60)
        self.assertIsNone(hang(self.db, 4, moment=" \n\t ", at=self.at)["moment"])
        self.assertIsNone(status(self.db, at=self.at)["moment"])

    def test_moment_rejects_non_text(self):
        for moment in (1, True, b"snow", ["雪"], {"text": "雪"}):
            with self.subTest(moment=moment), self.assertRaises(ValueError):
                hang(self.db, 1, moment=moment, at=self.at)

    def test_legacy_ledger_migrates_moment_with_season_write(self):
        self.db.execute("""CREATE TABLE sprig_runs (
            id TEXT PRIMARY KEY, edition TEXT, start TEXT, until_at TEXT, card TEXT)""")
        self.db.execute("""CREATE TABLE sprig_events (
            run TEXT, event TEXT, side TEXT, ts TEXT, ref TEXT,
            PRIMARY KEY (run,event))""")
        self.db.execute("INSERT INTO sprig_runs VALUES (?,?,?,?,NULL)", (
            "old", "winter-1", self.at.date().isoformat(), stamp(self.at + timedelta(days=2)),
        ))
        self.db.execute("INSERT INTO sprig_events VALUES (?,?,?,?,?)",
                        ("old", "old-event", "mine", stamp(self.at), None))
        self.db.commit()
        initial = status(self.db, at=self.at)
        self.assertEqual((initial["run"], initial["mine"], initial["moment"]), ("old", 1, None))

        with self.assertRaisesRegex(ValueError, "现在或更早"):
            hang(self.db, 1, moment="太晚了", at=self.at + timedelta(days=1))
        self.assertNotIn("moment", [column[1] for column in self.db.execute("PRAGMA table_info(sprig_runs)")])

        changed = hang(self.db, 3, moment="原来的绳子", at=self.at)
        self.assertEqual((changed["run"], changed["start"], changed["events"]),
                         (initial["run"], initial["start"], initial["events"]))
        self.assertEqual(changed["until"], stamp(start_time(initial["start"]) + timedelta(days=3)))
        self.assertEqual(status(self.db, at=self.at)["moment"], "原来的绳子")
        self.assertEqual(self.db.execute("SELECT moment FROM sprig_runs WHERE id='old'").fetchone(),
                         ("原来的绳子",))

    def test_drop_dedup_and_expiry(self):
        run = hang(self.db, 1, at=self.at)["run"]
        self.assertTrue(drop(self.db, run, "one", "mine", at=self.at))
        self.assertFalse(drop(self.db, run, "one", "theirs", at=self.at))
        self.assertTrue(drop(self.db, run, "two", "theirs", "message", at=self.at))
        due = self.at+timedelta(days=1)
        self.assertFalse(drop(self.db, run, "three", "mine", at=due))
        result = status(self.db, at=due)
        self.assertEqual((result["state"], result["mine"], result["theirs"]), ("due", 1, 1))
        self.assertEqual([event["id"] for event in result["events"]], ["one", "two"])

    def test_status_reads_committed_snapshot_while_writer_holds_lock(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path = Path(folder.name) / "ledger.sqlite3"
        writer = sqlite3.connect(path, timeout=0)
        self.addCleanup(writer.close)
        writer.execute("PRAGMA journal_mode=WAL")
        reader = sqlite3.connect(path, timeout=0)
        self.addCleanup(reader.close)
        run = hang(writer, 2, at=self.at)["run"]
        self.assertTrue(drop(writer, run, "one", "mine", at=self.at))
        writer.execute("BEGIN IMMEDIATE")
        writer.execute("UPDATE sprig_events SET side='theirs'")
        result = status(reader, at=self.at)
        self.assertEqual((result["mine"], result["theirs"], result["event_total"]), (1, 0, 1))
        self.assertTrue(writer.in_transaction)
        self.assertFalse(reader.in_transaction)

    def test_status_limits_timeline_but_counts_entire_season(self):
        run = hang(self.db, 2, at=self.at)["run"]
        for i in range(103):
            self.assertTrue(drop(self.db, run, str(i), "mine" if i % 2 else "theirs", at=self.at))
        result = status(self.db, at=self.at)
        self.assertEqual((result["mine"], result["theirs"], result["event_total"]), (51, 52, 103))
        self.assertEqual([event["id"] for event in result["events"]], [str(i) for i in range(3, 103)])

    def test_one_letter_and_new_season(self):
        self.assertIsNone(close(self.db, "空", self.write, at=self.at))
        run = hang(self.db, 1, at=self.at)["run"]
        card = close(self.db, "旧信", self.write, at=self.at)
        self.assertIsNone(close(self.db, "重复", self.write, at=self.at))
        self.assertFalse(drop(self.db, run, "after", "mine", at=self.at))
        self.assertNotEqual(hang(self.db, 1, at=self.at)["run"], run)
        self.assertEqual(close(self.db, "重复", self.write, run=run, at=self.at), card)
        self.assertIsNone(close(self.db, "未知", self.write, run="other", at=self.at))
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM mail").fetchone()[0], 1)

    def test_writer_rolls_back_both_changes(self):
        run = hang(self.db, 1, at=self.at)["run"]
        def fail(db, data):
            self.write(db, data)
            raise RuntimeError("write failed")
        with self.assertRaises(RuntimeError):
            close(self.db, "", fail, at=self.at)
        self.assertEqual(status(self.db, at=self.at)["state"], "active")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM mail").fetchone()[0], 0)
        card = close(self.db, "", self.write, run=run, at=self.at)
        self.assertEqual(card["story"]["note"], [])

    def test_note_and_elapsed_days(self):
        hang(self.db, 3, at=self.at)
        note = "|｜\n/" + "长"*22 + "/ 甲/乙/丙/丁"
        card = close(self.db, note, self.write, at=self.at+timedelta(days=1, seconds=1))
        self.assertEqual(card["story"]["note"], ["长"*18, "长"*4, "甲", "乙", "丙"])
        self.assertEqual(card["record"]["days"], 2)
        hang(self.db, 3, at=self.at)
        self.assertEqual(close(self.db, [], self.write, at=self.at)["record"]["days"], 1)
        hang(self.db, 3, at=self.at)
        record = close(self.db, None, self.write, at=self.at+timedelta(days=5))["record"]
        self.assertEqual((record["days"], record["end"]), (3, "2026-12-17"))
        hang(self.db, 3, at=self.at)
        record = close(self.db, "跨午夜", self.write, at=self.at+timedelta(hours=2))["record"]
        self.assertEqual((record["days"], record["end"]), (1, "2026-12-15"))

    def test_notice_per_state(self):
        idle = status(self.db, at=self.at)
        self.assertFalse(notice(idle))
        self.assertIn("商量", notice(idle, first_in_window=True))
        started = hang(self.db, 1, at=self.at)
        self.assertIn("⟦mistletoe|close", started["notice"])
        for action in ("挂上", "看记录", "摘下"):
            self.assertIn(action, started["notice"])
        due = status(self.db, at=self.at+timedelta(days=1))
        for result in (started, due):
            first = notice(result, first_in_window=True)
            self.assertIn("⟦mistletoe|kiss⟧", first)
            self.assertEqual(first, started["notice"] + "\n" + notice(result))
        self.assertIn("⟦mistletoe|kiss⟧", started["notice"])
        self.assertEqual(len(notice(started).splitlines()), 1)
        self.assertIn("不再落果", notice(due))
        self.assertIn("这次回复时摘下它，给对方写一封信。信就写在末尾摘下那一行的 note 里，"
                      "会印在纪念卡背面；挂了几天、各落了几颗，卡上已经印好，信里不用再写。", notice(due))
        for first in (False, True):
            self.assertNotIn("挂上时写下的那件小事：", notice(due, first_in_window=first))
        close(self.db, [], self.write, at=self.at)
        closed = status(self.db, at=self.at)
        self.assertIn("再挂", notice(closed, first_in_window=True))
        self.assertFalse(notice(closed))

    def test_due_notice_brings_back_moment(self):
        moment = "门口那根绳子系高了"
        started = hang(self.db, 1, moment=moment, at=self.at)
        self.assertNotIn(moment, notice(started, first_in_window=True))
        due = status(self.db, at=self.at + timedelta(days=1))
        for first in (False, True):
            with self.subTest(first_in_window=first):
                self.assertTrue(notice(due, first_in_window=first).endswith(
                    f"信里不用再写。挂上时写下的那件小事：「{moment}」。双方落果 0 / 0 颗。"))

    def test_notice_matches_host_agreement(self):
        host = Path(__file__).with_name("HOST.md").read_text(encoding="utf-8")
        quote = host.split("## 我们家的约定\n", 1)[1].split("\n## ", 1)[0]
        agreement = "\n".join(line[1:].removeprefix(" ").replace("`", "")
                              for line in quote.splitlines() if line.startswith(">"))
        self.assertEqual(AGREEMENT, agreement)

    def test_reply_actions_at_tail(self):
        self.assertEqual(reply_actions("正文\r\n  ⟦mistletoe|kiss⟧  \r\n\t\r\n"),
                         ("正文", [{"act": "kiss", "heavy": False}]))

    def test_reply_actions_keeps_middle_and_invalid_markers(self):
        middle = "一\r\n⟦mistletoe|kiss⟧\r\n二"
        for text in (middle, "一\n⟦mistletoe|kiss", "一\n⟦mistletoe|close|note=跨\n行⟧",
                     "一\n⟦mistletoe|close|note=⟦引用⟧⟧"):
            with self.subTest(text=text):
                self.assertEqual(reply_actions(text), (text, []))

    def test_reply_actions_keeps_inline_marker(self):
        text = "正文 ⟦mistletoe|ring⟧"
        self.assertEqual(reply_actions(text), (text, []))

    def test_reply_actions_contiguous_tail_in_order(self):
        visible = "正文\n⟦mistletoe|kiss⟧"
        text = visible + "\n\n⟦mistletoe|kiss|heavy⟧\n⟦mistletoe|ring⟧\n⟦mistletoe|close|note=甲/乙⟧"
        self.assertEqual(reply_actions(text), (visible, [
            {"act": "kiss", "heavy": True}, {"act": "ring"}, {"act": "close", "note": "甲/乙"},
        ]))

    def test_reply_actions_allows_empty_note(self):
        self.assertEqual(reply_actions("⟦mistletoe|close|note=⟧"),
                         ("", [{"act": "close", "note": ""}]))

    def test_demo_season(self):
        result = demo_season()
        self.assertEqual(result["visible"], "好。\n等一下，还有封信没给你。")
        card = result["attachment"]
        self.assertEqual((card["type"], card["run"]), ("mistletoe_card", "demo"))
        self.assertEqual(card["record"], {
            "start": "2026-12-14", "end": "2026-12-17", "days": 3, "mine": 2, "theirs": 3,
        })
        self.assertEqual(card["story"]["note"], [
            "把绳子拆下来才发现，", "你在门框上画了两条线。", "矮一点的那条，", "刚好是我踮脚的高度。",
        ])

    def test_demo_matches_committed_letter(self):
        expected = (json.dumps(demo_season(), ensure_ascii=False, indent=1) + "\n").encode("utf-8")
        self.assertEqual(Path(__file__).with_name("demo-letter.json").read_bytes(), expected)


if __name__ == "__main__":
    import sys
    if sys.argv[1:] == ["--selftest"]:
        unittest.main(argv=[sys.argv[0]], verbosity=2)
    elif sys.argv[1:] == ["--demo"]:
        print(json.dumps(demo_season(), ensure_ascii=False, indent=1))
    else:
        raise SystemExit("python3 -I activity.py --selftest\npython3 -I activity.py --demo")
