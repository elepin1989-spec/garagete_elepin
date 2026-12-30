"""Run against python -m http.server 8728 from repo root. Requires Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for lang in ['','ro/']:
  p=b.new_page(viewport=dict(width=390 if lang else 1440,height=840))
  p.set_default_timeout(4000)
  p.route('https://**',lambda r:r.abort())
  p.on('pageerror',lambda e:print('ERROR',e))
  p.goto('http://localhost:8728/'+lang+'hunter/hawkeye-elite.html?name=EXAMPLE_TEST')
  p.evaluate('window.open=()=>null')
  btn=p.locator('[data-cart-id]').first
  p.locator('.gt-cookie button').last.click()
  btn.click()
  p.locator('#back').click()
  assert p.evaluate('!window.dataLayer')
  p.locator('.gt-cookie-settings').first.click()
  p.locator('.gt-cookie button').first.click()
  p.wait_for_function("dataLayer.some(x=>x[1]==='view_item')")
  fav=p.locator('main button[aria-pressed]').first
  fav.click()
  fav.click()
  p.get_by_text('Compară modelele' if lang else 'Сравнить модели',exact=True).first.click()
  p.locator('dialog[open] section').first.wait_for()
  p.keyboard.press('Escape')
  btn.click()
  p.locator('.qty button').last.click()
  p.locator('.qty button').first.click()
  with p.expect_download(timeout=10000): p.locator('#pdf').click()
  p.locator('#quote').click()
  p.locator('#name').fill('EXAMPLE_TEST')
  p.locator('#tel').fill('+373 12345678')
  p.locator('dialog form button').last.click()
  p.keyboard.press('Escape')
  p.locator('dialog[open] article>button').first.click()
  p.locator('#back').click()
  events=p.evaluate('dataLayer.map(x=>Array.from(x))')
  assert not any(z in str(events) for z in ['EXAMPLE_TEST','12345678','wa.me'])
  names=[x[1] for x in events if x[0]=='event']
  print(lang,names)
  assert names==['view_item','add_to_wishlist','remove_from_wishlist','compare_items','view_cart','add_to_cart','remove_from_cart','selection_pdf_download','quote_form_open','quote_whatsapp_open','remove_from_cart']
  assert events[-2][2]['items'][0]['quantity']==1
  p.locator('.gt-cookie-settings').first.click()
  p.locator('.gt-cookie button').last.click()
  btn.click()
  p.wait_for_timeout(200)
  assert p.evaluate('dataLayer.length')==len(events)
