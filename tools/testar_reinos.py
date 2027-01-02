"""Testes isolados do HTML do jogo. Uso: python3 tools/testar_reinos.py [arquivo]."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
source = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else here.parent / 'jogo.html'
url = 'http://sacramento.invalid/jogo.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(service_workers='block', accept_downloads=False)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.route('**/*', lambda r: r.fulfill(path=source, content_type='text/html; charset=utf-8')
               if r.request.url == url else r.abort())
    page.route_web_socket('**/*', lambda ws: ws.close())
    page.add_init_script('window.requestAnimationFrame=()=>0;let seedTest=12345;Math.random=()=>((seedTest=seedTest*16807%2147483647)/2147483647)')
    page.goto(url, wait_until='domcontentloaded', timeout=120000)
    assert not errors, errors
    page.evaluate("""()=>{
      startMusic=beep=sfx=()=>{};selectedClass="guerreiro";
      while(R3.buildQueue)pumpInit3D(1000);
      enterWorld();hideZoneLoading();closeMenu();
      R3.renderer.render=updateHUD=snapCamera=showZoneLoading=toast=()=>{};
    }""")
    print(page.evaluate((here / 'testar_reinos.js').read_text()))
    print(page.evaluate((here / "testar_trilhas.js").read_text()))
    assert not errors, errors
    browser.close()
