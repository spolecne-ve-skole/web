// Vyrobí samostatnou stránku pro každý příběh: web/pribehy/<id>.html z dat ve web/pribehy-data.js.
// Spuštění: node skripty/pribehy.mjs   (spouští se i při každém nasazení, viz .github/workflows/pages.yml)
// Stránky, které už v datech nejsou, smaže. Verze CSS (?v=…) přebírá z web/pribehy.html.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = join(dirname(fileURLToPath(import.meta.url)), "..", "web");
const OUT = join(WEB, "pribehy");
const SITE = "https://spolecneveskole.cz";
const PRIBEHY = createRequire(import.meta.url)(join(WEB, "pribehy-data.js"));

const index = readFileSync(join(WEB, "pribehy.html"), "utf8");
const ver = (file) => (index.match(new RegExp(`${file.replace(".", "\\.")}\\?v=([\\w-]+)`)) || [])[1] || "1";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const ids = new Set();
for (const p of PRIBEHY) {
  if (!/^[a-z0-9-]+$/.test(p.id || "")) throw new Error(`Příběh „${p.nadpis}“ nemá platné id (malá písmena bez diakritiky, číslice, pomlčka).`);
  if (ids.has(p.id)) throw new Error(`Id „${p.id}“ je dvakrát.`);
  ids.add(p.id);
  for (const k of ["nadpis", "kdo", "text"]) if (!p[k]) throw new Error(`Příběh ${p.id} nemá ${k}.`);
  if (p.obrazek) for (const f of [`images/pribehy/${p.obrazek}-800.webp`, `images/pribehy/${p.obrazek}-1200.webp`, `images/pribehy/sdileni/${p.obrazek}.jpg`])
    if (!existsSync(join(WEB, f))) throw new Error(`Příběh ${p.id}: chybí obrázek ${f}.`);
}

function page(p, i) {
  const n = PRIBEHY.length;
  const prev = PRIBEHY[(i - 1 + n) % n], next = PRIBEHY[(i + 1) % n];
  const url = `${SITE}/pribehy/${p.id}`;
  const desc = p.citat || (Array.isArray(p.text) ? p.text[0] : p.text);
  const meta = [p.skola, p.podpora].filter(Boolean).join(", ");
  const paras = (Array.isArray(p.text) ? p.text : [p.text]).map((t) => `          <p>${esc(t)}</p>`).join("\n");
  const img = p.obrazek ? `
      <figure class="tale__fig">
        <img src="../images/pribehy/${p.obrazek}-1200.webp" srcset="../images/pribehy/${p.obrazek}-800.webp 800w, ../images/pribehy/${p.obrazek}-1200.webp 1200w" sizes="(max-width: 900px) 100vw, 56rem" width="1200" height="800" alt="${esc(p.obrazekPopis)}">
      </figure>` : "";
  const og = p.obrazek ? `
  <meta property="og:image" content="${SITE}/images/pribehy/sdileni/${p.obrazek}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">` : "";
  const pager = n > 1 ? `
      <nav class="tale__pager" aria-label="Další příběhy">
        <a class="tale__step tale__step--prev" href="${prev.id}.html"><span class="tale__dir">Předchozí příběh</span><span class="tale__steptitle">${esc(prev.nadpis)}</span></a>
        <a class="tale__step tale__step--next" href="${next.id}.html"><span class="tale__dir">Další příběh</span><span class="tale__steptitle">${esc(next.nadpis)}</span></a>
      </nav>` : "";

  return `<!DOCTYPE html>
<!-- Vygenerováno skriptem skripty/pribehy.mjs z web/pribehy-data.js. Ručně neupravujte. -->
<html lang="cs">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.nadpis)} – Příběhy rodin a škol – Společně ve škole</title>
  <meta name="description" content="${esc((p.model ? "Ilustrativní příběh: " : "") + desc)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Společně ve škole">
  <meta property="og:title" content="${esc(p.nadpis)}">
  <meta property="og:description" content="${esc((p.model ? "Ilustrativní příběh: " : "") + desc)}">
  <meta property="og:url" content="${url}">${og}
  <link rel="stylesheet" href="../styles.css?v=${ver("styles.css")}">
  <link rel="stylesheet" href="../podpora.css?v=${ver("podpora.css")}">
  <link rel="stylesheet" href="../pribehy.css?v=${ver("pribehy.css")}">
</head>
<body>
  <a class="skip" href="#obsah">Přejít na obsah</a>

  <header class="top">
    <div class="wrap top__in">
      <a class="brand" href="../index.html">Společně ve škole</a>
      <nav aria-label="Hlavní navigace">
        <ul class="nav">
          <li><a href="../proc-novela.html">Novela</a></li>
          <li><a href="../fakta.html">Fakta</a></li>
          <li><a href="../deti.html">Děti</a></li>
          <li><a href="../pribehy.html" aria-current="page">Příběhy</a></li>
          <li><a class="nav__cta" href="../petice.html">Petice</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="obsah">
    <article class="tale wrap">
      <p class="tale__back"><a href="../pribehy.html#pribeh-${p.id}">Všechny příběhy</a></p>
      <header class="tale__head">
        <h1 class="tale__title">${esc(p.nadpis)}</h1>
        <p class="tale__meta"><span>${esc(p.kdo)}</span>${meta ? `<span>${esc(meta)}</span>` : ""}</p>
        ${p.model ? `<p class="tale__model">Příběh inspirovaný skutečnými zkušenostmi, převyprávěný v první osobě a upravený pro ochranu soukromí. Nejde o doslovné svědectví konkrétní osoby.</p>` : ""}
      </header>${img}
      <div class="tale__body">
        <div class="tale__text">
${paras}
        </div>
${p.hrozi ? `        <p class="story__risk"><strong>Co hrozí: </strong>${esc(p.hrozi)}</p>\n` : ""}${p.pravidlo ? `        <p class="story__rule"><strong>Pravidlo novely: </strong>${esc(p.pravidlo)}${p.odkaz ? ` <a href="../${esc(p.odkaz)}">V rozboru</a>` : ""}</p>\n` : ""}${p.model ? `        <p class="tale__model">Také máte zkušenost s podporou ve škole? Pošlete nám vlastní příběh. Před zveřejněním vám upravený text pošleme ke schválení.</p>\n` : ""}      </div>

      <section class="tale__cta" aria-label="Co můžete udělat">
        <p>Na dnešní podobě inkluze se nemusíme shodnout. Samotné snížení úvazků asistentů pedagoga bez funkční náhrady ale neřeší potíže ve třídách a může je ještě prohloubit. Spojme se za změnu, která zajistí potřebnou pomoc dětem i učitelům. Nejdřív zajistěme lepší podporu, teprve potom omezujme tu současnou.</p>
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
        <p class="tale__actions"><a href="../pribehy.html#poslat">Poslat náš příběh</a></p>
      </section>${pager}
    </article>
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
  </footer>
<!-- Cloudflare Web Analytics -->
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "3ccf4f5d51e64c489ed46b9188bf3817"}'></script>
<!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

mkdirSync(OUT, { recursive: true });
PRIBEHY.forEach((p, i) => writeFileSync(join(OUT, `${p.id}.html`), page(p, i)));
for (const f of readdirSync(OUT)) if (f.endsWith(".html") && !ids.has(f.slice(0, -5))) unlinkSync(join(OUT, f));
console.log(`Stránky příběhů: ${PRIBEHY.length} (${[...ids].join(", ")})`);
