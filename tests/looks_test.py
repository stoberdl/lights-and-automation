"""The bar's looks (daily/scenes/looks) in a real browser, with made-up data.

    python tests/looks_test.py            all looks, in parallel
    python tests/looks_test.py glass      one look

Nothing here can touch a light, a list or a player: every /api call is answered by this file, and anything that is
not a plain read is written down instead of sent. It checks the things that would otherwise turn up weeks later:
every lesson and fact fits its card, long and missing data, day turning to night, lost files, and that each button
presses the bar's own control.
"""
import json
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8790/?view=bar"
ALL = ["glass", "hill", "windows", "pearl"]
bad = []


def check(name, good, extra=""):
    print(("  ok    " if good else "  FAIL  ") + name + (f"   {extra}" if extra and not good else ""), flush=True)
    if not good:
        bad.append(name)


def data(tasks=7, favs=4, cond="cloudy", temp=36, long=False):
    now = time.time()
    names = [("christmas", "Christmas"), ("bluesky", "Blue Sky"), ("fire", "Fire"), ("candlelight", "Candlelight"), ("rainy", "Rainy"), ("fall", "Fall"), ("ocean", "Ocean")]
    title = "Call the building office about the broken hallway light and the loose handrail" if long else "Water the plants"
    hours = [{"datetime": time.strftime("%Y-%m-%dT%H:00:00", time.localtime(now + 3600 * i)), "temperature": temp - i, "condition": cond, "precipitation_probability": 90 if long else 0} for i in range(24)]
    return {
        "/api/tasks": {"ok": True, "state": "ok", "tasks": [{"id": f"t{i}", "title": title if i % 2 == 0 else "Milk", "due": "2020-01-01" if i == 1 else None} for i in range(tasks)]},
        "/api/reminders": {"reminders": []},
        "/api/favourites": {"favourites": [n[0] for n in names[:favs]], "ok": True},
        "_cond": cond, "_temp": temp, "_hours": hours, "_names": names,
    }


class Bar:
    """One page whose reads come from the live dashboard's own answers (fetched once), with parts swapped for made-up ones."""
    saved = {}

    def __init__(self, browser, query, d, block=(), store=None):
        self.sent, self.errors, self.d, self.block = [], [], d, block
        self.ctx = browser.new_context(viewport={"width": 2560, "height": 720}, has_touch=True)
        if store:
            self.ctx.add_init_script(f"for(const [k,v] of Object.entries({json.dumps(store)})) if(!localStorage.getItem(k)) localStorage.setItem(k,v);")
        p = self.p = self.ctx.new_page()
        p.route("**/*", self.route)
        p.on("pageerror", lambda e: self.errors.append(str(e)[:200]))
        p.on("console", lambda m: self.errors.append(m.text[:200]) if m.type == "error" and m.text.startswith("look") else None)
        p.goto(BASE + query, wait_until="commit")

    def route(self, r):
        q, u = r.request, r.request.url
        path = u.split("8790", 1)[-1]
        if any(b in u for b in self.block):
            return r.fulfill(status=404, body="")
        if q.method != "GET":
            self.sent.append((q.method, path, q.post_data or ""))
            return r.fulfill(status=200, content_type="application/json", body='{"ok":true}')
        if "127.0.0.1:8790" not in u:
            return r.abort() if "fonts.g" not in u else r.continue_()
        if "/api/" not in path:
            return r.continue_()
        key = path.split("?")[0]
        if key in self.d:
            return r.fulfill(status=200, content_type="application/json", body=json.dumps(self.d[key]))
        if key not in Bar.saved:
            x = r.fetch()
            Bar.saved[key] = (x.status, x.headers.get("content-type", "application/json"), x.body())
        s, c, b = Bar.saved[key]
        r.fulfill(status=s, content_type=c, body=b)

    def ready(self):
        self.p.wait_for_function("document.documentElement.dataset.lookready", timeout=20000)
        self.p.add_style_tag(content=".w-trash{display:none!important}")
        return self

    def writes(self, skip=("/expr/test",)):
        return [s for s in self.sent if not any(k in s[1] for k in skip)]

    def close(self):
        self.ctx.close()


# Every card: inside the strip, clear of the dock, no text running out of its box or under the to-do list.
CARDS = """([kind, from, to, dock]) => { const out = [], k = document.querySelector('#lk').getBoundingClientRect().width / 2560;
  for(let d = from; d <= to; d++){ const s = startLook.show(d, kind), c = s.firstElementChild, b = c.getBoundingClientRect(); const say = m => out.push(kind + ' ' + d + ': ' + m);
    if(b.top < 4) say('taller than the strip, top ' + Math.round(b.top)); if(b.bottom > dock) say('under the dock ' + Math.round(b.bottom)); if(b.right > 2080) say('under the list');
    for(const e of s.querySelectorAll('.ct1,.ct2,.ct3')){ const r = e.getBoundingClientRect(); if(e.scrollWidth > e.clientWidth + 2) say('words cut off: ' + e.textContent); if(r.bottom > b.bottom - 4) say('words below the card: ' + e.textContent); }
    for(const g of s.querySelectorAll('svg.pic')){ const G = g.getBoundingClientRect(), R = [...g.querySelectorAll('rect')].map(r => r.getBoundingClientRect());
      for(const t of g.querySelectorAll('text')){ const r = t.getBoundingClientRect(); if(r.left < G.left - 3 || r.right > G.right + 3) say('picture words outside: ' + t.textContent); const m = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, box = R.find(z => m > z.left && m < z.right && y > z.top && y < z.bottom); if(box && t.getAttribute('text-anchor') === 'middle' && (r.left < box.left || r.right > box.right)) say('picture words wider than their box: ' + t.textContent); } }
    for(const v of s.querySelectorAll('div.pic > div')) if(v.scrollWidth > v.clientWidth + 2) say('words cut off in a box'); }
  return out; }"""


def one(look):
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=gl-egl", "--ignore-gpu-blocklist"])
        dock = {"glass": 566, "hill": 624, "windows": 618, "pearl": 604}[look]

        bar = Bar(b, f"&look={look}&lt=day&ls=1", data()).ready()
        check(f"{look}: no bubbles in the sky while it snows", bar.p.evaluate("document.documentElement.dataset.skybubbles") == "0")
        p = bar.p
        p.evaluate("document.fonts.ready")
        for kind, n in (("lesson", 120), ("question", 120), ("answer", 120), ("fact", p.evaluate("LOOK_FACTS.length"))):
            r = p.evaluate(CARDS, [kind, 1, n, dock])
            check(f"{look}: every {kind} fits ({n})", not r, f"{len(r)}: " + "; ".join(r[:6]))
        check(f"{look}: the course starts again after lesson 120", p.evaluate("startLook.show(121,'lesson').textContent === startLook.show(1,'lesson').textContent"))
        check(f"{look}: no page errors", not bar.errors, bar.errors[:3])
        bar.close()

        # buttons press the bar's own controls
        bar = Bar(b, f"&look={look}&lt=night&ls=1&media=art&lc=question", data(), store={"win-look": look}).ready()
        p = bar.p
        bar.sent.clear()
        p.evaluate("window.__hit = []; for(const s of ['#w-ask','#w-alltheme','#media-prev','#media-play','#media-next']) document.querySelector(s).addEventListener('click', e => { __hit.push(s); e.stopImmediatePropagation(); }, true)")
        for a, sel in (("ask", "#w-ask"), ("prev", "#media-prev"), ("play", "#media-play"), ("next", "#media-next")):
            p.click(f"#lk [data-a={a}]")
            check(f"{look}: {a} works", sel in p.evaluate("__hit"))
        p.click("#lk [data-a=theme]")
        p.wait_for_timeout(400)
        check(f"{look}: a theme tile sends that theme", any("theme" in w[1] or "theme" in w[2] for w in bar.writes()), bar.writes()[:3])
        bar.sent.clear()
        box = p.locator("#lk #q-master").bounding_box()
        check(f"{look}: the brightness slider is big enough to touch", box["height"] >= 60 and box["width"] >= 180, box)
        p.mouse.click(box["x"] + box["width"] * .5, box["y"] + box["height"] / 2)
        p.wait_for_timeout(900)
        v = p.evaluate("+document.querySelector('#q-master').value")
        check(f"{look}: the slider sets the lights", 35 <= v <= 65 and len(bar.writes()) > 0, (v, bar.writes()[:2]))
        bar.sent.clear()
        p.click("#lk [data-a=todo]")
        p.wait_for_timeout(300)
        check(f"{look}: ticking a to-do offers Undo", p.locator("#lk .tr_.done .un").count() == 1)
        p.click("#lk .tr_.done")
        p.wait_for_timeout(900)
        seen = [w[1].split("/")[-1] for w in bar.writes()]
        check(f"{look}: Undo puts it back on the list", p.locator("#lk .tr_.done").count() == 0 and seen[:2] == ["done", "undo"], seen)
        p.locator("#lk .slide .ct1").first.click()
        p.evaluate("startLook.show(3,'answer')")
        p.locator("#lk [data-a=gotit]").click()
        check(f"{look}: Got it is remembered", "due" in (p.evaluate("localStorage.getItem('look-learn')") or ""))
        small = p.evaluate("[...document.querySelectorAll('#lk .ui [data-a]')].filter(e => !/^(corner|wx|vol)$/.test(e.dataset.a)).map(e => [e.dataset.a, e.getBoundingClientRect()]).filter(([a, r]) => r.width && Math.min(r.width, r.height) < 54).map(([a, r]) => a + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))")
        check(f"{look}: every button is finger sized", not small, small)
        # swap looks from the star menu
        p.click("#lk [data-a=menu]")
        p.wait_for_timeout(500)
        check(f"{look}: the look menu shows five pictures", p.evaluate("[...document.querySelectorAll('#lk .menu img')].filter(i => i.complete && i.naturalWidth > 100).length") == 5)
        p.click("#lk .menu [data-look=classic]")
        try:
            p.wait_for_function("document.querySelector('#w-dock #q-master') && performance.now() > 3000", timeout=15000)
        except Exception:
            pass
        check(f"{look}: swapping back gives the original bar", p.evaluate("localStorage.getItem('win-look') === 'classic' && !document.querySelector('#lk') && !!document.querySelector('#w-dock #q-master')"))
        check(f"{look}: no page errors while pressing", not bar.errors, bar.errors[:3])
        bar.close()

        # awkward data: 40 long to-dos, seven favorites; then none of either
        for name, d in (("a lot of data", data(40, 7, long=True)), ("no data", data(0, 0))):
            bar = Bar(b, f"&look={look}&lt=day&ls=0", d).ready()
            p = bar.p
            p.wait_for_timeout(1500)
            over = p.evaluate("""() => { const B = (s) => [...document.querySelectorAll('#lk ' + s)].map(e => e.getBoundingClientRect()).filter(r => r.width); const out = [];
              const t = B('[data-a=theme]'), pl = B('[data-w=player] > *'), sl = B('#q-master'); for(const a of t){ if(a.left < 0) out.push('theme off the edge'); for(const z of pl.concat(sl)) if(a.left < z.right - 1 && a.right > z.left + 1 && a.top < z.bottom - 1 && a.bottom > z.top + 1) out.push('theme tile overlaps'); }
              const rows = B('.tr_'); if(rows.some((r, i) => i && r.top < rows[i - 1].bottom - 12)) out.push('to-do rows overlap'); return out; }""")
            check(f"{look}: {name} fits", not over and not bar.errors, (over[:3], bar.errors[:2]))
            if "lot" in name:
                n = p.locator("#lk .tr_").count()
                check(f"{look}: all 40 to-dos can be scrolled to", n == 40 and p.evaluate("(() => { const t = document.querySelector('#lk .todo'); t.scrollTop = 1e5; return t.scrollTop > 500 })()"), n)
            bar.close()

        # day turns to night while it is open; the slider must survive
        bar = Bar(b, f"&look={look}&ls=1", data()).ready()
        p = bar.p
        for mood in ("day", "night", "day"):
            p.evaluate("m => { document.documentElement.dataset.lookready = ''; S.mood = m; Object.defineProperty(S, 'mood', {get: () => m, set(){}, configurable: true}); }", mood)
            p.wait_for_timeout(1500)
        check(f"{look}: day to night and back keeps every control", p.evaluate("document.querySelectorAll('#lk #q-master').length === 1 && document.querySelector('#lk').classList.contains('night') && !document.querySelector('#lk').classList.contains('late') && !!document.querySelector('#lk [data-a=ask]')") and not bar.errors, bar.errors[:2])
        fps = p.evaluate("new Promise(r => { let n = 0, t0 = performance.now(), worst = 0, last = t0; (function f(t){ n++; worst = Math.max(worst, t - last); last = t; t - t0 < 4000 ? requestAnimationFrame(f) : r([Math.round(n / 4), Math.round(worst)]); })(t0) })")
        print(f"        {look}: {fps[0]} frames a second, longest pause {fps[1]} ms")
        bar.close()

        # lost files: the original bar must come back whole
        for name, block in (("its script", ("looks.js",)), ("the lessons", ("learn.js",)), ("its pictures", ("-blur.webp", "-sky-"))):
            bar = Bar(b, f"&look={look}", data(), block=block)
            try:
                bar.p.wait_for_function("window.startLooksDone || (!document.documentElement.classList.contains('lk') && !!document.querySelector('#w-dock #q-master') && performance.now() > 9000)", timeout=25000)
                good = bar.p.evaluate("document.querySelector('#w-dock').getBoundingClientRect().width > 300 && getComputedStyle(document.querySelector('#w-dock')).visibility === 'visible' && (!document.querySelector('#lk') || getComputedStyle(document.querySelector('#lk')).display === 'none')")
            except Exception as e:
                good = False
            check(f"{look}: without {name} the original bar comes back", good)
            bar.close()
        b.close()


if __name__ == "__main__":
    pick = [a for a in sys.argv[1:] if a in ALL]
    if len(pick) == 1:
        one(pick[0])
        print(f"{pick[0]}: {len(bad)} failed")
        sys.exit(1 if bad else 0)
    jobs = [subprocess.Popen([sys.executable, __file__, k], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for k in (pick or ALL)]
    codes = []
    for j in jobs:
        print(j.communicate()[0], end="")
        codes.append(j.returncode)
    print("looks: everything passed" if not any(codes) else "looks: FAILED")
    sys.exit(1 if any(codes) else 0)
