"""Sends changed pages to IndexNow. Run by hand, it sends every page in the sitemap."""
import json, os, re, subprocess, time, urllib.request

HOST = "teachkidsmeditation.com"
key, before = os.environ["KEY"], os.environ.get("BEFORE", "")
urls = re.findall(r"<loc>(.*?)</loc>", open("sitemap.xml").read())
if before.strip("0"):
    changed = subprocess.check_output(["git", "diff", "--name-only", before, "HEAD"], text=True).split()
    live = {f"https://{HOST}/{f[:-len('index.html')]}" for f in changed if f.endswith("index.html")}
    urls = [u for u in urls if u in live]
if not urls:
    raise SystemExit("No listed pages changed.")
time.sleep(180)  # GitHub Pages needs a couple of minutes to publish
body = json.dumps({"host": HOST, "key": key, "keyLocation": f"https://{HOST}/{key}.txt", "urlList": urls})
req = urllib.request.Request("https://api.indexnow.org/indexnow", body.encode(),
                             {"Content-Type": "application/json; charset=utf-8"})
with urllib.request.urlopen(req, timeout=60) as r:
    print(r.status, "sent", len(urls), "pages")
