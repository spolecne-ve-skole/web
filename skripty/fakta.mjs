// Vyrobí samostatnou stránku pro každé téma: web/fakta/<id>.html z web/fakta-data.js.
// Spuštění: node skripty/fakta.mjs (spouští se i při každém nasazení).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = join(dirname(fileURLToPath(import.meta.url)), "..", "web");
const OUT = join(WEB, "fakta");
const SITE = "https://spolecneveskole.cz";
const { topics, sources } = createRequire(import.meta.url)(join(WEB, "fakta-data.js"));
const versions = readFileSync(join(WEB, "index.html"), "utf8") + readFileSync(join(WEB, "fakta.html"), "utf8");
const ver = (file) => (versions.match(new RegExp(`${file.replace(".", "\\.")}\\?v=([\\w-]+)`)) || [])[1] || "1";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const citations = (keys = []) => keys.length ? ` <span class="fact-cites">${keys.map((key, index) => {
  const source = sources[key];
  if (!source) throw new Error(`neznámý zdroj citace ${key}`);
  const label = keys.length === 1 ? "zdroj" : String(index + 1);
  const accessible = keys.length === 1 ? `Zdroj: ${source[0]}` : `Zdroj ${index + 1}: ${source[0]}`;
  return `<a href="${esc(source[1])}" target="_blank" rel="noopener" title="${esc(source[0])}" aria-label="${esc(accessible)}">${label}</a>`;
}).join(", ")}</span>` : "";
const rendered = (item) => typeof item === "string" ? esc(item) : `${esc(item.text)}${citations(item.sources)}`;
const paragraphs = (items = []) => items.map((p) => `          <p>${rendered(p)}</p>`).join("\n");
const bullets = (items = []) => items.length ? `\n          <ul>\n${items.map((p) => `            <li>${rendered(p)}</li>`).join("\n")}\n          </ul>` : "";

function validateCitations(topic) {
  const claims = [topic.answer, topic.honest, topic.amendment];
  for (const section of topic.sections) claims.push(...(section.paragraphs || []), ...(section.bullets || []));
  for (const item of claims) {
    if (!item || typeof item === "string") continue;
    for (const key of item.sources || []) {
      if (!sources[key]) throw new Error(`${topic.id}: neznámý zdroj citace ${key}`);
      if (!topic.sources.includes(key)) throw new Error(`${topic.id}: citace ${key} chybí v seznamu zdrojů tématu`);
    }
  }
}

function chartSection() {
  return `
      <section class="fact-section fact-section--wide" aria-labelledby="grafy-title">
        <h2 id="grafy-title">Výsledky v grafech</h2>
        <figure class="chart" id="chart-countries">
          <h3 class="chart__title">Výsledky klesají i tam, kde děti oddělují</h3>
          <p class="chart__sub">Změna výsledku v matematice PISA mezi lety 2012 a 2025, v bodech. Barva podle podílu žáků 2. stupně, kteří se učí mimo běžné školy.</p>
          <div class="legend" id="legend-countries"></div>
          <div class="chart__plot" id="plot-countries"></div>
          <figcaption>Zdroj: OECD PISA 2012–2025, <a href="https://stat.link/mrq53f">tabulka I.B1.2a.38</a>; podíl mimo běžné školy <a href="https://www.european-agency.org/resources/publications/EASIE-2022-2023-CCR">EASIE 2022/23</a> (indikátor 1.4, bez speciálních tříd). Hranice 2,5 % je zvolená pro přehlednost.</figcaption>
          <details class="chart__table"><summary>Zobrazit jako tabulku</summary><div id="table-countries"></div></details>
        </figure>

        <figure class="chart" id="chart-cz">
          <h3 class="chart__title">České výsledky kolísají od roku 2000, ne od reformy</h3>
          <p class="chart__sub">Výsledky českých patnáctiletých v PISA, body. Svislá čára označuje reformu společného vzdělávání v roce 2016.</p>
          <div class="legend" id="legend-cz"></div>
          <div class="chart__plot" id="plot-cz"></div>
          <figcaption>Zdroj: OECD, <a href="https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/czechia_da39e131-en.html">PISA 2025 Country Note Czechia</a>; ČŠI, národní zpráva <a href="https://csicr.cz/html/2019/Narodni_zprava_PISA_2018/resources/_pdfs_/PISA_2018_narodni_zprava_37.pdf">PISA 2018</a>. Srovnatelné výsledky z matematiky jsou od roku 2003, z přírodních věd od roku 2006.</figcaption>
          <details class="chart__table"><summary>Zobrazit jako tabulku</summary><div id="table-cz"></div></details>
        </figure>
      </section>`;
}

function smallSchoolsPage() {
  const classes = JSON.parse(readFileSync(join(WEB, "male-skoly-tridy.json"), "utf8"));
  const model = classes.all;
  // Úvod je pevně označený příklad pro celou ČR / všichni / 10 km / 100 %.
  // Sčítáme přesuny všech pracovišť a ročníků za IZO: společný kapacitní limit.
  const map = JSON.parse(readFileSync(join(WEB, "mapa-skol-data.json"), "utf8"));
  const scenario = map.scenarios["under15-all-10-100"];
  if (classes.pupils_date !== "2026-09-30" || classes.pupils_date !== map.pupilsDate ||
      map.registryDate !== "2026-12-18" || model.closed_schools !== scenario.stats.schools ||
      model.transferred_pupils !== scenario.stats.pupils) {
    throw new Error("Nesouhlasí datum nebo počty v mapě a článku. Zkontrolujte také popisky a exporty.");
  }
  const incoming = new Map();
  for (const [, target, , pupils] of scenario.flows) {
    const school = map.sites[target];
    const entry = incoming.get(school.izo) || { school, pupils: 0 };
    entry.pupils += pupils;
    incoming.set(school.izo, entry);
  }
  const fullReceivers = [...incoming.values()].filter(({ school, pupils }) =>
    school.capacity != null && school.enrolled + pupils === school.capacity).length;
  const values = { ...model, increase: model.average_after - model.average_before,
    full_receivers: fullReceivers, receiving_schools: incoming.size,
    unplaced: scenario.stats.unplaced, missing_gps: scenario.stats.missingGpsPupils };
  return readFileSync(join(WEB, "..", "skripty", "sablony", "male-skoly.html"), "utf8")
    .replace(/{{(\w+)}}/g, (_, key) => {
      if (!(key in values)) throw new Error(`Neznámý údaj modelu tříd: ${key}`);
      return new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: key.startsWith("average") || key === "increase" ? 1 : 0 }).format(values[key]);
    });
}

function page(topic, index) {
  if (topic.id === "male-skoly") return smallSchoolsPage();
  const prev = topics[(index - 1 + topics.length) % topics.length];
  const next = topics[(index + 1) % topics.length];
  const url = `${SITE}/fakta/${topic.id}.html`;
  const sourceList = topic.sources.map((key) => {
    const source = sources[key];
    if (!source) throw new Error(`${topic.id}: neznámý zdroj ${key}`);
    return `            <li><a href="${esc(source[1])}" target="_blank" rel="noopener">${esc(source[0])}</a></li>`;
  }).join("\n");
  const sections = topic.sections.map((section) => `
      <section class="fact-section">
        <h2>${esc(section.title)}</h2>
${paragraphs(section.paragraphs)}${bullets(section.bullets)}
      </section>`).join("\n");
  const related = topic.related ? `
        <p class="fact-related"><a href="${esc(topic.related.href)}">${esc(topic.related.text)}</a></p>` : "";
  const scripts = topic.charts ? `
  <div class="tip" id="tip" role="tooltip" hidden></div>
  <script src="../data.js?v=${ver("data.js")}"></script>
  <script src="../app.js?v=${ver("app.js")}"></script>` : "";

  return `<!DOCTYPE html>
<!-- Vygenerováno skriptem skripty/fakta.mjs z web/fakta-data.js. Ručně neupravujte. -->
<html lang="cs">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(topic.title)} – Společně ve škole</title>
  <meta name="description" content="${esc(topic.overview)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="cs_CZ">
  <meta property="og:site_name" content="Společně ve škole">
  <meta property="og:title" content="${esc(topic.title)}">
  <meta property="og:description" content="${esc(topic.overview)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/images/sdileni/fakta.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Fakta a mýty. Portrét Jana Amose Komenského.">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="../styles.css?v=${ver("styles.css")}">
  <link rel="stylesheet" href="../podpora.css?v=${ver("podpora.css")}">
</head>
<body>
  <a class="skip" href="#obsah">Přejít na obsah</a>

  <header class="top">
    <div class="wrap top__in">
      <a class="brand" href="../index.html">Společně ve škole</a>
      <nav aria-label="Hlavní navigace">
        <ul class="nav">
          <li><a href="../proc-novela.html">Novela</a></li>
          <li><a href="../fakta.html" aria-current="page">Fakta</a></li>
          <li><a href="../deti.html">Děti</a></li>
          <li><a href="../pribehy.html">Příběhy</a></li>
          <li><a class="nav__cta" href="../petice.html">Petice</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="obsah">
    <article class="fact-detail">
      <header class="fact-detail__hero">
        <div class="wrap">
          <p class="fact-detail__back"><a href="../fakta.html">Všechna témata</a></p>
          <p class="fact-detail__tag">${esc(topic.tag)}</p>
          <h1>${esc(topic.title)}</h1>
          <p class="lede">${esc(topic.overview)}</p>
        </div>
      </header>

      <div class="wrap fact-detail__content">
${topic.layout === "article" ? "" : `        <section class="fact-section fact-answer" aria-labelledby="kratce-title">
          <h2 id="kratce-title">Krátká odpověď</h2>
          <p>${rendered(topic.answer)}</p>
        </section>

        <section class="fact-section fact-honest" aria-labelledby="fer-title">
          <h2 id="fer-title">Co je na té námitce oprávněné</h2>
          <p>${rendered(topic.honest)}</p>
        </section>`}
${sections}${topic.charts ? chartSection() : ""}
${topic.layout === "article" ? (related ? `        <p class="fact-related"><a href="${esc(topic.related.href)}">${esc(topic.related.text)}</a></p>` : "") : `        <section class="fact-section fact-amendment" aria-labelledby="novela-title">
          <h2 id="novela-title">Co to znamená pro novelu</h2>
          <p>${rendered(topic.amendment)}</p>${related}
        </section>`}

        <section class="fact-section fact-sources" aria-labelledby="zdroje-title">
          <h2 id="zdroje-title">Zdroje</h2>
          <ul>
${sourceList}
          </ul>
        </section>

        <nav class="fact-pager" aria-label="Další témata">
          <a href="${prev.id}.html"><span>Předchozí téma</span>${esc(prev.title)}</a>
          <a href="${next.id}.html"><span>Další téma</span>${esc(next.title)}</a>
        </nav>
      </div>
    </article>

    <section class="sign" aria-labelledby="sign-title">
      <div class="wrap"><div class="sign__in">
        <h2 id="sign-title">Spojme se za podporu, která funguje</h2>
        <p>Na dnešní podobě inkluze se nemusíme shodnout. Samotné snížení úvazků asistentů pedagoga bez funkční náhrady ale neřeší potíže ve třídách a může je ještě prohloubit. Spojme se za změnu, která zajistí potřebnou pomoc dětem i učitelům. Nejdřív zajistěme lepší podporu, teprve potom omezujme tu současnou.</p>
        <p>Další projednávání může podle <a href="https://www.psp.cz/sqw/historie.sqw?o=10&amp;t=354">stránky sněmovního tisku začít 1. února 2027</a>. Leden je proto klíčový: teď je čas dát poslancům najevo, že změna musí zajistit potřebnou pomoc dětem a dobré podmínky pro výuku celé třídy.</p>
        <div class="support-options" role="group" aria-label="Vyberte si, jak nás podpoříte">
          <div>
            <a class="btn" href="https://portal.gov.cz/e-petice/2318-asistenti-pedagoga-tam-kde-je-deti-potrebuji" target="_blank" rel="noopener noreferrer" aria-label="Podepsat petici na gov.cz v nové kartě">Podepsat petici na gov.cz&nbsp;↗</a>
            <span><strong>Tento podpis má pro nás větší váhu,</strong> protože stát ověří vaši totožnost. Přihlásíte se třeba bankovní identitou.</span>
          </div>
          <div>
            <a class="btn" href="https://podpora.spolecneveskole.cz/">Podpořit výzvu e‑mailem</a>
            <span>Bez přihlášení. Zadáte jméno a e‑mail a podporu potvrdíte odkazem ve zprávě.</span>
          </div>
        </div>
        <p class="support-note"><strong>Stačí jedna možnost.</strong> Podporu e‑mailem a podpisy petice počítáme zvlášť.</p>
      </div></div>
    </section>
  </main>

  <footer class="foot">
    <div class="wrap">
      <div class="foot__main">
        <div class="foot__identity">
          <a class="foot__brand" href="../index.html">Společně ve škole</a>
          <p class="foot__about">Rodičovská iniciativa za potřebnou pomoc dětem a kvalitní výuku celé třídy.</p>
          <p class="foot__contact">Napište nám: <a href="mailto:info@spolecneveskole.cz">info@spolecneveskole.cz</a></p>
        </div>
        <nav class="foot__nav" aria-label="Informace o webu">
          <a href="../o-nas.html">Kdo jsme</a>
          <a href="../data-a-metodika.html">Data a metodika</a>
          <a href="../zasady.html">Ochrana osobních údajů</a>
          <a href="https://www.facebook.com/spolecneveskole">Facebook</a>
        </nav>
      </div>
    </div>
  </footer>${scripts}
<!-- Cloudflare Web Analytics -->
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "3ccf4f5d51e64c489ed46b9188bf3817"}'></script>
<!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

mkdirSync(OUT, { recursive: true });
const ids = new Set(topics.map((topic) => topic.id));
topics.forEach((topic, index) => {
  validateCitations(topic);
  writeFileSync(join(OUT, `${topic.id}.html`), page(topic, index));
});
for (const file of readdirSync(OUT)) if (file.endsWith(".html") && !ids.has(file.slice(0, -5))) unlinkSync(join(OUT, file));
console.log(`Stránky faktů: ${topics.length} (${[...ids].join(", ")})`);
