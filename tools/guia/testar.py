from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import shutil, threading, http.server, functools

u = Path(__file__).resolve().parents[2] / "guia"


class Local(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Local, directory=u.parent)
)
threading.Thread(target=server.serve_forever, daemon=True).start()
data = json.loads((u / "dados.js").read_text()[11:-2])
kinds = ["bestiario", "itens", "classes", "racas", "habitantes"]
errors = []
for k in kinds:
    for a in data[k]:
        for im in [a["im"], a.get("model")]:
            if im and not (u / "img" / (im.split(":")[0] + ".webp")).exists():
                errors.append(im)
for a in data["bestiario"]:
    assert bool(a.get("pt")) == (a.get("mode") not in ("Projeto", "Evento"))
    for i in a.get("pt", []):
        assert a["id"] in data["places"][i]["t"], a["id"]
for p in data["places"]:
    for t in p["t"]:
        assert any(a["id"] == t for a in data["bestiario"]), t
print(len(errors), "errors", errors[:5], flush=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 1440, "height": 900})
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("response", lambda r: errors.append(str(r.url)) if r.status >= 400 else None)
    p.set_default_timeout(15000)
    p.goto(f"http://127.0.0.1:{server.server_port}/guia/")
    print(
        "Rendered templates:",
        p.evaluate(
            """kinds=>{let counts={};for(let k of kinds){page=k;let n=0;for(let o of D[k]){const html=card(o)+detailText(o);if(html.includes("undefined")||html.includes('NaN'))throw Error(k+' '+o.id+' '+html.match(/.{0,30}(?:undefined|NaN).{0,30}/)[0]);n++}counts[k]=n}page='bestiario';return counts}""",
            kinds,
        ),
    )
    p.locator("[data-tab=trail]").click()
    assert p.locator("article").count() == 10
    p.locator('.open[href="#bestiario/recife"]').click()
    p.locator('dialog a[href="#itens/trilha_guerreiro"]').click()
    p.wait_for_selector('dialog a[href="#bestiario/recife"]')
    assert "Vença 3 vezes" in p.locator("dialog").inner_text()
    p.locator('dialog a[href="#bestiario/recife"]').first.click()
    crab = next(m for m in data["bestiario"] if m["id"] == "recife")
    material = crab["loot"][0]
    p.locator(f'dialog a[href="#itens/{material}"]').click()
    p.wait_for_selector('dialog a[href="#itens/escudo_farol"]')
    assert "Receitas da oficina" in p.locator("dialog").inner_text()
    p.locator('dialog a[href="#itens/espada_facho"]').click()
    p.wait_for_selector('dialog a[href="#bestiario/recife"]')
    p.locator("dialog").get_by_text("3× Coral de farol", exact=True).wait_for()
    p.locator(".close").click()
    p.wait_for_selector("dialog", state="hidden")
    p.locator("[data-tab=trail]").click()
    assert p.locator(".count").text_content() == "43 resultados"
    p.locator('nav a[href="#bestiario"]').click()
    p.wait_for_selector('.open[href="#bestiario/werewolf"]')
    p.locator(".star").first.click()
    p.reload()
    p.locator("[data-tab=fav]").click()
    assert p.locator("article").count() == 1
    p.locator("[data-tab=all]").click()
    p.fill("input", "dragao jovem")
    p.locator('.open[href="#bestiario/lavadragon"]').click()

    p.wait_for_selector("dialog[open]")
    assert "Somente em eventos" in p.locator("dialog").inner_text()
    assert not p.locator('dialog a[href^="#mapa"]').count()
    p.keyboard.press("Escape")
    p.locator("dialog").wait_for(state="hidden")
    p.fill("input", "Coração de Sacramento")
    p.locator('.open[href="#bestiario/coliseu-50"]').click()
    p.wait_for_selector("dialog[open]")
    p.locator('dialog a[href^="#mapa"]').first.click()
    p.wait_for_selector("#point h3")
    print(p.url, p.locator("#point h3").text_content())
    p.locator("[data-kind=Caçada]").click()
    assert int(
        p.locator("#matches b").text_content().split()[0].replace(".", "")
    ) == sum(p["k"] == "Caçada" for p in data["places"])
    p.locator("[data-zoom]").first.click()
    p.locator("#matches button").first.click()
    p.locator("#point a").first.click()
    p.wait_for_selector("dialog[open]")
    p.keyboard.press("Escape")
    p.wait_for_selector("dialog", state="hidden")
    p.locator('nav a[href="#itens"]').click()
    p.wait_for_selector("#rar")
    p.select_option("#filter", "Poções")
    assert p.locator(".count").text_content() == "56 resultados"
    p.select_option("#sort", "hi")
    p.locator('[data-pg="2"]').click()
    p.locator('nav a[href="#classes"]').click()
    p.wait_for_selector("[data-tab=racas]")
    p.fill("input", "coroa de brasas")
    p.locator(".open").first.click()
    p.wait_for_selector("dialog[open]")
    assert "Coroa de brasas" in p.locator(".body").text_content()
    p.locator("dialog a").first.click()
    p.wait_for_selector("dialog .hp")
    p.locator(".close").click()
    p.wait_for_selector("dialog", state="hidden")
    for width in [1440, 1150, 1024, 810, 390]:
        p.set_viewport_size({"width": width, "height": 840})
        for page in kinds + ["mapa"]:
            p.evaluate("q=>location.hash=q", page)
            p.wait_for_timeout(80)
            if p.evaluate("document.body.scrollWidth>innerWidth"):
                errors.append((width, page, "overflow"))
    print(errors[:10], flush=True)
    assert not errors
    b.close()

server.shutdown()
