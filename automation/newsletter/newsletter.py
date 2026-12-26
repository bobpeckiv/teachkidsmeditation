"""Weekly tip email, run on Tuesday mornings by GitHub Actions.

Kit locks a broadcast's recipients when it is scheduled, so an email scheduled
weeks ahead would miss everyone who signs up in between. This schedules each
one the morning it goes out instead. The emails live in schedule.json and
emails/. Only people who joined through the weekly tip signup (on or after
SIGNUP_OPENED) get them; earlier signups were promised occasional news only.
"""
import json, os, sys
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from welcome import FORM_ID, call, pages, tag_id

SIGNUP_OPENED = "2026-12-27"
TAG = "weekly-tip"
DRY = "--dry-run" in sys.argv


def due(schedule, today):
    """The email dated today, or yesterday if Tuesday's run was missed."""
    for e in schedule:
        if 0 <= (today - date.fromisoformat(e["date"])).days <= 1:
            return e


def main():
    now = datetime.now(timezone.utc)
    today = now.astimezone(ZoneInfo("America/Chicago")).date()
    with open(os.path.join(HERE, "schedule.json")) as f:
        schedule = json.load(f)
    left = sum(e["date"] > today.isoformat() for e in schedule)
    print(f"{left} emails left after today")
    if left <= 2:
        print("::warning::Two or fewer weekly tips left. Time to write more.")
    email = due(schedule, today)
    if not email:
        print("Nothing due today")
        return
    name = f"Weekly tip {email['date']}"
    if any(b.get("description") == name for b in pages("/broadcasts", "broadcasts")):
        print(f"{name}: already scheduled")
        return
    readers = [s for s in pages(f"/forms/{FORM_ID}/subscribers?status=active&added_after={SIGNUP_OPENED}",
                                "subscribers")
               if (s.get("added_at") or "")[:10] >= SIGNUP_OPENED]
    print(f"{name}: {len(readers)} readers")
    if not readers or DRY:
        return
    tid = tag_id(TAG)
    for s in readers:
        call("POST", f"/tags/{tid}/subscribers/{s['id']}", {})
    with open(os.path.join(HERE, "emails", email["file"])) as f:
        html = f.read()
    send_at = (now + timedelta(minutes=15)).strftime("%Y-%m-%dT%H:%M:%SZ")
    call("POST", "/broadcasts", {
        "subject": email["subject"], "preview_text": email["preview"], "content": html,
        "description": name, "public": False,
        "published_at": send_at, "send_at": send_at, "email_address": None,
        "subscriber_filter": [{"all": [{"type": "tag", "ids": [tid]}], "any": None, "none": None}],
    })
    print(f"{name}: scheduled for {send_at}")


if __name__ == "__main__":
    main()
