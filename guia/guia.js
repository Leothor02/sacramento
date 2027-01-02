"use strict";
const $ = (s) => document.querySelector(s),
  D = GUIA,
  dlg = $("dialog"),
  places = D.places;
const paths = {
  book: "M12 6C9 3 6 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2v15M5 8l4 1m6 0 4-1",
  sword: "M3 21l6-6m-4-3 7 7M8 14 17 3l5-1-1 5-11 9m-7 3 2 2",
  weapons:
    "M4 3l4 1 13 15-2 2L4 8zM14 20l6-6m-10 6-6-6m-1 5 5-5 2 2-5 5zM14 9l4-5 3-1-1 5-4 4",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2c0-3 3-5 8-5s8 2 8 5v2z",
  map: "M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15",
  arrow: "M5 19 19 5M6 5h13v13",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6",
  down: "m5 9 7 7 7-7",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  level: "M2 12l10-5 10 5-10 5zM2 7l10-5 10 5M2 17l10 5 10-5",
  sort: "M4 6h12M4 12h8M4 18h4M18 10v11m-4-4 4 4 4-4",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  hp: "M12 21 3.6 12.1a5.8 5.8 0 0 1 8.4-8 5.8 5.8 0 0 1 8.4 8Z",
  def: "M12 2c2 2 6 3 8 3v7c0 5-5 8-8 10-3-2-8-5-8-10V5c2 0 6-1 8-3Zm0 1v18",
  mark: "M5 21V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17l-7-5Z",
  crown: "M4 16 2 6l5 4 5-7 5 7 5-4-2 10ZM5 20h14",
  paw: "M6 13q-4 4-1 7c2 2 5-1 7-1s5 3 7 1q3-3-1-7-6-7-12 0M4 7a2 2.5 0 1 0 .1 5 2 2.5 0 1 0-.1-5M9 2a2 2.5 0 1 0 .1 5A2 2.5 0 1 0 9 2m6 0a2 2.5 0 1 0 .1 5A2 2.5 0 1 0 15 2m5 5a2 2.5 0 1 0 .1 5A2 2.5 0 1 0 20 7",
  close: "m5 5 14 14M5 19 19 5",
  bag: "M4 9h16l2 12H2zm5-4a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  spark: "M12 1l3 8 7 3-7 3-3 8-3-8-7-3 7-3z",
};
const icon = (k) =>
  `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const fmt = (n) => n.toLocaleString("pt-BR"),
  uniq = (a) =>
    [...new Set(a.filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt"));
const info = {
  bestiario: [
    "Bestiário",
    "book",
    "Conheça as criaturas de Sacramento, seus territórios, fraquezas e recompensas.",
    "Buscar criatura...",
  ],
  itens: [
    "Itens",
    "weapons",
    "Compare equipamentos, procure materiais e descubra onde conseguir cada peça.",
    "Buscar item ou material...",
  ],
  classes: [
    "Personagens",
    "user",
    "Descubra as origens, especializações e magias que moldam seu personagem.",
    "Buscar vocação ou magia...",
  ],
  racas: [
    "Raças",
    "user",
    "Conheça os povos de Sacramento e os traços que os distinguem.",
    "Buscar raça...",
  ],
  habitantes: [
    "Habitantes",
    "user",
    "Encontre moradores, guardas e artesãos nas doze cidades de Sacramento.",
    "Buscar habitante ou profissão...",
  ],
  mapa: [
    "Mapa-múndi",
    "map",
    "Explore a ilha, suas cidades e os caminhos até as áreas de caça.",
    "Buscar no mapa...",
  ],
};
const by = {};
for (const k of Object.keys(info))
  if (D[k]) by[k] = new Map(D[k].map((v) => [v.id, v]));
let page,
  group,
  q,
  filter,
  pg,
  order,
  level,
  items,
  focusMap,
  marks = new Set(),
  last,
  cleanup;
try {
  marks = new Set(JSON.parse(localStorage.getItem("sacra-guia") || "[]"));
} catch {}
const marked = (o) => marks.has(page + "/" + o.id);
const folder = (k) => (["racas", "habitantes"].includes(k) ? "classes" : k);
for (const e of document.querySelectorAll("[data-icon]"))
  e.innerHTML = icon(e.dataset.icon);
const tabs = (list) =>
  `<div class="tabs">${list.map(([id, label, glyph]) => `<button type="button" data-tab="${id}" class="${group === id ? "active" : ""}">${icon(glyph)}${label}</button>`).join("")}</div><div class="count" aria-live="polite"></div>`;
function pick(name, label, glyph, choices) {
  return `<label class="select">${icon(glyph)}<select aria-label="${label}" id="${name}">${[[label, ""], ...choices.map((v) => (Array.isArray(v) ? v : [v, v]))].map(([l, k]) => `<option value="${esc(k)}">${esc(l)}</option>`).join("")}</select>${icon("down")}</label>`;
}
function header() {
  document.title = info[page][0] + " · Guia de Sacramento";
  $("nav").innerHTML = ["bestiario", "itens", "classes", "mapa"]
    .map(
      (k) =>
        `<a href="#${k}" class="${k === folder(page) ? "active" : ""}">${icon(info[k][1])}${info[k][0]}</a>`,
    )
    .join("");
  $("h1").textContent = info[page][0];
  $("#hero p").textContent = info[page][2];
  document.body.classList.toggle("atlas", page === "mapa");
}
function home() {
  header();
  q = filter = order = level = "";
  pg = 1;
  group = folder(page) === "classes" ? page : "all";
  last = page;
  let fields = "";
  if (page === "bestiario")
    fields = pick(
      "filter",
      "Todas as regiões",
      "pin",
      uniq(D.bestiario.flatMap((a) => a.regions || [])),
    );
  if (page === "itens")
    fields =
      pick("filter", "Todas as categorias", "grid", D.cats) +
      pick(
        "rar",
        "Todas as raridades",
        "spark",
        uniq(D.itens.map((o) => o.rar)),
      );
  if (page === "habitantes")
    fields = pick(
      "filter",
      "Todas as cidades",
      "pin",
      uniq(D.habitantes.map((a) => a.city)),
    );
  let levels = ["bestiario", "itens"].includes(page);
  if (levels)
    fields += pick("lvl", "Todos os níveis", "level", [
      "1 – 5",
      "6 – 10",
      "11 – 20",
      "21 – 40",
      "41 – 60",
      "61 +",
    ]);
  $("#tools").innerHTML =
    `<label class="search">${icon("search")}<input aria-label="Pesquisar" type="search" placeholder="${info[page][3]}"></label>` +
    fields +
    pick("sort", "Destaques", "sort", [
      ["Nome A – Z", "az"],
      ...(levels
        ? [
            ["Menor nível", "lo"],
            ["Maior nível", "hi"],
          ]
        : []),
      ...(page === "bestiario"
        ? [
            ["Maior vida", "hp"],
            ["Maior ataque", "atk"],
          ]
        : []),
    ]);
  $("#tabs").innerHTML = tabs(
    folder(page) === "classes"
      ? [
          ["classes", "Vocações", "user"],
          ["racas", "Raças", "spark"],
          ["habitantes", "Habitantes", "pin"],
          ["fav", "Salvos", "mark"],
        ]
      : page === "itens"
        ? [
            ["all", "Todos", "grid"],
            ["gear", "Equipamentos", "weapons"],
            ["use", "Consumíveis", "bag"],
            ["craft", "Materiais", "spark"],
            ["trail", "Trilhas", "paw"],
            ["fav", "Salvos", "mark"],
          ]
        : [
            ["all", "Todos", "grid"],
            ["mob", "Criaturas", "paw"],
            ["trail", "Trilhas", "pin"],
            ["boss", "Chefes", "crown"],
            ["plan", "Projetos", "spark"],
            ["fav", "Salvos", "mark"],
          ],
  );
  $("#tools input").oninput = () => {
    pg = 1;
    draw();
  };
  $("#tools").onchange = (e) => {
    if (e.target.matches("select")) {
      pg = 1;
      draw();
    }
  };
  draw();
}
function art(o, k) {
  let [s, i] = o.im.split(":"),
    z = [
      "armas",
      "bens",
      "oficios",
      "objetos",
      "magias",
      "oficina",
      "selva",
      "vale",
      "abismo",
    ].includes(s)
      ? 5
      : 4;
  let pos =
    ((i % z) * 100) / (z - 1) +
    "% " +
    (Math.floor(i / z) * 100) / (z - 1) +
    "%";
  let src = `img/${s}.webp`,
    hue = 0;
  const trail = ["trilhas", "forja", "oficina"].includes(s);
  const high = k === "bestiario" && ["jade", "cinza", "cadinho"].includes(o.id);
  if (k === "itens" && i !== undefined && !trail) {
    if (o.color) {
      let [r, g, b] = o.color
        .slice(1)
        .match(/../g)
        .map((v) => parseInt(v, 16));
      hue = Math.round(
        (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI,
      );
    } else if (
      ["Materiais", "Gemas e runas", "Magias", "Poções"].includes(o.cat) &&
      !["armas"].includes(s)
    )
      hue = [...o.id].reduce((v, c) => v + c.charCodeAt(0), 0) % 310;
    else if (o.rar !== "comum")
      hue = { raro: 190, incomum: 18, épico: 265, lendário: 340 }[o.rar] || 0;
    if (o.cat === "Poções" || o.cat === "Magias") hue = 0;
  }
  return `<div class="art ${k === "itens" ? "item" : ""}" role="img" aria-label="${esc(o.n)}">${i === undefined ? `<img class="paint" loading="lazy" alt="" src="${src}">` : `<div class="paint sheet${trail ? " trailSheet" : ""}${high ? " highPortrait" : ""}" style="--image:url('${src}');--pos:${pos};--sz:${z * 100}% ${z * 100}%;filter:hue-rotate(${hue}deg)"></div>`}</div>`;
}
function value(name, glyph, num) {
  return `<span class="value ${glyph}" title="${name}" aria-label="${name} ${num}">${icon(glyph)}${num}</span>`;
}
function statRow(o) {
  return `<div class="stats">${value("Vida", "hp", fmt(o.h))}${value("Ataque", "sword", fmt(o.a))}${value("Defesa fixa", "def", 0)}</div>`;
}
function star(o) {
  return `<button class="star" aria-label="Salvar ${esc(o.n)}" title="Salvar nos favoritos" aria-pressed="${marked(o)}" data-save="${o.id}">${icon("mark")}</button>`;
}
function card(o) {
  let badge = o.l ? "Nv. " + o.l : "",
    stats = "",
    location = "",
    glyph = "pin",
    plan = o.mode === "Projeto";
  if (page === "bestiario") {
    if (plan) badge = "Projeto";
    else if (o.b) badge = icon("crown") + " Nv. " + o.l;
    stats = statRow(o);
    location = o.regions?.[0] || "";
  } else if (page === "itens") {
    glyph = "level";
    location = o.cat;
    stats = `<div class="stats"><span class="${o.rar}">${cap(o.rar)}</span>${value("Carga", "bag", o.w + " un.")}</div>`;
  } else if (page === "classes") {
    location = o.cat;
    glyph = "user";
    stats = `<div class="stats"><small>${icon("spark")} ${o.skill.length} magias e técnicas</small></div>`;
  } else if (page === "habitantes") {
    location = o.city;
    stats = `<div class="stats"><small>${esc(o.role)}</small></div>`;
  } else {
    location = o.height;
    glyph = "user";
  }
  return `<article class="card">${art(o, page)}${badge ? `<span class="badge ${o.b && !plan ? "boss" : ""}">${badge}</span>` : ""}${star(o)}
 <div class="info"><h2><a class="open" href="#${page}/${o.id}">${esc(o.n)}</a></h2><div class="loc">${location ? icon(glyph) + "<span>" + esc(location) + "</span>" : ""}</div>${stats}</div></article>`;
}
function cap(t) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function draw() {
  const q = norm($("#tools input").value.trim()),
    filter = $("#filter")?.value,
    rar = $("#rar")?.value,
    level = $("#lvl")?.value,
    ord = $("#sort").value;
  let [lo, hi] = (level?.match(/\d+/g) || []).map(Number);
  const category = {
    gear: D.cats.slice(0, 7),
    use: ["Alimentos", "Poções", "Pílulas", "Munição", "Pergaminhos"],
    craft: ["Materiais", "Gemas e runas", "Pedras de habilidade", "Sementes"],
  };
  const matches = {
    trail: (o) => o.recipes || D.spells[o.id]?.prey || /^(trilhas|forja):/.test(o.im),
    mob: (o) => !o.b && o.pt,
    boss: (o) => o.b && (o.pt || o.mode === "Evento"),
    plan: (o) => o.mode === "Projeto",
    fav: marked,
  };
  items = D[page].filter((o) => {
    if (
      (group in matches && !matches[group](o)) ||
      (category[group] && !category[group].includes(o.cat))
    )
      return false;
    if (
      (filter &&
        !(
          o.regions?.includes(filter) ||
          o.cat === filter ||
          o.city === filter
        )) ||
      (rar && rar !== o.rar)
    )
      return false;
    if (lo && (!o.l || o.l < lo || (hi && o.l > hi))) return false;
    if (!q) return true;
    return norm(
      [
        o.n,
        o.cat,
        o.regions,
        o.role,
        o.city,
        o.skill?.map((id) => D.spells[id].name),
        o.mat,
        o.cl && by.classes.get(o.cl)?.n,
        o.family,
        o.source,
      ]
        .filter(Boolean)
        .join(" "),
    ).includes(q);
  });
  if (ord)
    items.sort(
      (a, b) =>
        ({
          lo: a.l - b.l,
          hi: b.l - a.l,
          hp: b.h - a.h,
          atk: b.a - a.a,
          az: a.n.localeCompare(b.n, "pt"),
        })[ord],
    );
  $(".count").innerHTML =
    `<strong>${fmt(items.length)}</strong> ${items.length === 1 ? "resultado" : "resultados"}`;
  $("#content").innerHTML = items.length
    ? `<div class="grid">${items
        .slice((pg - 1) * 24, pg * 24)
        .map(card)
        .join("")}</div>`
    : `<div class="empty">${group === "fav" ? "Nenhum favorito nesta seleção. Use o marcador na imagem para salvar uma ficha." : "Nenhuma ficha encontrada."}<button class="small" data-reset>Limpar filtros</button></div>`;
  let max = Math.ceil(items.length / 24);
  $("#pages").innerHTML =
    max <= 1
      ? ""
      : Array.from({ length: max }, (_, j) => j + 1)
          .map((j) =>
            Math.abs(j - pg) <= 1 || j === 1 || j === max
              ? `<button data-pg="${j}" class="${j === pg ? "active" : ""}">${j}</button>`
              : j === pg - 2 || j === pg + 2
                ? "…"
                : "",
          )
          .join("");
}

const section = (name, html) =>
  html ? `<section class="section"><h3>${name}</h3>${html}</section>` : "";
const fact = (k, v) =>
  v == null || v === ""
    ? ""
    : `<div class="row"><span>${k}</span><b>${v}</b></div>`;
const chip = (k, id, text) =>
  by[k]?.has(id)
    ? `<a class="chip" href="#${k}/${id}">${esc(text || by[k].get(id).n)}</a> `
    : "";
const mapChip = (key, text = "Ver no mapa") =>
  `<a class="chip" href="#mapa/${key}">${icon("pin")} ${esc(text)}</a>`;
function bossName(s) {
  return D.bestiario.find((m) => m.b && (m.pt || m.mode === "Evento") && norm(m.n) === norm(s.boss));
}
function tactic(m) {
  let notes = [];
  if (m.mode === "Esgoto")
    notes.push(
      "Limpe a sala antes de enfrentar o chefe. Atravesse a ponte e lute em chão seco, com espaço para recuar.",
    );
  if (m.mode === "Evento")
    notes.push("A aparição só ocorre durante um evento, sem coordenadas fixas. Limpe a área próxima antes de iniciar o combate.");
  if (m.mode === "Abismo" || m.mode === "Coliseu")
    notes.push("Conclua as 11 masmorras comuns. Siga o ponto vermelho no mapa do andar e atravesse os canais pelas pontes. Enfrente o guardião em terreno aberto.");
  if (m.mode === "Chefe do mundo" || m.mode === "")
    notes.push(
      "Elimine a patrulha ao redor. Mantenha o combate perto do ponto marcado para que o chefe não volte à base e fique imune.",
    );
  if (m.mode === "Chefe de masmorra" || m.mode === "Guardião de andar")
    notes.push(
      "Limpe o corredor central antes de entrar pela direita na câmara do chefe. Use a área livre entre os pilares para circular.",
    );
  if (m.p)
    notes.push(
      "Leve antídoto e cure o veneno antes de gastar uma poção de vida.",
    );
  if (m.weak)
    notes.push("Priorize " + m.weak + " para aproveitar o bônus de dano.");
  notes.push(
    m.r
      ? "O projétil segue a direção definida no início do ataque. Assim que vir o brilho, esquive para o lado e ataque enquanto ele recarrega."
      : m.speed > 120
        ? "Espere a aproximação com a defesa pronta. Faça uma esquiva lateral durante o preparo, acerte um golpe e se afaste."
        : "Recue assim que ele preparar o golpe. Volte depois do arco de ataque para acertar um ou dois golpes curtos.",
  );
  return notes.map((s) => `<p>${s}</p>`).join("");
}
function monster(o) {
  const plan = o.mode === "Projeto",
    locations = o.pt || [],
    spots = locations.filter((i) => places[i].k === "Caçada");
  const skill = o.r ? "Projétil mágico" : "Sem magia · combate corpo a corpo";
  let html =
    statRow(o) +
    `<p class="fine">${plan ? "Estimativa de projeto. Sem aparição confirmada." : "Valores de referência. A distância da cidade, o andar e as variantes de elite alteram o combate. A defesa fixa é zero."}</p>`;
  if (o.desc) html += `<p>${esc(cap(o.desc))}</p>`;
  html += section(
    "Combate",
    fact("Magias", plan ? "A definir" : skill + (o.p ? " · Veneno" : "")) +
      fact(
        "Fraqueza",
        plan
          ? "A definir"
          : o.weak
            ? cap(o.weak) + " · +25% de dano base"
            : o.r
              ? "Esquiva lateral durante o disparo"
              : "Ataques fora do alcance corpo a corpo",
      ) +
      fact("Família", esc(o.family)),
  );
  if (!plan && o.b) html += section("Como derrotar", tactic(o));
  let location = locations.length
    ? `<p>${esc(o.regions.join(" · "))}</p>${mapChip(o.id, spots.length ? "Ver caçadas (" + fmt(spots.length) + ")" : "Ver no mapa")}`
    : " ";
  if (o.mode === "Evento") location = "Somente em eventos, em local variável.";
  if (o.fl?.length)
    location += `<details><summary>Andares e atributos por encontro</summary>${o.fl.map(([i, f, l, h, a]) => fact(esc(places[i].n) + (places[i].n.startsWith("Coliseu") ? " · +" : " · −") + f, "Nv. " + l + " · " + fmt(h) + " PV · " + fmt(a) + " ATQ")).join("")}</details>`;
  html += section("Onde encontrar", location);
  if (o.recipes) html += section(
    "Oficina da cidade",
    "<p>O material tem 55% de chance de cair a cada vitória. Abra o grimório com K dentro de uma cidade para usá-lo.</p>" +
      o.recipes.map((id) => chip("itens", id)).join(""),
  );
  const unlock = Object.values(D.spells).filter(
    (s) => s.prey === o.id || (s.boss && norm(s.boss) === norm(o.n)),
  );
  html += section(
    o.recipes ? "Técnica de caça" : "Magia exclusiva",
    unlock.map((s) => chip("itens", s.id)).join(""),
  );
  return (
    html +
    section(
      plan ? "Materiais previstos" : "Recompensas possíveis",
      (o.loot || []).map((id) => chip("itens", id)).join(""),
    )
  );
}
function spell(s) {
  const boss = s.boss && bossName(s);
  return `<div class="spell">${page === "classes" ? art(by.itens.get(s.id), "itens") : ""}<strong>${esc(s.name)}</strong><span>Nv. ${s.level} · ${s.mp} MP · ${s.cd} s</span><p>${esc(s.desc)}</p>${boss ? "Exclusiva · Derrote " + chip("bestiario", boss.id) : s.prey ? "Vença " + s.need + " vezes · " + chip("bestiario", s.prey) : "<small>Automática com a escola ativa</small>"}</div>`;
}
function detailText(o) {
  if (page === "bestiario") return monster(o);
  if (page === "itens") {
    const s = D.spells[o.id],
      src = o.need && D.bestiario.find((m) => norm(m.n) === norm(o.need));
    return (
      (s
        ? spell(s)
        : `<p>${esc(o.effect || "Sem bônus de combate registrado.")}</p>`) +
      section(
        "Atributos",
        fact("Categoria", o.cat) +
          fact("Raridade", `<span class="${o.rar}">${cap(o.rar)}</span>`) +
          fact("Nível mínimo", o.l || "Sem requisito de personagem") +
          fact("Peso na mochila", o.w === 1 ? "1 unidade" : "Sem carga") +
          fact(
            "Valor de referência",
            o.price ? fmt(o.price) + " de ouro" : "",
          ) +
          fact(
            "Vocação",
            s
              ? s.schools.map((k) => chip("classes", k)).join("")
              : chip("classes", o.cl),
          ) +
          fact("Recarga", o.cd ? o.cd + " s" : "") +
          fact("Tipo", esc(o.sub)) +
          fact("Dimensões", esc(o.size)) +
          fact("Mãos", o.hands || ""),
      ) +
      section(
        "Como conseguir",
        `<p>${s ? (s.prey ? "Alcance o nível mínimo com a escola ativa. Vitórias anteriores contra a espécie também contam." : s.boss ? "Vença o chefe indicado e atinja o nível mínimo com a escola ativa." : "Alcance o nível indicado com a escola ativa, em qualquer região.") + " Abra o grimório com K, prepare a técnica e use 4 para conjurar." : esc(o.source || (!o.fromMob ? "Origem sem confirmação." : ""))}</p>` +
          (o.fromMob || []).map((id) => chip("bestiario", id)).join(""),
      ) +
      section(
        "Receitas da oficina",
        (o.recipes || []).map((id) => chip("itens", id)).join(""),
      ) +
      section(
        "Materiais da receita",
        o.mat
          ? `<p>${esc(o.mat)}</p>${src ? chip("bestiario", src.id) : ""}`
          : "",
      )
    );
  }
  if (page === "classes")
    return (
      `<p>${esc(o.desc)}</p>` +
      section(
        "Como começar",
        o.learn.length
          ? "Na árvore, avance pelo ramo indicado e gaste um ponto na especialização." +
              o.learn
                .map(([base, path, l]) => fact(base, path + " · Nv. " + l))
                .join("")
          : "Escolha esta origem na criação do personagem.",
      ) +
      section(
        "Grimório",
        "<p>As técnicas comuns são aprendidas automaticamente em qualquer região com a escola ativa. Para as exclusivas, vença também o chefe indicado. Use <kbd>K</kbd> para preparar e <kbd>4</kbd> para conjurar.</p>" +
          o.skill
            .map((id) => D.spells[id])
            .sort((a, b) => a.level - b.level)
            .map(spell)
            .join(""),
      ) +
      section(
        "Ramos da árvore",
        o.paths
          .map(
            ([n, a, b, c, key]) =>
              `<details><summary>${esc(n)} · ${esc(key)}</summary>${[a, b, c]
                .filter(Boolean)
                .map((s) => `<p>${esc(s)}</p>`)
                .join("")}</details>`,
          )
          .join(""),
      ) +
      section(
        "Atributos de referência",
        `<div class="attrs">${Object.entries(o.attrs)
          .map(([a, n]) => fact(a, n))
          .join("")}</div>`,
      )
    );
  if (page === "racas")
    return `<p>${esc(o.desc)}</p>${fact("Altura", o.height)}${section("Traço racial", esc(o.trait))}`;
  const i = places.findIndex((p) => p.k === "Cidade" && p.n === o.city);
  return (
    fact("Função", esc(o.role)) +
    fact("Cidade", esc(o.city)) +
    fact("Posição inicial", o.xy?.join(", ")) +
    (i >= 0 ? mapChip("p" + i, "Localizar cidade") : "")
  );
}
function detail(o) {
  let badge = o.b
    ? "Chefe"
    : o.cat && page !== "habitantes"
      ? o.cat
      : page === "habitantes"
        ? "Habitante"
        : "Criatura";
  dlg.innerHTML = `<button class="close" aria-label="Fechar ficha">${icon("close")}</button>${art(o, page)}
 <div class="body"><div class="eyebrow">${o.mode === "Projeto" ? "Projeto · " : ""}${badge} ${o.l ? " · Nv. " + o.l : ""}</div><h2 id="detailName">${esc(o.n)}</h2>${detailText(o)}
 ${o.model && o.model !== o.im ? section("Modelo 3D do catálogo", art({ ...o, im: o.model }, page)) : ""}
 </div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function closeSheet() {
  location.hash = page;
}
dlg.oncancel = (e) => {
  e.preventDefault();
  closeSheet();
};
dlg.onclick = (e) => {
  if (
    e.target.closest(".close") ||
    (e.target === dlg && e.clientX < dlg.getBoundingClientRect().left)
  )
    closeSheet();
};
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  const { tab, save, pg: num, reset } = b.dataset;
  if (save != null) {
    const id = page + "/" + save;
    if (marks.has(id)) marks.delete(id);
    else marks.add(id);
    try {
      localStorage.setItem("sacra-guia", JSON.stringify([...marks]));
    } catch {}
    if (group === "fav") {
      if (items.length % 24 === 1 && pg > 1) pg--;
      draw();
    } else b.setAttribute("aria-pressed", marks.has(id));
  }
  if (tab) {
    if (folder(page) === "classes" && tab !== "fav" && tab !== page) {
      location.hash = tab;
      return;
    }
    group = tab;
    pg = 1;
    document
      .querySelectorAll(".tabs button")
      .forEach((el) => el.classList.toggle("active", el === b));
    draw();
  }
  if (num) {
    pg = +num;
    draw();
    $("#tools").scrollIntoView({ block: "start" });
  }
  if (reset !== undefined) home();
});
function route() {
  let [k, id] = location.hash.substring(1).split("/");
  page = info[k] && Object.hasOwn(info, k) ? k : "bestiario";
  if (cleanup) {
    cleanup();
    cleanup = null;
  }
  if (page !== last || page === "mapa") {
    if (dlg.open) dlg.close();
    window.scrollTo(0, 0);
    if (page === "mapa") {
      header();
      atlas(id);
      last = page;
      return;
    }
    home();
  }
  const o = by[page]?.get(id);
  if (o) detail(o);
  else dlg.close();
}
window.addEventListener("hashchange", route);

route();

function atlas(id) {
  $("#tabs").innerHTML = "";
  $("#pages").innerHTML = "";
  const creature = by.bestiario.get(id),
    point = id?.match(/^p(\d+)$/),
    specific = point ? places[+point[1]] : null;
  let kind = creature ? "Ficha" : specific?.k || "Cidade",
    active = -1,
    zoom = 1,
    x = 0.5,
    y = 0.5,
    hits = [],
    dots = [],
    listLimit = 40;
  const types = [
    "Cidade",
    "Caçada",
    "Chefe",
    "Masmorra",
    "Esgoto",
    "Minério",
    "Portal",
  ];
  const colors = [
    "#ffdc89",
    "#86efca",
    "#ff8467",
    "#cda5ff",
    "#86d9ff",
    "#f1d9c7",
    "#ff8dca",
  ];
  $("#tools").innerHTML =
    `<label class="search">${icon("search")}<input aria-label="Pesquisar mapa" type="search" placeholder="Buscar cidade, criatura ou local..."></label><button class="small" id="allMap">Visão geral</button>`;
  $("#content").innerHTML =
    `<div class="mapActions">${(creature ? ["Ficha", ...types] : types).map((k) => `<button class="small" data-kind="${k}"><i style="background:${colors[types.indexOf(k)] || "white"}"></i>${esc(k === "Ficha" ? creature.n : k)}</button>`).join("")}</div>
 <div class="mapLayout"><div id="world"><canvas aria-label="Mapa de Sacramento. Selecione também pela lista de locais."></canvas>
 <div class="zoom"><button aria-label="Aproximar" data-zoom="1.6">+</button><button aria-label="Afastar" data-zoom="0.625">−</button></div><span id="coords"></span></div>
 <aside><div id="point"></div><div id="matches"></div></aside></div><p class="fine">Use a roda do mouse para ampliar e arraste para explorar. As coordenadas indicam o centro da área ou a entrada do local. Norte para cima.</p>`;
  const frame = $("#world"),
    c = $("canvas"),
    g = c.getContext("2d"),
    img = new Image(),
    input = $("#tools input");
  const [W, H] = D.size;
  let w, h, sw, sh;
  const view = (p) => [w / 2 + (p.x / W - x) * sw, h / 2 + (p.y / H - y) * sh];
  function paint() {
    if (!img.naturalWidth) return;
    const scale = window.devicePixelRatio || 1;
    w = frame.clientWidth;
    h = frame.clientHeight;
    c.width = w * scale;
    c.height = h * scale;
    g.scale(scale, scale);
    sw = Math.min(w, (h * W) / H) * zoom;
    sh = (sw * H) / W;
    x = Math.max(
      Math.min(0.5, w / 2 / sw),
      Math.min(Math.max(0.5, 1 - w / 2 / sw), x),
    );
    y = Math.max(
      Math.min(0.5, h / 2 / sh),
      Math.min(Math.max(0.5, 1 - h / 2 / sh), y),
    );
    g.drawImage(img, w / 2 - x * sw, h / 2 - y * sh, sw, sh);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    dots = [];
    const labels = [];
    for (const i of hits) {
      const p = places[i],
        [a, b] = view(p);
      if (a < -10 || b < -10 || a > w + 10 || b > h + 10) continue;
      dots.push([i, a, b]);
      const color = colors[types.indexOf(p.k)];
      let r = i === active ? 8 : p.k === "Caçada" ? 2.3 : 5;
      g.fillStyle = color;
      g.lineWidth = r > 4 ? 2 : 1;
      g.strokeStyle = "#151616";
      g.beginPath();
      g.arc(a, b, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      if (i === active) {
        g.strokeStyle = "#fff";
        g.beginPath();
        g.arc(a, b, 12, 0, Math.PI * 2);
        g.stroke();
      }
      if (
        p.k === "Cidade" ||
        i === active ||
        (p.k !== "Caçada" && (hits.length < 14 || zoom > 3))
      )
        labels.push([a, b, i]);
    }
    const used = [];
    for (const [a, b, i] of labels.sort(
      (a, b) => (b[2] === active) - (a[2] === active),
    )) {
      let label = places[i].n.split(",")[0];
      if (label.length > 32) label = label.slice(0, 31) + "…";
      g.font = "600 " + (w < 650 ? 10 : 13) + "px system-ui";
      let len = g.measureText(label).width / 2 + 6,
        xx = Math.max(len, Math.min(w - len, a)),
        yy = b > 30 ? b - 21 : b + 20;
      if (
        used.some(
          ([u, v, l]) => Math.abs(xx - u) < len + l && Math.abs(yy - v) < 23,
        )
      )
        continue;
      g.fillStyle = "#12100ee0";
      g.fillRect(xx - len, yy - 10, len * 2, 21);
      g.fillStyle = "#fff1ca";
      g.fillText(label, xx, yy);
      used.push([xx, yy, len]);
    }
  }
  function list() {
    $("#matches").innerHTML =
      `<b>${fmt(hits.length)} ${hits.length === 1 ? "local" : "locais"}</b>` +
      hits
        .slice(0, listLimit)
        .map((i) => {
          let p = places[i];
          return `<button data-pt="${i}" class="${active === i ? "active" : ""}">${esc(p.n)} <span>${p.x}, ${p.y}</span></button>`;
        })
        .join("") +
      (hits.length > listLimit ? '<button id="more">Ver mais</button>' : "");
  }
  function select(i, focus) {
    active = i;
    const p = places[i];
    if (focus) {
      x = p.x / W;
      y = p.y / H;
      zoom = Math.max(zoom, 3);
    }
    $("#point").innerHTML =
      `<small>${p.k} · X ${p.x} / Y ${p.y}</small><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p>${p.t.map((k) => chip("bestiario", k)).join("")}`;
    list();
    paint();
  }
  const indexes = places.map((p) =>
    norm([p.n, p.d, ...p.t.map((k) => by.bestiario.get(k)?.n)].join(" ")),
  );
  function apply() {
    let q = norm(input.value.trim());
    document
      .querySelectorAll("[data-kind]")
      .forEach((e) => e.classList.toggle("active", e.dataset.kind === kind));
    hits = (
      kind === "Ficha"
        ? creature.pt || []
        : places.map((p, i) => i).filter((i) => kind === places[i].k || !kind)
    ).filter((i) => !q || indexes[i].includes(q));
    active = -1;
    listLimit = 40;
    $("#point").innerHTML = "";
    if (hits.length === 1) select(hits[0], true);
    else {
      list();
      paint();
    }
  }
  function reset() {
    zoom = 1;
    x = y = 0.5;
    paint();
  }
  input.oninput = () => {
    kind = input.value.trim() ? "" : "Cidade";
    reset();
    apply();
  };
  $("#allMap").onclick = () => {
    input.value = "";
    kind = "Cidade";
    reset();
    apply();
  };
  $("#content").onclick = (e) => {
    let btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.kind) {
      kind = btn.dataset.kind;
      input.value = "";
      reset();
      apply();
    }
    if (btn.dataset.pt) select(+btn.dataset.pt, true);
    if (btn.dataset.zoom) {
      zoom = Math.max(1, Math.min(26, zoom * +btn.dataset.zoom));
      paint();
    }
    if (btn.id === "more") {
      listLimit += 60;
      list();
    }
  };
  c.onwheel = (e) => {
    e.preventDefault();
    let prev = zoom;
    zoom = Math.min(26, Math.max(1, zoom * (e.deltaY > 0 ? 0.8 : 1.25)));
    x += ((e.offsetX - w / 2) / sw) * (1 - prev / zoom);
    y += ((e.offsetY - h / 2) / sh) * (1 - prev / zoom);
    paint();
  };
  let drag;
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    drag = [e.offsetX, e.offsetY, x, y];
  };
  c.onpointermove = (e) => {
    if (!sw) return;
    if (drag) {
      x = drag[2] - (e.offsetX - drag[0]) / sw;
      y = drag[3] - (e.offsetY - drag[1]) / sh;
      paint();
    }
    let a = Math.round((x + (e.offsetX - w / 2) / sw) * W),
      b = Math.round((y + (e.offsetY - h / 2) / sh) * H);
    $("#coords").textContent =
      a >= 0 && a < W && b >= 0 && b < H ? "X " + a + "   Y " + b : "";
  };
  c.onpointercancel = () => (drag = null);
  c.onpointerup = (e) => {
    if (drag && Math.hypot(drag[0] - e.offsetX, drag[1] - e.offsetY) < 5) {
      let nearest,
        min = 18;
      for (let [i, a, b] of dots) {
        let d = Math.hypot(a - e.offsetX, b - e.offsetY);
        if (d < min) {
          min = d;
          nearest = i;
        }
      }
      if (nearest != null) select(nearest, false);
    }
    drag = null;
  };
  apply();
  if (specific) select(+point[1], true);
  const watch = new ResizeObserver(paint);
  watch.observe(frame);
  img.onload = paint;
  img.src = "img/mapa.webp";
  cleanup = () => {
    watch.disconnect();
    img.onload = null;
    $("#content").onclick = null;
  };
}
