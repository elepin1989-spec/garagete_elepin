from playwright.sync_api import sync_playwright

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for prefix, width in [('/', 1440), ('/ro/', 390)]:
        page = browser.new_page(viewport={'width':width,'height':900})
        page.set_default_timeout(4500)
        page.route('https://**', lambda route: route.abort())
        page.add_init_script("localStorage.setItem('gt-analytics-consent-v2','no'); window.open=url=>window.draft=url")
        page.goto('http://localhost:8728'+prefix+'hunter/hawkeye-elite.html')
        page.locator('gt-support .service').click()
        page.wait_for_function("document.querySelector('#model')?.value.includes('Elite')")
        assert prefix+'service.html?' in page.url
        assert page.locator('#models option').count() > 300
        page.locator('[data-kind="3"]').click()
        assert page.locator('#request select').evaluate('s=>s.selectedIndex') == 4
        page.locator('#request form button').click()
        assert not page.evaluate('window.draft')
        page.locator('#request [autocomplete="address-level2"]').fill('Chișinău')
        page.locator('#request textarea').fill('Test & #1')
        for serial in ['', 'SN-123']:
            page.locator('#request form input:not([required])').fill(serial)
            page.locator('#request form button').click()
            draft = page.evaluate('decodeURIComponent(window.draft)')
            assert all(v in draft for v in ['Elite','Chișinău','Test & #1',serial])
            assert len(draft.splitlines()) == 5 + bool(serial)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(prefix, 'OK')
        page.close()
    browser.close()
