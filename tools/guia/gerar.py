"""Recria as fichas e o mapa usando somente o jogo local e arte versionada."""

import json, collections, re, unicodedata, math, base64, argparse, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
out = ROOT / "guia"
cnt = collections.Counter
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "--retratos",
    action="store_true",
    help="Renderizar novamente os modelos que já têm uma imagem.",
)
args = parser.parse_args()
url = "http://sacramento.invalid/jogo.html"


def game(p):
    b = p.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    ctx = b.new_context(service_workers="block")

    def route(r):
        if r.request.url == url:
            r.fulfill(path=ROOT / "jogo.html", content_type="text/html; charset=utf-8")
        elif r.request.url == "http://sacramento.invalid/horizonte.png":
            r.fulfill(path=ROOT / "horizonte.png")
        else:
            r.abort()

    ctx.route("**/*", route)
    ctx.route_web_socket("**/*", lambda w: w.close())
    t = ctx.new_page()
    t.add_init_script(
        "window.requestAnimationFrame=()=>0;let rng=12345;Math.random=()=>((rng=rng*16807%2147483647)/2147483647)"
    )
    t.goto(url, wait_until="domcontentloaded")
    return b, t


with sync_playwright() as pw:
    b, t = game(pw)
    data = t.evaluate("""()=>{
 let out={};for(let k of "TRAIL_SHEETS toolRecipes charmBonuses ART75 catalogShields catalogArmor codexBrews codexSpells VOCATION_ALIASES D73_ITEM PATH_LEVELS CLASSES WEAPONS SHIELDS ITEMS LOOT_PRICES MOB_TYPES QUESTS ATTRS RELICS ARMOR SLOT_NAMES BOOKS ARTIFACTS DIST73 FOOD76 FORM71_C FORM71_I PROFS RACES ORIGINS SCHOOL_DATA SCHOOL_ORDER VOCATION_PATHS TALENTS ADVANCED_PATHS COMBAT_TESTS CROWNS PATH_PASSIVES SPECIALIZATIONS SEWER_WARDS DUNGEONS MAIN_BOSSES MAIN_POOLS MINE_NODES CRAFT_MATS HUNT_ZONES BIOME_NAMES PORTALS FUSIONS QUEST_MATS".split(' '))out[k]=window[k];
 out.npcs=npcs.map(n=>[n.name,n.role,n.npcKind,n.city?.name,n.x/TILE,n.y/TILE,n.color,n.zone]);
 out.cities=CITIES.map(c=>[c.name,c.theme,c.x,c.y,c.desc]);out.sewers=sewerEntrances;
 // Atributos de referência, sem ativar o evento nem publicar coordenadas.
 out.boss=EVENT_BOSSES.map(d=>{
   let m=makeEventBoss(d,PORTO.x,PORTO.y); monsters.pop();
   return [m.name,m.type,null,null,m.level,m.hp,m.dmg,m.xp,m.relicDrop];
 });
 return out}""")
    z = t.evaluate("""()=>{
 while(R3.buildQueue)pumpInit3D(1000);startMusic=beep=sfx=()=>{};selectedClass="guerreiro";enterWorld();hideZoneLoading();R3.renderer.render=()=>{};
 updateHUD=snapCamera=showZoneLoading=toast=()=>{};
 let out={sites:HUNT_ZONES.map(z=>{let used=[],types=[];for(let i=0;i<z.n;i++){let p=huntPosition(z,i,used);if(!p)continue;used.push(p);types.push(z.types?z.types[i%z.types.length]:z.type)}return [...new Set(types)]}),world:[TW,TH],zones:HUNT_ZONES.map(z=>biomeAt(z.x,z.y)),floors:[]};
 for(let d of DUNGEONS.concat(sewerEntrances)){
 if(dungeon)exitDungeon();
 if(d.main)DUNGEONS.filter(t=>!t.main).forEach(markDungeonCleared);
 for(let f=1;f<=d.floors;f++){
 enterDungeonFloor(d,f,f===1,'down');
 if(dungeon?.def!==d||dungeon.floor!==f)throw Error(d.id+' '+f);
 if(d.main)dungeon.bossDead=true; // simula vitória para extrair o próximo andar
 let rows={}; for(let m of monsters.filter(m=>m.zone===player.zone)){
 if(!m.elite||m.boss)rows[m.type+'-'+!!m.boss]={n:m.name,t:m.type,l:m.level,h:m.maxHp,a:Math.round(m.dmg),b:!!m.boss,p:!!m.poison,r:!!m.ranged,drop:m.relicDrop,rare:m.dist73Boss}}
 out.floors.push([d.id,f,Object.values(rows)])}
 }
 return out}""")
    geom = t.evaluate(
        """()=>({routes:CONTINUOUS_ROUTE_REPORT.routes.map(r=>r.path.map(v=>[v.x,v.y])),biomes:Array.from({length:148},(_,j)=>Array.from({length:320},(_,i)=>continuousBiomeAtRaw(12+i*24,12+j*24)))})"""
    )
    b.close()


def write_image(name, s):
    (out / "img" / (name + ".webp")).write_bytes(base64.b64decode(s))


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page()
    write_image(
        "mapa",
        p.evaluate(
            """g=>{
 let c=document.createElement('canvas'),w=c.width=3200,h=c.height=1480,t=c.getContext('2d'),seed=84712,r=()=>((seed=seed*16807%2147483647)/2147483647);
 let colors={plaza:'#baa276',volcano:'#764334',lava:'#fc6026',ash:'#766357',plain:'#949450',desert:'#cf9e5a',snow:'#a3babb',darkforest:'#304f49',jungle:'#577141',forest:'#4b7249',elfforest:'#457760',beach:'#bfa970',water:'#386981',sea:'#305269',mountain:'#706968'};
 t.fillStyle='#263f49';t.fillRect(0,0,w,h);
 for(let i=0;i<2;i++)g.biomes.forEach((line,y)=>line.forEach((q,x)=>{
 t.fillStyle=colors[q];if(!i)t.fillRect(x*10,y*10,10,10);
 else{t.globalAlpha=.32;for(let n=0;n<5;n++){t.beginPath();t.arc(x*10+r()*12,y*10+r()*12,3+r()*14,0,6.3);t.fill()}}
 }));
 t.globalAlpha=1;
 let pix=t.getImageData(0,0,w,h),arr=pix.data;
 function noise(x,y){return Math.sin(x/73+Math.sin(y/52))*10+Math.sin(y/26+x/39)*5+Math.sin(x/9+Math.sin(y/7))*6+Math.cos((x+y)/4)*4}
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
 let v=noise(x,y)+r()*18-10;
 for(let a=0;a<3;a++)arr[i+a]+=v;
 }
 t.putImageData(pix,0,0);
 function triangle(x,y,dx,dy,color){
 t.fillStyle=color;t.beginPath();t.moveTo(x,y-dy);t.lineTo(x+dx,y);t.lineTo(x,y-Math.abs(dx)*.18);t.fill()}
 for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=5){
 let q=g.biomes[y/10|0][x/10|0],mount=q=='mountain'||q=='volcano'||q=='ash',snow=q=='snow';
 if(r()>(mount?.04:snow?.044:/forest|jungle/.test(q)?.25:.009))continue;
 let xx=x+r()*10,yy=y+r()*12,sz=mount?14+r()*30:5+r()*9;
 t.fillStyle='#1f241f4d';t.beginPath();t.ellipse(xx+sz*.26,yy,sz*.65,sz*.18,0,0,7);t.fill();
 triangle(xx,yy,sz*(mount?.81:.37),sz,mount?'#332c29b0':'#19302dcc');
 triangle(xx,yy,-sz*(mount?.69:.37),sz,mount?'#cfb48b85':snow?'#c1d1c6':'#87a466aa');
 if(mount&&q==='mountain')triangle(xx,yy-sz*.67,-sz*.21,sz*.33,'#eee0cacc');
 }
 for(let [stroke,width] of [['#352820c4',5],['#d4b57c',2]])for(let line of g.routes){
  t.beginPath();t.strokeStyle=stroke;t.lineWidth=width;line.forEach(([x,y])=>t.lineTo(x/2.4,y/2.4));t.stroke()}
 let v=t.createRadialGradient(w/2,h/2,100,w/2,h/2,1900);v.addColorStop(0,'#220f0408');v.addColorStop(1,'#17110ba3');t.fillStyle=v;t.fillRect(0,0,w,h);
 return c.toDataURL('image/webp',.88).split(',')[1]}""",
            geom,
        ),
    )
    b.close()
globals().update(data)
models = {
    "gear": [i["id"] for i in FORM71_I],
    "beast": [i["id"] for i in FORM71_C],
    "race": list(RACES),
    "people": list(range(len(npcs))),
}
models["extra"] = [i for i in MOB_TYPES if i not in models["beast"]]
models["mount"] = ["vassoura"]
for kind, ids in models.items():
    needed = [
        (i, v)
        for i, v in enumerate(ids)
        if args.retratos
        or not (
            out
            / "img"
            / (str(v) + ".webp" if kind == "mount" else f"{kind}/{v}.webp")
        ).exists()
    ]
    if not needed:
        continue
    with sync_playwright() as pw:
        for start in range(0, len(needed), 170):
            b, t = game(pw)
            t.evaluate(Path(__file__).with_name("retrato.js").read_text())
            for i, v in needed[start : start + 170]:
                area, s = t.evaluate(
                    "a=>generatePortrait(...a)",
                    [kind, v if kind in ["race", "extra"] else i],
                )
                if area < 50:
                    raise ValueError(f"Modelo vazio: {kind}/{v}")
                write_image(str(v) if kind == "mount" else f"{kind}/{v}", s)
            b.close()


def norm(s):
    return re.sub("[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()))


def cap(s):
    return s[:1].upper() + s[1:]


def clean(s):
    return re.sub(r"^[^A-Za-zÀ-ÿ0-9]+", "", s).replace("Dragaozinho", "Dragãozinho")


def unique(x):
    return list(dict.fromkeys(x))


def compact(d):
    return {k: v for k, v in d.items() if v != None and v != "" and v != [] and v != {}}


art = {}


def sheet(s, ids):
    for i, k in enumerate(ids.split()):
        art[k] = s + ":" + str(i)


for atlas, ids in TRAIL_SHEETS.items():
    sheet(atlas, ids)
sheet(
    "feras",
    "werewolf goblin skeleton spider treant polarbear scorpion elemental slime boar golem griffin vampire yeti salamander bat",
)
sheet(
    "selva",
    "crab wolf frog jaguar dwarf fireelf snake bear fox deer owl mushroom penguin frostbat icegolem iceelemental frostskeleton mammoth scarab mummy jackal hyena djinn anubis sandworm",
)
sheet(
    "vale",
    "sphinx vulture cactusmon croc leech witch turtle seagull abysslord snowleopard whiteowl moose bandit bee rat monkey parrot centaur zombie wraith octopus pirate cultist basilisk manticore",
)
sheet(
    "dragoes",
    "lavadragon mountaindragon dragaozinho phoenix giantchief rootmole rangerLata hellhound sewer-rat roach boilerbeetle sewer-turtle orc elfarcher camel lavaworm",
)
sheet(
    "classes",
    "guerreiro mago arqueiro ladino barbaro cavaleiro paladino ferreiro monge guardiao reliqueiro",
)
places = []


def place(k, n, x, y, d="", t=[]):
    places.append(dict(k=k, n=n, x=round(x), y=round(y), d=d, t=t))
    return len(places) - 1


for n, _, x, y, d in cities:
    place("Cidade", n, x, y, d)
entrances = {
    d["id"]: place(
        "Esgoto" if d.get("sewer") else "Masmorra",
        d["name"],
        d["x"],
        d["y"],
        str(d["floors"])
        + " andar"
        + ("es" if d["floors"] > 1 else "")
        + " · "
        + d.get("boss", "")
        + (" · Conclua as 11 masmorras comuns. Destino final · " +
           ("Céu" if d.get("ascending") else "Inferno") if d.get("main") else ""),
    )
    for d in DUNGEONS + sewers
}
for p in PORTALS:
    place("Portal", p["label"], p["x"], p["y"], f"Destino · {p['toX']}, {p['toY']}")
for p in MINE_NODES:
    place("Minério", p["label"], p["x"], p["y"], p["mat"])
spots = collections.defaultdict(list)
for i, site in enumerate(HUNT_ZONES):
    ts = z["sites"][i]
    reg = BIOME_NAMES[z["zones"][i]]
    idx = place("Caçada", reg, site["x"], site["y"], "", ts)
    for t in ts:
        spots[t].append(idx)
model = {c["id"]: c for c in FORM71_C}
raw = {c[0]: c for c in DIST73["creatures"]}
known = {norm(c[1].replace(" (chefe)", "")): c[0] for c in raw.values()}
mon = {}


def beast(
    id, t, n="", lvl=0, h=0, a=0, b=False, p=None, r=None, ill="", drops=[], mode=""
):
    m = MOB_TYPES.get(t, {})
    ref = t if t in model else known.get(norm(m.get("name", "")))
    n = clean(n or m.get("name") or raw[t][1])
    f = model.get(ref, {})
    r = m.get("ranged", False) if r == None else r
    p = m.get("poison", False) if p == None else p
    b = b or bool(m.get("fieldBoss")) or bool(not m and raw[t][-1] == "chefe_de_campo")
    lvl = lvl or m.get("level") or raw[t][2]
    pic = "beast/" + ref if ref else "extra/" + t
    ill = ill or art.get(id, art.get(t, pic))
    if not (out / "img" / (pic + ".webp")).exists():
        raise ValueError(pic)
    mo = dict(
        id=id,
        t=t,
        n=n,
        l=lvl,
        h=h or math.floor(m.get("hp", 0) * 1.55 + 0.5),
        a=a or round(m.get("dmg", 0) * 1.38),
        b=b,
        p=p,
        r=r,
        im=ill,
        model=pic,
        drop=unique(drops),
        mode=mode,
        pt=[],
        fl=[],
        desc=f.get("traco", ""),
        family=f.get("familia", ""),
        weak=m.get("weak"),
        speed=m.get("speed"),
    )
    if not m:
        mo.update(h=55 + lvl * lvl * 9, a=7 + lvl * 5, mode="Projeto")
    mon[id] = mo
    return mo


for t, m in MOB_TYPES.items():
    if m.get("weak") and not m.get("huntBiome"):
        continue
    drops = [m[k] for k in ("loot", "loot2") if m.get(k)]
    if m.get("huntBiome"):
        a = beast(t, t, drops=drops)
        a["desc"] = m["egg"]
        a["family"] = model[m["model"]]["familia"]
        a["pt"] = spots[t].copy()
        assert a["pt"], t
        continue
    source = MOB_TYPES[m["model"]]["name"] if m.get("model") else m["name"]
    dest = next(
        (d[1] for d in DIST73["destino"] + DIST73["destino4"] if d[0] == source), None
    )
    if dest:
        drops.append(dest)
    elif norm(source) in known:
        drops.append(raw[known[norm(source)]][3])
    a = beast(t, t, drops=drops)
    a["pt"] = spots[t].copy()
for i, (n, t, x, y, l, h, a, xp, relic) in enumerate(boss):
    id = "world-" + t if i < 4 else t
    drops = (
        [next(v["name"] for v in RELICS if v["id"] == relic)]
        if relic
        else [MOB_TYPES[t]["loot"]]
    )
    cur = beast(
        id,
        t,
        n,
        l,
        h,
        round(a),
        True,
        ill="chefes:" + str([13, 14, 12, 15][i]) if i < 4 else art[t],
        drops=drops,
        mode="Evento",
    )
    cur["regions"] = ["Somente em eventos"]
for dk, level, rows in z["floors"]:
    d = next(a for a in DUNGEONS + sewers if a["id"] == dk)
    idx = entrances[dk]
    for m in rows:
        t = m["t"]
        id = t
        if m["b"] or d.get("sewer"):
            id = dk + "-" + str(level) if m["b"] else "sewer-" + t
            if id not in mon:
                ill = ""
                drops = []
                mode = "Esgoto"
                if m["b"]:
                    if d.get("sewer"):
                        ill = "chefes:" + str(
                            [1, 2, 0, 3, 4, 5, 6, 8, 7, 9, 2, 4][sewers.index(d)]
                        )
                        drops = ["Núcleo de bronze"]
                    else:
                        mode = "Chefe de masmorra"
                        if m["rare"]:
                            row = next(j for j in DIST73["bosses"] if j[0] == m["rare"])
                            ill = "abismo:" + str(16 + DIST73["bosses"].index(row))
                            drops = [D73_ITEM[k]["nome"] for k in row[4]]
                        elif d.get("ascending"):
                            mode = "Coliseu"
                        elif d.get("main"):
                            mode = "Abismo"
                            ill = "abismo:" + str(10 + level // 10)
                        elif level == d["floors"]:
                            ill = "abismo:" + str(DUNGEONS.index(d))
                        else:
                            mode = "Guardião de andar"
                        if level == d["floors"]:
                            drops.extend(
                                v["name"] for v in RELICS if v.get("dungeon") == dk
                            )
                cur = beast(
                    id,
                    t,
                    m["n"],
                    m["l"],
                    m["h"],
                    m["a"],
                    m["b"],
                    m["p"],
                    m["r"],
                    ill,
                    drops,
                    mode,
                )
                if d.get("sewer") and m["b"]:
                    cur["desc"] = d["ward"]["note"]
        cur = mon[id]
        if idx not in cur["pt"]:
            cur["pt"].append(idx)
            places[idx]["t"].append(id)
        cur["fl"].append([idx, level, m["l"], m["h"], m["a"]])
# The sewers reuse these two species under the same display name.
for key in ["roach", "boilerbeetle"]:
    if not mon[key]["pt"] and "sewer-" + key in mon:
        del mon[key]
for m in mon.values():
    if not m["b"] and any(a["b"] and a["n"] == m["n"] for a in mon.values()):
        m["n"] += " · comum"
seen = {norm(c["n"]) for c in mon.values()}
for t, v in raw.items():
    if t not in mon and norm(v[1].replace(" (chefe)", "")) not in seen:
        beast(t, t, drops=[v[3]])
for m in mon.values():
    if m["mode"] == "Evento":
        continue
    if not m["pt"]:
        m["mode"] = "Projeto"
    if m["fl"] and not any(places[i]["k"] == "Caçada" for i in m["pt"]):
        _, _, m["l"], m["h"], m["a"] = min(m["fl"], key=lambda f: f[2])
    if m["b"] and m["pt"] and all(places[i]["k"] == "Caçada" for i in m["pt"]):
        p = places[m["pt"][0]]
        m["pt"].append(
            place("Chefe", m["n"], p["x"], p["y"], "Chefe de campo", [m["id"]])
        )
    if m["mode"] == "Projeto":
        m.update(pt=[], fl=[])
    m["family"] = cap(m["family"].replace("_", " "))
    m["regions"] = unique(places[i]["n"] for i in m["pt"] if places[i]["k"] != "Chefe")
    if not m["regions"] and m["pt"]:
        p = places[m["pt"][0]]
        m["regions"] = [
            min(
                (a for a in places if a["k"] == "Caçada"),
                key=lambda a: math.hypot(a["x"] - p["x"], a["y"] - p["y"]),
            )["n"]
        ]
first = "werewolf goblin skeleton spider lavadragon treant polarbear scorpion elemental slime boar golem griffin vampire yeti bat mountaindragon dragaozinho giantchief rootmole".split()
beasts = sorted(
    mon.values(),
    key=lambda m: (
        not m["pt"],
        first.index(m["id"]) if m["id"] in first else 100 if ":" in m["im"] else 200,
    ),
)
print(
    len(beasts), "beasts", cnt(v["mode"] for v in beasts), [x["n"] for x in beasts[:7]]
)
print(
    "Unmatched boss spells:",
    [s["boss"] for s in codexSpells if s.get("boss") and norm(s["boss"]) not in seen],
)
cats = dict(
    arma="Armas",
    helmet="Elmos",
    chest="Armaduras e roupas",
    legs="Calças",
    boots="Botas",
    escudo="Escudos",
    acessorio="Acessórios",
    ferramenta="Ferramentas",
    pocao="Poções",
    pilula="Pílulas",
    material="Materiais",
    gema_runa="Gemas e runas",
    comida_bebida="Alimentos",
    movel_decoracao="Mobília",
    instrumento_musical="Instrumentos",
    pergaminho_mapa="Pergaminhos",
    livro="Livros",
    reliquia_chave="Relíquias e chaves",
    colecionavel="Colecionáveis",
    semente_planta="Sementes",
    pesca="Pesca",
    municao="Munição",
    magia="Magias",
    montaria="Montarias",
    pedra="Pedras de habilidade",
)
specs = {x["id"]: x for x in FORM71_I}
stats = {x["id"]: x["name"] for x in ATTRS}
stats.update(
    hp="Vida",
    mp="Mana",
    regen="Vida/s",
    mpRegen="Mana/s",
    damage="Dano",
    crit="Crítico",
    luck="Sorte",
)


def bonus(a):
    return " · ".join(f"+{v} {stats.get(k, k)}" for k, v in a.get("bonus", {}).items())


spells = {s["id"]: s for s in codexSpells}


def icon(n, cat):
    s = norm(n)

    def pick(default, *keys):
        for test, val in keys:
            if re.search(test, s):
                return val
        return default

    if cat == "arma":
        return pick(
            "a0",
            ("besta", "x10"),
            ("lanca", "x11"),
            ("^maca", "x12"),
            ("garra", "x13"),
            ("orbe", "x14"),
            ("picaret", "a15"),
            ("foic", "o22"),
            ("luva|punho|desarmado|garras", "o24"),
            ("machad", "a1"),
            ("arco|besta", "a2"),
            ("orbe|cajado|vara|bordao|bastao|varinha", "a3"),
            ("adaga|faca|punhal", "a4"),
            ("marte|maca|clava|porrete|marreta", "a20"),
            ("livro|tomo", "a23"),
        )
    if cat == "ferramenta":
        return pick(
            "a20",
            ("serrote", "x0"),
            ("cinzel", "x1"),
            ("agulha", "x2"),
            ("alquimia", "x3"),
            ("lupa", "x4"),
            ("rede", "x5"),
            ("armadilha", "x6"),
            ("socorro", "x7"),
            ("picareta", "a15"),
            ("corda", "a16"),
            ("machado", "a17"),
            ("^pa", "a18"),
            ("foice", "a19"),
            ("lanterna", "o9"),
            ("rede|armadilha", "o14"),
            ("kit", "b9"),
        )
    if cat == "pocao":
        return pick(
            "a10",
            ("mana|respiracao|gelo|mare", "a11"),
            ("orval|anti|vento|peso|sorte|raiz", "a12"),
            ("olho|brasa|calor|sol|tonico", "a13"),
            ("visao|pedra|elixir", "a14"),
        )
    if cat == "acessorio":
        return pick(
            "a22",
            ("anel|pulseira", "a21"),
            ("brinco", "o19"),
            ("cinto", "o17"),
            ("capa", "o18"),
            ("luva", "o24"),
            ("tiara", "a5"),
            ("greva", "a8"),
        )
    if cat == "comida_bebida":
        return pick(
            "b10",
            ("maca", "b17"),
            ("pao", "b11"),
            ("queijo", "b19"),
            ("cerveja|rum|caneca", "b15"),
            ("peix", "b18"),
            ("vinho|bebida|licor|suco", "b16"),
            ("bolo|doce|torta", "b14"),
            ("espet|carne", "b12"),
            ("caldo|sopa", "b13"),
        )
    if cat == "movel_decoracao":
        return pick(
            "o5",
            ("cadeira|banco", "o6"),
            ("cama", "o7"),
            ("estante|armario", "o8"),
            ("lumi|candel", "o9"),
        )
    if cat == "instrumento_musical":
        return pick(
            "o0",
            ("harpa", "o1"),
            ("sino|clarim|corn", "o2"),
            ("flau|ocar|pifa", "o3"),
            ("tambo|choc|pande", "o4"),
        )
    if cat == "pesca":
        return pick(
            "o14",
            ("vara", "o13"),
            ("linha", "x9"),
            ("anzol|isca", "x8"),
            ("rede", "x5"),
        )
    if cat == "material":
        return pick(
            "b1",
            ("concha", "x15"),
            ("pena|pluma", "x16"),
            ("areia", "x17"),
            ("dente|presa|marfim", "x18"),
            ("asade(inseto|abelha)", "x19"),
            ("cranio", "x20"),
            ("brasa|lava", "x21"),
            ("asa", "x22"),
            ("escamade(montanha|peixe)", "x23"),
            ("moeda", "x24"),
            ("madeira|tronco|tora|galho|raiz", "b0"),
            ("erva|folh|musgo", "b2"),
            ("escama|casco|carap", "b4"),
            ("couro|pele|pelag", "b3"),
            ("cristal|gelo|fragment|pedra|gema", "b5"),
            ("osso|dente|garra|presa|chifre", "b6"),
            ("fibra|fio|cord|seda|linha", "b7"),
            ("resina|mel|nucleo|geleia", "b8"),
            ("agua|sang|venen|essencia|oleo", "b9"),
            ("pluma|pena|flor", "b24"),
            ("areia", "b23"),
        )
    return dict(
        helmet="a5",
        chest="a6",
        legs="a7",
        boots="a8",
        escudo="a9",
        magia="b21",
        livro="a23",
        pedra="o15",
        gema_runa="o16" if "runa" in s else "o15",
        municao="o21" if "bomb" in s else "b1" if "pedra" in s else "a24",
        pilula="o20",
        montaria="o11" if "lobo" in s else "o10",
        pesca="o13" if "vara" in s else "o14",
        reliquia_chave="b20" if "chave" in s else "o23",
        pergaminho_mapa="b22" if "mapa" in s else "b21",
        semente_planta="b23" if "semente" in s else "b24",
        colecionavel="o12",
    )[cat]


inventory = {}
seenItems = {}


def item(
    id, n, cat, l=1, rar="comum", price=None, source="", effect="", cl=None, **fields
):
    s = specs.get(id, {})
    ic = icon(n, cat)
    im = (
        {"x": "objetos", "o": "oficios", "a": "armas", "b": "bens"}[ic[0]]
        + ":"
        + ic[1:]
    )
    assert id not in inventory, id
    if cat == "magia" and spells[id].get("prey"):
        im = art[id]
    elif cat == "magia":
        pos = list(spells).index(id)
        im = "magias:" + str(pos // 3 if pos < 42 else 14 + pos - 42)
    if id == "vassoura_poente":
        im = "vassoura"
    model = "gear/" + id if id in specs else None
    if model and cat == "ferramenta" and ic == "a20" and "martelo" not in id:
        im = model
    c = dict(
        id=id,
        n=clean(n),
        cat=cats[cat],
        l=l,
        rar=rar,
        price=price,
        source=source,
        effect=effect,
        cl=cl,
        im=im,
        model=model,
        w=0 if cat == "magia" or id in ["desarmado73", "escudo"] else 1,
        **fields,
    )
    if s:
        c.update(
            sub=cap(s["subtipo"].replace("_", " ")),
            size=f"{s['comp']} × {s['larg']} × {s['esp']} cm",
            hands=s.get("maos"),
        )
    if D73_ITEM.get(id, {}).get("huntType") or id in TRAIL_SHEETS["oficina"].split():
        c["im"] = art[id]
    elif id in ("corda_com_gancho_de_aco", "picareta_de_aco"):
        c["im"] = art[id.removesuffix("_aco") + "_ferro"]
    inventory[id] = compact(c)
    seenItems[norm(n)] = id


stores = collections.defaultdict(list)
for city, rows in DIST73["estoque"].items():
    for id, price, *_ in rows:
        stores[id].append(city)
for id, v in D73_ITEM.items():
    n = v["nome"]
    c = v["cat"]
    effect = ""
    cl = v["classe"] if v["classe"] in CLASSES else None
    src = []
    details = {}
    price = v["precoSug"]
    if stores[id]:
        src.append("Estoque de " + ", ".join(stores[id]))
    if v["primaria"]:
        src.append("Receita inicial na oficina da cidade")
    if id in catalogArmor:
        c = catalogArmor[id]["slot"]
        effect = bonus(catalogArmor[id])
    if id in catalogShields:
        effect = f"Bloqueia {catalogShields[id]['block']:.0%} do dano ao defender."
    if c == "arma":
        effect = f"Dano +{v['dano'] or 6 + v['nivel'] * 2} · Intervalo base 0,56 s"
    if c == "livro":
        src = ["Reservado para missões. Sem venda ou missão de obtenção confirmada."]
    if id in codexBrews:
        effect = codexBrews[id]["desc"] + " · Recarga de 10 s pelo grimório."
    if id in spells:
        src = ["Grimório · Aprendizado automático com a escola ativa"]
        cl = spells[id]["schools"][0]
        effect = spells[id]["desc"]
        price = None
    for k, of, skill, rar in DIST73["overlay"]:
        if id == k:
            if rar == "raro":
                src.append(f"{cap(of)} · habilidade {skill}")
            else:
                src.append("Possível recompensa de criatura ancestral")
    for b in DIST73["bosses"]:
        if id in b[4]:
            src.append(b[1] + " · " + b[5] + " · andar −" + str(b[7]))
    for row in DIST73["destino"] + DIST73["destino4"]:
        if id == row[2]:
            src.append(f"{cap(row[4])} em {row[5]} · {row[0]}")
    if not src:
        src = ["Catálogo · obtenção sem confirmação"]
    if v["material"] and c in [
        "arma",
        "escudo",
        "helmet",
        "chest",
        "legs",
        "boots",
        "acessorio",
        "ferramenta",
    ]:
        details.update(mat=v["material"], need=v["criaturaFonte"])
    if v["fonte"] == "trilha":
        src = [f"Grimório (K) → Oficina da cidade · {v['qty']}× {v['material']} de {v['criaturaFonte']}"]
        details.update(need=v["criaturaFonte"], mat=f"{v['qty']}× {v['material']}")
        mon[v["huntType"]].setdefault("recipes", []).append(id)
        if c == "arma":
            src.append("Antes de equipar, conclua a primeira arma da sua classe")
    if v["fonte"] == "escamas":
        src = [
            "Grimório (K) → Oficina da cidade · 1× "
            + v["material"]
            + " · "
            + clean(v["criaturaFonte"]) + " (evento)"
        ]
        details["need"] = clean(v["criaturaFonte"])
    if id in charmBonuses:
        stat, num, label = charmBonuses[id]
        effect = (
            "+"
            + (str(round(num * 100)) + " p.p." if num < 0.1 else str(num))
            + " "
            + label
        )
    for key, mat, qty in toolRecipes:
        if key == id:
            src.append(f"Grimório (K) → Oficina da cidade · {qty}× {mat}")
            effect = (
                f"+{qty} minério por extração. Recarga do veio reduzida em {qty * 5} s."
                if "picareta" in id
                else f"Alcance de coleta +{qty * 10} px na superfície."
            ) + " Usa a melhor ferramenta disponível na mochila."
            details["mat"] = mat
            details.pop("need", None)
    item(
        id,
        n,
        c,
        v["nivel"],
        v["rar"],
        price,
        " • ".join(unique(src)),
        effect,
        cl,
        **details,
    )
for s in codexSpells:
    if s.get("prey"):
        item(s["id"], s["name"], "magia", s["level"], "raro", None,
             f"Vença {s['need']} vezes · {MOB_TYPES[s['prey']]['name']}",
             s["desc"], s["schools"][0])
    if s.get("boss"):
        item(
            s["id"],
            s["name"],
            "magia",
            s["level"],
            "raro",
            None,
            "Derrote " + clean(s["boss"]),
            s["desc"],
            s["schools"][0],
        )
for cat, rows in [
    ("arma", WEAPONS),
    ("escudo", SHIELDS),
    ("acessorio", ARTIFACTS),
    ("reliquia_chave", RELICS),
    ("armor", ARMOR),
]:
    for a in rows:
        name = a["name"]
        id = a["id"]
        c = a.get("slot", cat)
        eff = a.get("desc") or ""
        if c == "arma":
            eff = (
                f"Dano +{a['dmg']} · Intervalo {a['speed']} s · Crítico +{a['crit']}%"
                + (" · " + eff if eff else "")
            )
        if c == "escudo":
            eff = f"Bloqueia {a['block']:.0%} do dano ao defender."
        if cat == "armor":
            eff = bonus(a) or eff
        src = next((d["name"] for d in DUNGEONS if a.get("dungeon") == d["id"]), None)
        if not src and c == "reliquia_chave":
            src = next((clean(b[0]) for b in boss if b[8] == id), None)
        item(
            id,
            name,
            c,
            a.get("level", 1),
            a.get("rarity", "comum").replace("normal", "comum"),
            a.get("price"),
            src or "",
            eff,
            VOCATION_ALIASES.get(a.get("cls"), a.get("cls")),
        )
item(
    "machado_lenhador",
    "Machado do lenhador",
    "ferramenta",
    price=120,
    source="Mercador ou fabricação",
    effect="Para cortar uma árvore, aproxime-se e use Interagir ou Atacar.",
)
item(
    "vassoura_poente",
    "Vassoura do poente",
    "montaria",
    60,
    source="Voo desbloqueado no nível 60 · tecla B",
    effect="Velocidade +10% em voo. Atiradores e criaturas voadoras ainda conseguem atingir você.",
)
inventory["vassoura_poente"]["w"] = 0
for id, a in ITEMS.items():
    cat = (
        "municao"
        if id in ["flecha", "bomba", "pedra"]
        else "escudo"
        if id == "escudo"
        else "comida_bebida"
        if id == "pao"
        else "pocao"
    )
    item(
        id,
        a["name"],
        cat,
        price=a.get("price"),
        effect=a.get("desc"),
        source="Pedreira" if a.get("quarry") else "",
        cd=a.get("cd"),
    )
for id, n, r, val, buff, pct, dur, other, src, sell, price, sug in FOOD76:
    item(
        id,
        n,
        "comida_bebida",
        1,
        r,
        price or sug,
        cap(src),
        "Saciedade +" + str(val) + (f" · {buff} por {dur} s" if dur else ""),
    )
for (
    id,
    n,
    group,
    r,
    val,
    unit,
    price,
    sug,
    add,
    rem,
    slots,
    tier,
    skill,
    col,
    src,
) in ART75["pedras"]:
    item(
        id,
        n,
        "pedra",
        None,
        r,
        sug,
        cap(src),
        f"+{val}{unit} · Grau {tier} · Artesão {skill} · Encaixe {add} · Remoção {rem}",
        color=col,
    )
for i, n in enumerate(
    unique(
        list(LOOT_PRICES)
        + list(QUEST_MATS)
        + [p["mat"] for p in MINE_NODES]
        + [x[3] for x in raw.values()]
        + [n for b in beasts if not b.get("recipes") for n in b["drop"]]
        + [n for b in beasts if b.get("recipes") for n in b["drop"]]
    )
):
    if not n or norm(n) in seenItems:
        continue
    item("recurso-" + str(i), cap(n), "material", price=LOOT_PRICES.get(n))
for m in beasts:
    m["loot"] = [seenItems[norm(d)] for d in m["drop"] if norm(d) in seenItems]
    for k in m["loot"]:
        if m.get("recipes"):
            inventory[k]["im"] = art["mat_" + m["id"]]
            inventory[k]["recipes"] = m["recipes"]
        if m["pt"] or m["mode"] == "Evento":
            inventory[k].setdefault("fromMob", []).append(m["id"])
    del m["drop"]
featured = [
    "espada_longa_do_aprendiz",
    "pocao_de_vida_maior_pequena",
    "armadura_do_aprendiz_capacete",
    "arco_teixo",
    "corda_com_gancho_de_ferro",
    "escudo_redondo_do_aprendiz",
    "picareta_de_ferro",
    "armadura_do_aprendiz_peitoral_manto",
    "pocao_de_mana_maior_grande",
    "botas_orvalho",
    "anel_quartzo",
    "armadura_do_aprendiz_calca",
]
items = sorted(
    inventory.values(),
    key=lambda a: featured.index(a["id"]) if a["id"] in featured else 99,
)
heroes = []
for k in list(ORIGINS) + [k for k in CLASSES if k not in ORIGINS]:
    c = CLASSES[k]
    init = k in ORIGINS
    learn = []
    for base, order in SCHOOL_ORDER.items():
        if k not in order:
            continue
        i = order.index(k)
        learn.append(
            [CLASSES[base]["name"], VOCATION_PATHS[base][i % 5][2], 14 if i < 5 else 30]
        )
    heroes.append(
        dict(
            id=k,
            n=c["name"],
            im=art[k],
            cat="Origem" if init else "Especialização",
            l=1 if init else min(t[2] for t in learn),
            learn=learn,
            desc=c["desc"],
            skill=[s["id"] for s in codexSpells if k in s["schools"]],
            paths=[[p[2], *p[4:], CROWNS[p[0]][0]] for p in VOCATION_PATHS[k]],
            attrs={stats[a]: v for a, v in c["attrs"].items()},
        )
    )
races = [
    dict(
        id=k,
        n=r["name"],
        im="race/" + k,
        desc=r["desc"],
        trait=r["trait"],
        height=f"{r['hMin']} – {r['hMax']} cm",
        cat="Raça",
    )
    for k, r in RACES.items()
]
people = [
    compact(
        dict(
            id=str(i),
            n=n,
            cat=kind,
            role=role,
            city=city,
            im="people/" + str(i),
            xy=[round(x), round(y)] if zone == "world" else None,
        )
    )
    for i, (n, role, kind, city, x, y, col, zone) in enumerate(npcs)
]
print("items", len(items), cnt(a["cat"] for a in items))
print("people", len(people), len(heroes), len(races))
guide = dict(
    bestiario=[compact(b) for b in beasts],
    itens=items,
    classes=heroes,
    racas=races,
    habitantes=people,
    spells=spells,
    places=places,
    cats=list(cats.values()),
    size=z["world"],
)
(out / "dados.js").write_text(
    "const GUIA=" + json.dumps(guide, ensure_ascii=False, separators=(",", ":")) + ";\n"
)
