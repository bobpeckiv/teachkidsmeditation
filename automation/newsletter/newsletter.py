"""Twice-a-week tips for teachers, counselors and parents, run by GitHub Actions.

Everyone starts at week 1 on the first Tuesday after they sign up, then gets a
Tuesday and a Friday email. Weeks 1 to 8 are written for teachers, counselors or
parents. After that everybody shares the "bank" emails. Kit's free plan has no
sequences, so on each sending day this works out which email each person is due,
tags the people due the same email, and schedules a broadcast to that tag.

The signup form tags people Teacher, Counselor or Parent. Subjects and previews
live in emails.json, and bodies in emails/<audience>-<week>-<day>.html or
emails/bank-<week>-<day>.html. Links in the bodies are names like {{cards}}, and
links.json says where each name goes, so moving a product is a one-line change.

One-time emails for a special date are in specials.json. Each goes out on its date
as an extra, on top of the weekly ones, to everybody with that audience's tag.
"""
import html, json, os, re, sys, time
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from welcome import call, pages, tag_id

AUDIENCES = {"teachers": 27894277, "counselors": 27894288, "parents": 27894296}  # tags set by Kit form 10387690
TUESDAY, FRIDAY = 1, 4
CENTRAL = ZoneInfo("America/Chicago")
DRY = "--dry-run" in sys.argv
ART = os.environ.get("ART") or "https://teachkidsmeditation.com/email-art"  # drawn by draw_art.js
FONT = "Figtree,'Trebuchet MS',Verdana,sans-serif"


def send_day(today):
    """Today if it's a Tuesday or Friday, or yesterday to catch a missed run."""
    for d in (today, today - timedelta(days=1)):
        if d.weekday() in (TUESDAY, FRIDAY):
            return d


def send_time(now, day):
    """8:15 am Central on the day. A late job sends in 15 minutes, or next morning if it's evening."""
    now = now.astimezone(CENTRAL)
    morning = datetime(day.year, day.month, day.day, 8, 15, tzinfo=CENTRAL)
    soon = now + timedelta(minutes=15)
    if soon <= morning:
        return morning
    if 8 <= soon.hour < 18:
        return soon
    next_day = soon.date() if soon.hour < 8 else soon.date() + timedelta(days=1)
    return datetime(next_day.year, next_day.month, next_day.day, 8, 15, tzinfo=CENTRAL)


def step(joined, day):
    """Which email someone is due on a sending day, like "03-fri". None before week 1."""
    first = joined + timedelta(days=(TUESDAY - joined.weekday() - 1) % 7 + 1)
    if day < first:
        return None
    return f"{(day - first).days // 7 + 1:02d}-{'tue' if day.weekday() == TUESDAY else 'fri'}"


def local_date(stamp):
    return datetime.fromisoformat(stamp.replace("Z", "+00:00")).astimezone(CENTRAL).date()


def retag(tid, people):
    """Make the tag hold exactly these people. Past broadcasts keep their own recipients."""
    have = {s["id"] for s in pages(f"/tags/{tid}/subscribers?status=all", "subscribers")}
    for sid in have - people:
        call("DELETE", f"/tags/{tid}/subscribers/{sid}")
        time.sleep(0.6)  # Kit allows 120 requests a minute
    for sid in people - have:
        call("POST", f"/tags/{tid}/subscribers/{sid}", {})
        time.sleep(0.6)


def art(name, alt, width, style=""):
    return (f'<img src="{ART}/{name}.jpg" alt="{alt}" width="{width}" '
            f'style="display:block;border:0;width:100%;max-width:{width}px;height:auto;{style}">')


def body(key, links):
    """The email's HTML, with a painted banner on top and each {{name}} link filled in.

    A paragraph with a link gets a colored panel and a small picture, which art.json picks. Email
    apps ignore style sheets, so every style is written on its own tag."""
    def address(name):
        page, _, spot = links[name].partition("#")
        page += f"?utm_source=newsletter&utm_medium=email&utm_campaign={key}"
        return html.escape(page + (f"#{spot}" if spot else ""))

    with open(os.path.join(HERE, "art.json")) as f:
        things = json.load(f)["links"]
    with open(os.path.join(HERE, "emails", f"{key}.html")) as f:
        paragraphs = re.findall(r"<p>(.*?)</p>", f.read(), re.S)
    text = f"font-family:{FONT};font-size:18px;line-height:1.6;color:#1d2433;"

    def panel(inside, color, text):
        return ('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px"><tr>'
                f'<td style="padding:18px 20px;background:{color};border-radius:18px;{text}">{inside}</td></tr></table>')

    rows = []
    for words in paragraphs:
        names = re.findall(r"\{\{([\w-]+)\}\}", words)
        words = re.sub(r'<a href="\{\{([\w-]+)\}\}">', lambda m: f'<a href="{address(m[1])}" style="color:#2b6e53;font-weight:bold;text-decoration:underline">', words)
        if names and not words.startswith("PS"):
            picture = (f'<a href="{address(names[0])}"><img src="{ART}/thing-{things[names[0]]}.jpg" alt="" width="84" height="84" '
                       f'align="left" style="float:left;border:0;width:84px;height:84px;border-radius:14px;margin:4px 16px 6px 0"></a>')
            rows.append(panel(picture + words, "#eef6ef", text))
        elif re.fullmatch("“[^”]*”", words) and len(words) > 60:  # words to say out loud
            rows.append(panel(words, "#f1edfa", text))
        else:
            rows.append(f'<p style="margin:0 0 18px;{text}">{words}</p>')
    return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" '
        'style="max-width:600px;background:#fffdf8;border-radius:22px">'
        f'<tr><td style="background:#dcf0ee;border-radius:22px 22px 0 0">{art(key, "", 600, "border-radius:22px 22px 0 0;")}</td></tr>'
        f'<tr><td align="left" style="padding:28px 26px 6px">{"".join(rows)}</td></tr>'
        f'<tr><td>{art("hills", "", 600, "border-radius:0 0 22px 22px;")}</td></tr>'
        '</table></td></tr></table>')


def schedule(name, key, email, people, links, day, tag=None):
    """Schedule one email to these people."""
    print(f"{name}: {len(people)} people")
    if DRY or not people:
        return
    tid = tag_id(tag or f"tips-{key}")
    retag(tid, people)
    send_at = send_time(datetime.now(timezone.utc), day).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    call("POST", "/broadcasts", {
        "subject": email["subject"], "preview_text": email["preview"], "content": body(key, links),
        "description": name, "public": False,
        "published_at": send_at, "send_at": send_at, "email_address": None,
        "subscriber_filter": [{"all": [{"type": "tag", "ids": [tid]}], "any": None, "none": None}],
    })
    print(f"{name}: scheduled for {send_at}")


def late_signups(name, key, email, people, links, day):
    """People who confirmed after this email was scheduled. They get it once the main one has gone out."""
    if datetime.now(timezone.utc) < datetime(day.year, day.month, day.day, 8, 30, tzinfo=CENTRAL):
        return
    tid = tag_id(f"tips-{key}")
    late = people - {s["id"] for s in pages(f"/tags/{tid}/subscribers?status=all", "subscribers")}
    if late:
        schedule(f"{name} late", key, email, late, links, day, tag=f"tips-{key}-late")
        if not DRY:
            for sid in late:
                call("POST", f"/tags/{tid}/subscribers/{sid}", {})
                time.sleep(0.6)


def specials(today, done, links):
    """One-time emails due today, or up to three days ago to catch a missed run.

    Someone with two tags gets only the first one listed for that date."""
    with open(os.path.join(HERE, "specials.json")) as f:
        listed = json.load(f)
    had = defaultdict(set)
    for email in listed:
        if not timedelta(0) <= today - date.fromisoformat(email["date"]) <= timedelta(days=3):
            continue
        tag = AUDIENCES[email["audience"]]
        people = {s["id"] for s in pages(f"/tags/{tag}/subscribers?status=active", "subscribers")} - had[email["date"]]
        had[email["date"]] |= people
        name = f"Special {email['key']} {email['date']}"
        if name in done:
            print(f"{name}: already scheduled")
        else:
            schedule(name, email["key"], email, people, links, date.fromisoformat(email["date"]))


def preview(key):
    """Save one email in Kit as a draft, to look at. Nobody is sent anything."""
    with open(os.path.join(HERE, "emails.json")) as f:
        email = json.load(f)[key]
    with open(os.path.join(HERE, "links.json")) as f:
        links = json.load(f)
    call("POST", "/broadcasts", {
        "subject": email["subject"], "preview_text": email["preview"], "content": body(key, links),
        "description": f"Preview {key}", "public": False, "published_at": None, "send_at": None, "email_address": None})
    print(f"Saved a draft of {key}")


def main():
    if os.environ.get("PREVIEW"):
        return preview(os.environ["PREVIEW"])
    # From noon on, work on tomorrow's emails, so a timer that runs hours late still makes 8:15.
    today = (datetime.now(timezone.utc).astimezone(CENTRAL) + timedelta(hours=12)).date()
    with open(os.path.join(HERE, "emails.json")) as f:
        emails = json.load(f)
    with open(os.path.join(HERE, "links.json")) as f:
        links = json.load(f)
    done = {b.get("description") for b in pages("/broadcasts", "broadcasts")}

    specials(today, done, links)
    day = send_day(today)
    if not day:
        print("Not a day for the weekly emails")
        return

    due, joined = defaultdict(set), {}
    for audience, audience_tag in AUDIENCES.items():
        for s in pages(f"/tags/{audience_tag}/subscribers?status=active", "subscribers"):
            start = local_date(s["tagged_at"])
            joined[s["id"]] = min(start, joined.get(s["id"], start))
            key = f"{audience}-{step(start, day)}"
            if key in emails:
                due[key].add(s["id"])

    # The bank is shared, so someone with two tags goes by their earliest and gets each email once.
    last_week = max(key[5:7] for key in emails if key.startswith("bank-"))
    finished = 0
    for sid, start in joined.items():
        n = step(start, day)
        if n and f"bank-{n}" in emails:
            due[f"bank-{n}"].add(sid)
        elif n and n[:2] > last_week:
            finished += 1
    if finished:
        print(f"::warning::{finished} people have had all their emails. Time to write more.")

    for key, people in sorted(due.items()):
        name = f"Tips {key} {day}"
        if name in done:
            print(f"{name}: already scheduled")
            late_signups(name, key, emails[key], people, links, day)
            continue
        schedule(name, key, emails[key], people, links, day)


if __name__ == "__main__":
    main()
