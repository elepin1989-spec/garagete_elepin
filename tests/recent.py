"""Run against a local static server on port 8728."""
import shutil
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    p=browser.new_page(viewport=dict(width=1440,height=820))
    p.route('https://**',lambda r:r.abort())
    p.add_init_script("localStorage.setItem('gt-analytics-consent-v2','no')")
    p.set_default_timeout(4000)
    def go(path):
        p.goto('http://localhost:8728/'+path,wait_until='domcontentloaded')
    h=p.locator('gt-recent')
    go('hunter/hawkeye-elite.html')
    p.wait_for_function("localStorage.getItem('gt-recent-v1')")
    assert not h.count()
    go('ceegos/l-2040.html')
    h.wait_for()
    assert h.locator('a').first.get_attribute('href')=='/hunter/hawkeye-elite.html'
    go('ro/hunter/hawkeye-elite.html')
    expect(h.locator('a')).to_have_count(1)
    assert h.locator('a').first.get_attribute('href')=='/ro/ceegos/l-2040.html'
    for model in ['mzb/fl-50','maha/p864','yokistar/ojade-o']:
        go(model+'.html')
        h.wait_for()
    go('')
    expect(h.locator('a')).to_have_count(4)
    assert 'Ojade' in h.locator('b').first.inner_text()
    h.locator('.more').click()
    expect(h.locator('a')).to_have_count(5)
    print(h.evaluate('e=>[e.offsetWidth,e.parentNode.id,e.offsetHeight]'))
    p.set_viewport_size(dict(width=360,height=800))
    go('ro/')
    h.wait_for()
    assert h.evaluate('e=>e.scrollWidth<=e.offsetWidth')
    h.locator('[data-cart-id]').first.click()
    p.locator('#back').click()
    p.evaluate("localStorage.setItem('gt-saved-v1',JSON.stringify(['maha/p864.html']))")
    h.locator('.clear').click()
    p.reload()
    p.locator('.basket').wait_for()
    assert not h.count()
    assert p.locator('.basket span').inner_text()=='1'
    assert p.locator('.saved').first.inner_text()=='1'
    print('OK')
