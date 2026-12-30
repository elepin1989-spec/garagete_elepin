"""Run with the static site served on localhost:8728."""
from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    for lang,width in [('sto-pod-klyuch.html',1440),('ro/service-auto-la-cheie.html',360)]:
        page=browser.new_page(viewport=dict(width=width,height=860))
        page.set_default_timeout(5000)
        page.route('https://**',lambda route:route.abort())
        page.add_init_script("localStorage.setItem('gt-analytics-consent-v2','yes')")
        page.on('pageerror',lambda e:print(e))
        page.goto('http://localhost:8728/'+lang)
        cards=page.locator('[data-kit]')
        assert cards.count()==6
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('#plan .zone').first.click()
        assert page.locator('#plan .item a').first.get_attribute('href').endswith('.html')
        for i in range(6):
            button=cards.nth(i).locator('button')
            button.click()
            page.locator('#quote').wait_for()
            if not i:
                page.locator('.qty button').nth(1).click()
                page.locator('#back').click()
                button.click()
                assert page.locator('.basket span').inner_text()=='4'
                with page.expect_download(timeout=10000) as dl:page.locator('#pdf').click()
                assert dl.value.suggested_filename.endswith('.pdf')
                page.locator('#quote').click()
                page.evaluate('window.open=url=>window.test=url')
                page.locator('dialog #name').fill('Test')
                page.locator('dialog #tel').fill('+373 12345678')
                page.locator('dialog form button').last.click()
                assert '1887ITR × 2' in page.evaluate('decodeURIComponent(window.test)')
                page.keyboard.press('Escape')
            page.locator('#back').click()
        assert page.locator('.basket span').inner_text()=='15'
        assert page.evaluate("dataLayer.filter(e=>e[1]==='add_to_cart'&&e[2].placement.startsWith('kit_')).length")==6
        print(lang,'OK')
