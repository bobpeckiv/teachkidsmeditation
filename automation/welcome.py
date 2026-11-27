"""Welcome series for the Take Five signup, run once a day by GitHub Actions.

Kit's free plan has no sequences, so this does the same job with the API:
for each step, find people who joined the site form N days ago, tag them,
and send a one-off broadcast to that tag. Tags from the previous day are
cleared first, so nobody gets a step twice.
"""
import json, os, sys, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

API = "https://api.kit.com/v4"
KEY = os.environ["KIT_API_KEY"]
FORM_ID = 10249374
HERE = os.path.dirname(os.path.abspath(__file__))
STEPS = [  # (day after signup, tag name, email file, subject, preview)
    (2, "welcome-step-1", "step1.html", "How to set up a calm corner (it takes ten minutes)",
     "A spot, one poster, a few cards and a timer."),
    (5, "welcome-step-2", "step2.html", "Which breath for which moment",
     "A quick guide to the five breaths on your poster."),
]
DRY = "--dry-run" in sys.argv


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"X-Kit-Api-Key": KEY, "Content-Type": "application/json",
                                          "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        print(method, path, e.code, e.read()[:300].decode(errors="ignore"))
        raise


def pages(path, key):
    after = None
    while True:
        sep = "&" if "?" in path else "?"
        q = f"{path}{sep}per_page=500" + (f"&after={after}" if after else "")
        d = call("GET", q)
        yield from d.get(key, [])
        pi = d.get("pagination", {})
        if not pi.get("has_next_page"):
            return
        after = pi.get("end_cursor")


def tag_id(name):
    for t in pages("/tags", "tags"):
        if t["name"] == name:
            return t["id"]
    return call("POST", "/tags", {"name": name})["tag"]["id"]


def main():
    now = datetime.now(timezone.utc)
    for days, tag, fname, subject, preview in STEPS:
        tid = tag_id(tag)
        old = [s["id"] for s in pages(f"/tags/{tid}/subscribers", "subscribers")]
        for sid in old:
            if not DRY:
                call("DELETE", f"/tags/{tid}/subscribers/{sid}")
        day = (now - timedelta(days=days)).date()
        lo, hi = day - timedelta(days=1), day + timedelta(days=1)
        cohort = [s for s in pages(f"/forms/{FORM_ID}/subscribers?status=active&added_after={lo}&added_before={hi}",
                                   "subscribers")
                  if (s.get("added_at") or s.get("created_at") or "")[:10] == day.isoformat()]
        print(f"{tag}: cleared {len(old)}, cohort {len(cohort)}")
        if not cohort or DRY:
            continue
        for s in cohort:
            call("POST", f"/tags/{tid}/subscribers/{s['id']}", {})
        html = open(os.path.join(HERE, "emails", fname)).read()
        send_at = (now + timedelta(minutes=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
        call("POST", "/broadcasts", {
            "subject": subject, "preview_text": preview, "content": html,
            "description": f"Welcome {tag} {now:%Y-%m-%d}", "public": False,
            "published_at": send_at, "send_at": send_at, "email_address": None,
            "subscriber_filter": [{"all": [{"type": "tag", "ids": [tid]}], "any": None, "none": None}],
        })
        print(f"{tag}: broadcast scheduled for {send_at}")


if __name__ == "__main__":
    main()
