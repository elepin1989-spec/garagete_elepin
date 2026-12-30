"""Run against a local static server on port 8728."""
import shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    for lang,width in [('',1440),('ro/',360)]:
        p=browser.new_page(viewport=dict(width=width,height=810))
        p.route('https://**',lambda r:r.abort())
        p.add_init_script("localStorage.setItem('gt-analytics-consent-v2','no')")
        p.set_default_timeout(3500)
        p.goto('http://localhost:8728/'+lang+'index.html#equipment')
        q=p.locator('#gt-query')
        results=p.locator('#gt-results')
        q.fill('L2040')
        results.locator('img').first.wait_for()
        assert results.locator('a').first.get_attribute('href')=='ceegos/l-2040.html'
        assert results.evaluate('e=>e.getBoundingClientRect().right<=innerWidth+1')
        q.press('ArrowDown')
        q.press('ArrowDown')
        assert q.get_attribute('aria-activedescendant')=='gt-hit-1'
        q.press('Escape')
        assert results.is_hidden()
        q.fill('notamatch9999')
        assert not results.locator('a').count()
        q.fill('geometrie roti' if lang else 'подъемник')
        assert results.locator('a').count()
        q.fill('хантер elite')
        assert 'HawkEye Lite' not in results.inner_text()
        q.fill('CEEGOS')
        for _ in range(14):q.press('ArrowDown')
        assert q.get_attribute('aria-activedescendant')=='gt-hit-13'
        q.fill('HawkEye Elite')
        q.press('Enter')
        p.wait_for_url('**/'+lang+'hunter/hawkeye-elite.html')
        print(width,'OK')
