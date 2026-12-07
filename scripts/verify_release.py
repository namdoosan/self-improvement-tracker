"""
Release check against a production build: offline launch and an axe-core
accessibility scan of every main route in light and dark mode.

Requires Python Playwright (`pip install playwright`) and Microsoft Edge.
Usage:
  npm run build
  npx vite preview --port 4318 --strictPort      (in another terminal)
  python scripts/verify_release.py
Exits with status 1 if offline launch fails or any serious/critical
accessibility violation is found.
"""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("CLARISCA_URL", "http://localhost:4318")
AXE = os.path.join(os.path.dirname(__file__), "..", "node_modules", "axe-core", "axe.min.js")
ROUTES = ["/", "/routine", "/routine/manage", "/routine/habits", "/routine/workouts", "/knowledge",
          "/knowledge/ct-facts-assumptions-inferences", "/knowledge/review-week-01", "/tech",
          "/critical-thinking", "/critical-thinking/ct-ex-cafes-and-income", "/english",
          "/english/placement", "/english/en-writing-b2-ai-code-review", "/memory", "/memory/assessment",
          "/memory/flashcards", "/journal", "/journal/mood", "/journal/focus", "/journal/distractions",
          "/vault", "/progress", "/settings", "/more"]

failures = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge")

    # Offline: one online visit installs the service worker, then the app must open without a network.
    ctx = browser.new_context()
    page = ctx.new_page()
    page.goto(BASE + "/", wait_until="networkidle")
    page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    page.reload(wait_until="networkidle")
    ctx.set_offline(True)
    for route, heading in [("/", "Dashboard"), ("/knowledge/history-mesopotamia-cities-writing", "Mesopotamia")]:
        try:
            page.goto(BASE + route, wait_until="load")
            page.get_by_role("heading", level=1, name=heading).wait_for(timeout=10000)
            print(f"offline OK: {route}")
        except Exception as error:
            failures.append(f"offline launch failed for {route}: {type(error).__name__}")
    ctx.close()

    for theme in ["light", "dark"]:
        tctx = browser.new_context(viewport={"width": 1280, "height": 900}, color_scheme=theme)
        tp = tctx.new_page()
        for route in ROUTES:
            tp.goto(BASE + route, wait_until="networkidle")
            tp.locator("h1").first.wait_for()
            tp.add_script_tag(path=AXE)
            violations = tp.evaluate("""async () => {
              const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] });
              return r.violations.filter(v => v.impact === 'serious' || v.impact === 'critical')
                .map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(' ')}`);
            }""")
            failures += [f"[{theme}] {route} {v}" for v in violations]
        tctx.close()
    browser.close()

print(f"{len(ROUTES)} routes scanned in light and dark mode.")
for failure in failures:
    print("FAIL", failure)
print("All checks passed." if not failures else f"{len(failures)} problem(s) found.")
sys.exit(1 if failures else 0)
