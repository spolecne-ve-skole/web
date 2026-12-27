/* My, děti – stránka s čísly o dětech s podporou a speciálních školách. Data: deti-data.js (DETI). */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined) n.append(kid);
    return n;
  };
  const SVGNS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs = {}, text) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const fmt = (x, d = 0) => x.toLocaleString("cs-CZ", { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/ /g, " ");
  const pct = (a, b) => fmt((a / b) * 100, 0) + " %";
  // podíl ze všech žáků běžných tříd; malé podíly s desetinou, aby nevyšla nula
  const share = (n) => { const p = (n / DETI.bezne.zaci) * 100; return p < 0.1 ? "pod 0,1 % žáků" : `${fmt(p, p < 1 ? 1 : 0)} % žáků`; };
  const css = getComputedStyle(document.documentElement);
  const C = { ap: css.getPropertyValue("--s1").trim(), spec: css.getPropertyValue("--s2").trim() };

  const D = DETI, B = D.bezne, A = D.asistent, S = D.specialni;
  const po = B.po; // stupeň 1..5
  const newClasses = Math.round(A.deti / S.prumer_trida / 100) * 100;

  /* ---------- Tooltip ---------- */
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y + 14;
    if (left + r.width > innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > innerHeight - 8) top = y - r.height - 14;
    left = Math.max(8, Math.min(left, innerWidth - r.width - 8));
    top = Math.max(8, Math.min(top, innerHeight - r.height - 8));
    tip.style.left = left + "px"; tip.style.top = top + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  window.addEventListener("scroll", hideTip, { passive: true });
  function hover(node, html) {
    node.setAttribute("tabindex", "0");
    node.addEventListener("mousemove", (e) => showTip(html, e.clientX, e.clientY));
    node.addEventListener("mouseleave", hideTip);
    node.addEventListener("focus", () => { const r = node.getBoundingClientRect(); showTip(html, r.left + r.width / 2, r.top); });
    node.addEventListener("blur", hideTip);
  }

  /* ---------- Hero ---------- */
  function initHero() {
    // sto dětí: bez podpory / 1.–2. stupeň / 3.–5. stupeň, z toho s asistentem
    const n12 = Math.round(((po[0] + po[1]) / B.zaci) * 100);
    const n35 = Math.round(((po[2] + po[3] + po[4]) / B.zaci) * 100);
    const nAp = Math.round((A.deti / B.zaci) * 100);
    const n0 = 100 - n12 - n35;
    const grid = $("#hundred");
    const kinds = [];
    for (let i = 0; i < n0; i++) kinds.push("none");
    for (let i = 0; i < n12; i++) kinds.push("low");
    const nApDots = Math.min(nAp, n35);
    for (let i = 0; i < n35 - nApDots; i++) kinds.push("high");
    for (let i = 0; i < nApDots; i++) kinds.push("ap");
    for (const k of kinds) grid.append(el("i", { class: `dot dot--${k}` }));
    grid.setAttribute("aria-label", `Ze sta dětí v běžné škole jich ${n0} nemá žádnou podporu, ${n12} má 1. nebo 2. stupeň a ${n35} má 3. až 5. stupeň podpory. Z nich ${nAp} má asistenta.`);
    const legend = $("#hundred-legend");
    [["none", `${n0} bez podpůrných opatření`], ["low", `${n12} s 1. nebo 2. stupněm podpory`], ["high", `${n35} s 3. až 5. stupněm`], ["ap", `z nich ${nAp} s asistentem`]]
      .forEach(([k, t]) => legend.append(el("li", {}, el("i", { class: `dot dot--${k}` }), t)));

    const tiles = [
      [fmt(A.deti), `doporučení asistenta pedagoga v běžných třídách. Jedno na ${fmt(B.zaci / A.deti)} žáků.`],
      [fmt(A.osoby_zs), `asistentů pedagoga pracuje v základních školách, dohromady na ${fmt(A.uvazky_zs)} úvazků.`],
      [fmt(A.skoly), `škol z ${fmt(B.skoly)} běžných základních škol má aspoň jedno dítě s asistentem.`],
      [fmt(B.po_celkem), `dětí má nějaké podpůrné opatření. To je ${pct(B.po_celkem, B.zaci)} žáků běžných tříd.`],
    ];
    const box = $("#hero-stats");
    for (const [n, t] of tiles) box.append(el("p", { class: "stat" }, el("strong", { text: n }), el("span", { text: t })));
  }

  /* ---------- Stupně podpory ---------- */
  const LEVELS = [
    {
      who: "Drobné obtíže, zatím bez diagnózy z poradny: pomalejší tempo práce, drobné potíže se čtením, psaním nebo počítáním, zapomínání, kolísavá pozornost. Často jde o dočasný stav, třeba po nemoci nebo v těžkém období. Patří sem i podpora nadaných dětí. Dysgrafie nebo dyslexie zjištěná poradnou je už 2. nebo 3. stupeň.",
      gets: "Úpravy výuky a hodnocení, pedagogická intervence. Škola může sepsat plán pedagogické podpory.",
      decides: "Škola sama, bez poradny. Když to po třech měsících nestačí, doporučí rodičům poradnu.",
      aide: () => "Ne.",
      novela: "Nic nemění.",
    },
    {
      who: "Mírné obtíže, které posoudila poradna. Například specifické poruchy učení a chování (dyslexie, dysgrafie, dyskalkulie, ADHD), mírné vady řeči, mírně oslabený zrak nebo sluch, autismus s mírnými obtížemi, opožděný vývoj, nedostatečná znalost češtiny nebo nadání.",
      gets: "Pomůcky, úpravy obsahu a organizace výuky, případně individuální vzdělávací plán. Hodina speciálně pedagogické péče týdně.",
      decides: "Poradna (PPP nebo SPC), s písemným souhlasem rodiče.",
      aide: () => "Ne.",
      novela: "Nic nemění.",
    },
    {
      who: "Potíže, kvůli kterým je třeba výuku znatelně upravit. Nejčastěji závažné specifické poruchy učení. Dále poruchy chování, autismus, lehké mentální postižení, slabozrakost nebo nedoslýchavost, tělesné postižení, těžší vady řeči nebo neznalost češtiny.",
      gets: "Individuální vzdělávací plán, pomůcky, 2 hodiny speciálně pedagogické péče týdně. Asistent pedagoga na 9 až 27 hodin týdně, pokud ho poradna doporučí.",
      decides: "Poradna, s písemným souhlasem rodiče.",
      aide: () => `Má ho asi ${fmt((A.deti_podle_stupne["3"] / po[2]) * 10)} z 10 dětí (${fmt(A.deti_podle_stupne["3"])} doporučení).`,
      novela: "Asistenta už nedostane dítě, ale škola: 5 hodin týdně za každé dítě do společného balíku. Škola, kde je ve třídách v průměru méně než 15 žáků, nedostane za tyto děti nic.",
    },
    {
      who: "Závažné potíže: středně těžké a těžké mentální postižení, těžké zrakové nebo sluchové postižení, závažné vady řeči, autismus, závažné tělesné postižení nebo závažné poruchy chování.",
      gets: "Asistent pedagoga na 32 nebo 36 hodin týdně, tlumočník znakového jazyka, případně další učitel nebo speciální pedagog. 3 hodiny speciálně pedagogické péče týdně.",
      decides: "Poradna, s písemným souhlasem rodiče.",
      aide: () => `Asistent je v tomto stupni běžný (${fmt(A.deti_podle_stupne["4"])} doporučení se 4. stupněm).`,
      novela: "Škola dostane 24 hodin týdně za dítě a 8 hodin v družině, bez ohledu na velikost tříd. Dnes má dítě asistenta na 32 nebo 36 hodin.",
    },
    {
      who: "Nejtěžší zdravotní postižení, zpravidla více vad najednou.",
      gets: "Třída se 4 dětmi, nejvýše 6. Až tři pedagogové ve třídě: asistent na 36 hodin, další učitel, speciální pedagog. 4 hodiny speciálně pedagogické péče týdně.",
      decides: "Poradna, s písemným souhlasem rodiče.",
      aide: () => `Ano, na 36 hodin. V běžných třídách je takových dětí jen ${fmt(po[4])}.`,
      novela: "Stejně jako u 4. stupně: 24 hodin týdně za dítě a 8 hodin v družině.",
    },
  ];

  function initLevels() {
    const box = $("#levels");
    const max = Math.max(...po);
    LEVELS.forEach((L, i) => {
      const n = po[i];
      const d = el("details", { class: "level", id: `stupen-${i + 1}` },
        el("summary", { class: "level__sum" },
          el("span", { class: `level__n lv--${i + 1}`, text: String(i + 1) }),
          el("span", { class: "level__name", text: `${i + 1}. stupeň` }),
          el("span", { class: "level__bar" }, el("i", { class: `lv--${i + 1}`, style: `width:${Math.max(0.6, (n / max) * 100)}%` })),
          el("span", { class: "level__count" }, el("strong", { text: fmt(n) }), ` dětí`),
          el("span", { class: "level__pct", text: share(n) }),
        ),
        el("dl", { class: "level__body" },
          el("dt", { text: "Pro koho" }), el("dd", { text: L.who }),
          el("dt", { text: "Co dítě dostane" }), el("dd", { text: L.gets }),
          el("dt", { text: "Kdo rozhoduje" }), el("dd", { text: L.decides }),
          el("dt", { text: "Asistent" }), el("dd", { text: L.aide() }),
          el("dt", { text: "Co mění novela" }), el("dd", { class: i >= 2 ? "level__nov" : null, text: L.novela }),
        ));
      box.append(d);
    });
    // 3. stupeň otevřít rovnou, týká se ho většina dětí s asistentem
    $("#stupen-3").open = true;
  }

  /* ---------- Speciální školy ---------- */
  function initUnits() {
    const rows = [
      { cls: "ap", n: A.deti, label: "dětí s asistentem v běžných třídách", sub: `${fmt(A.skoly)} běžných škol` },
      { cls: "spec", n: S.zaci, label: "dětí ve všech speciálních školách a třídách dohromady", sub: `${fmt(S.skoly)} speciálních škol a ${fmt(S.bezne_skoly_se_spec_tridou)} běžných škol se speciální třídou, ${fmt(S.tridy)} tříd` },
    ];
    const box = $("#units");
    for (const r of rows) {
      const sq = el("div", { class: "units__grid", "aria-hidden": "true" });
      const k = Math.round(r.n / 100);
      for (let i = 0; i < k; i++) sq.append(el("i", { class: `unit unit--${r.cls}` }));
      box.append(el("div", { class: "units__row" },
        el("p", { class: "units__label" }, el("strong", { text: fmt(r.n) }), " ", r.label, el("span", { class: "units__sub", text: r.sub })),
        sq));
    }
  }

  function initReasons() {
    const items = [
      [`${fmt(newClasses)}`, "nových tříd by bylo potřeba",
        `Speciální třída má podle vyhlášky 6 až 14 dětí, při těžším postižení 4 až 6. Dnes v ní je průměrně ${fmt(S.prumer_trida, 1)} dítěte. Pro ${fmt(Math.round(A.deti / 1000))} tisíc dětí by to znamenalo asi ${fmt(newClasses)} nových tříd. Víc, než kolik jich dnes je v celé republice (${fmt(S.tridy)}). Každá potřebuje učebnu a speciálního pedagoga.`],
      [fmt(S.obce_se_spec), "obcí má speciální školu nebo třídu",
        `Běžnou základní školu má ${fmt(B.obce)} obcí. Pro většinu dětí by speciální škola znamenala každý den dojíždět do jiného města, bez sourozenců a kamarádů.`],
      ["§ 16", "bez rodičů to nejde",
        "Do speciální třídy může dítě jít jen na písemnou žádost rodiče, s doporučením poradny a jen když je to v jeho zájmu. A jen při postiženích, která vyjmenovává zákon. Přesunout děti proti vůli rodičů nelze (§ 16 odst. 9 školského zákona)."],
      [fmt(A.uvazky_spec_tridy), "úvazků asistentů je i ve speciálních třídách",
        "Asistenti pracují i ve speciálních školách. Dítě, které asistenta potřebuje, ho potřebuje i tam. Přesunem by asistenti nezmizeli, jen by se děti odvezly ze své školy."],
    ];
    const box = $("#reasons");
    for (const [n, h, p] of items) box.append(el("article", { class: "reason" },
      el("p", { class: "reason__n", text: n }),
      el("div", {}, el("h3", { text: h }), el("p", { text: p }))));
  }

  /* ---------- Kapacity speciálních škol (rejstřík) ---------- */
  function initCap() {
    const P = D.kapacita;
    const [y, m, d] = P.rejstrik_ke_dni.split("-").map(Number);
    document.querySelectorAll(".kap-date").forEach((n) => { n.textContent = `${d}. ${m}. ${y}`; });
    const left = A.deti - P.spec_volno;
    const specAvg = P.spec_zaci / S.tridy_ve_specialnich_skolach; // průměrná třída speciální školy
    const needClasses = Math.round(P.spec_volno / specAvg / 100) * 100;
    $("#cap-sub").textContent = `Podle rejstříku smějí speciální školy učit ${fmt(P.spec_kapacita)} žáků. Chodí jich ${fmt(P.spec_zaci)} (${pct(P.spec_zaci, P.spec_kapacita)}). Na papíře je tedy volných ${fmt(P.spec_volno)} míst. Kdyby se všechna zaplnila dětmi s asistentem, zůstalo by jich ${fmt(left)} bez místa. Kapacita v rejstříku je jen povolený strop. Neznamená, že škola má volné učebny a učitele. Zaplnit ji by znamenalo otevřít asi ${fmt(needClasses)} nových speciálních tříd a najít pro ně speciální pedagogy. I běžné školy mají podle rejstříku ${pct(P.bezne_kapacita - P.bezne_zaci, P.bezne_kapacita)} míst volných.`;

    const plot = $("#plot-cap");
    const narrow = plot.clientWidth < 640;
    const W = narrow ? plot.clientWidth : 900, left0 = narrow ? 2 : 270, right = narrow ? 10 : 30, rowH = narrow ? 64 : 48, top = 4;
    const max = Math.max(P.spec_kapacita, A.deti);
    const bw = W - left0 - right, x = (v) => (v / max) * bw;
    const H = top + 2 * rowH + 4;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Speciální školy: ${fmt(P.spec_zaci)} žáků a ${fmt(P.spec_volno)} volných míst podle rejstříku. Dětí s asistentem v běžných třídách: ${fmt(A.deti)}.` });
    const defs = svg("defs");
    const pat = svg("pattern", { id: "hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    pat.append(svg("rect", { width: 6, height: 6, fill: "#fff" }), svg("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: C.spec, "stroke-width": 2.2 }));
    defs.append(pat); s.append(defs);
    const off = narrow ? 18 : 0;
    const label = (txt, yy) => narrow ? svg("text", { x: 0, y: yy + 13, class: "bar-label" }, txt) : svg("text", { x: left0 - 10, y: yy + 22, "text-anchor": "end", class: "bar-label" }, txt);
    // řádek 1: kapacita speciálních škol
    let yy = top;
    const g1 = svg("g", { class: "bar-row" });
    g1.append(label("Speciální školy podle rejstříku", yy));
    g1.append(svg("rect", { x: left0, y: yy + off + 6, width: x(P.spec_zaci), height: 26, rx: 3, fill: C.spec }));
    g1.append(svg("rect", { x: left0 + x(P.spec_zaci) + 2, y: yy + off + 7, width: Math.max(0, x(P.spec_volno) - 3), height: 24, rx: 3, fill: "url(#hatch)", stroke: C.spec, "stroke-width": 1.5 }));
    g1.append(svg("text", { x: left0 + 8, y: yy + off + 24, class: "bar-in" }, narrow ? fmt(P.spec_zaci) : `${fmt(P.spec_zaci)} žáků`));
    g1.append(svg("text", { x: left0 + x(P.spec_zaci) + 10, y: yy + off + 24, class: "bar-in bar-in--dark" }, narrow ? fmt(P.spec_volno) : `${fmt(P.spec_volno)} volných míst`));
    g1.append(svg("rect", { x: 0, y: yy, width: W, height: rowH, fill: "transparent" }));
    hover(g1, `<strong>Speciální školy (${fmt(S.skoly)})</strong><br>Kapacita v rejstříku ${fmt(P.spec_kapacita)}<br>Žáci ${fmt(P.spec_zaci)}<br>Volno ${fmt(P.spec_volno)}`);
    s.append(g1);
    // řádek 2: děti s asistentem
    yy += rowH;
    const g2 = svg("g", { class: "bar-row" });
    g2.append(label("Děti s asistentem v běžných třídách", yy));
    g2.append(svg("rect", { x: left0, y: yy + off + 6, width: x(A.deti), height: 26, rx: 3, fill: C.ap }));
    g2.append(svg("text", { x: left0 + 8, y: yy + off + 24, class: "bar-in" }, narrow ? fmt(A.deti) : `${fmt(A.deti)} dětí`));
    g2.append(svg("rect", { x: 0, y: yy, width: W, height: rowH, fill: "transparent" }));
    hover(g2, `<strong>Děti s asistentem v běžných třídách</strong><br>${fmt(A.deti)}<br>Do volných míst by se vešlo ${pct(P.spec_volno, A.deti)}`);
    s.append(g2);
    plot.append(s);
    plot.append(el("p", { class: "size__legend cap-legend" },
      el("span", {}, el("i", { class: "size__key", style: `background:${C.spec}` }), "žáci speciálních škol"),
      el("span", {}, el("i", { class: "size__key cap-key" }), "volná místa podle rejstříku"),
      el("span", {}, el("i", { class: "size__key", style: `background:${C.ap}` }), "děti s asistentem v běžných třídách")));
  }

  /* ---------- Kraje ---------- */
  function legend(id, items) {
    const box = $(id);
    for (const [c, t] of items) box.append(el("span", {}, el("i", { style: `background:${c}` }), t));
  }

  function initKraje() {
    const K = D.kraje.map((k) => ({ ...k, total: k.spec_zaci + k.deti_s_ap, factor: (k.spec_zaci + k.deti_s_ap) / k.spec_zaci })).sort((a, b) => b.factor - a.factor);
    const lo = K[K.length - 1], hi = K[0];
    const kraj = (k) => k.nazev === "Praha" || k.nazev === "Vysočina" ? k.nazev : `${k.nazev.replace(/ý$/, "ém")} kraji`;
    const inK = (k) => k.nazev === "Praha" ? "v Praze" : k.nazev === "Vysočina" ? "na Vysočině" : `${/^[SZŠŽ]/.test(k.nazev) ? "ve" : "v"} ${kraj(k)}`;
    $("#kraje-intro").textContent = `Kdyby se děti s asistentem přesunuly do speciálních škol ve svém kraji, musely by speciální školy všude vyrůst. Nejméně ${inK(lo)}, o ${pct(lo.deti_s_ap, lo.spec_zaci)}. Nejvíc ${inK(hi)}, na ${fmt(hi.factor, 1)}násobek.`;
    legend("#legend-kraje", [[C.spec, "děti ve speciálních školách a třídách dnes"], [C.ap, "děti s asistentem v běžných třídách"]]);

    const plot = $("#plot-kraje");
    const narrow = plot.clientWidth < 640;
    const W = narrow ? plot.clientWidth : 900, rowH = 32, top = 4, left = narrow ? 132 : 150, right = narrow ? 44 : 80;
    const H = top + K.length * rowH + 22;
    const max = Math.max(...K.map((k) => k.total));
    const bw = W - left - right, x = (v) => (v / max) * bw;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Děti ve speciálních školách a děti s asistentem v běžných třídách podle krajů" });
    // mřížka
    for (let v = 0; v <= max; v += narrow ? 4000 : 2000) {
      s.append(svg("line", { x1: left + x(v), x2: left + x(v), y1: top, y2: H - 18, class: "grid" }));
      s.append(svg("text", { x: left + x(v), y: H - 4, "text-anchor": v === 0 && left < 10 ? "start" : "middle", class: "axis" }, fmt(v)));
    }
    K.forEach((k, i) => {
      const y = top + i * rowH;
      const g = svg("g", { class: "bar-row" });
      g.append(svg("text", { x: left - 10, y: y + 19, "text-anchor": "end", class: "bar-label" }, k.nazev));
      g.append(svg("rect", { x: left, y: y + 6, width: x(k.spec_zaci), height: 18, rx: 3, fill: C.spec }));
      g.append(svg("rect", { x: left + x(k.spec_zaci) + 2, y: y + 6, width: Math.max(0, x(k.deti_s_ap) - 2), height: 18, rx: 3, fill: C.ap }));
      g.append(svg("text", { x: left + x(k.total) + 8, y: y + 19, class: "bar-val" }, `${fmt(k.factor, 1)}×`));
      g.append(svg("rect", { x: 0, y, width: W, height: rowH, fill: "transparent" }));
      s.append(g);
      hover(g, `<strong>${k.nazev}</strong><br>${fmt(k.spec_zaci)} dětí ve speciálních školách a třídách (${fmt(k.spec_tridy)} tříd)<br>${fmt(k.deti_s_ap)} dětí s asistentem v běžných třídách<br>Speciální školy by musely vyrůst ${fmt(k.factor, 1)}×<br>Volná místa ve speciálních školách podle rejstříku: ${fmt(k.kap_spec_volno)}`);
    });
    plot.append(s);

    const heads = ["Kraj", "Děti s asistentem", "Speciální školy", "Běžné školy se spec. třídou", "Speciální třídy", "Děti ve spec. třídách", "Volná místa ve spec. školách", "Kolikrát víc"];
    const t = el("table", {}, el("thead", {}, el("tr", {}, ...heads.map((h) => el("th", { scope: "col", text: h })))));
    const tb = el("tbody");
    for (const k of K) tb.append(el("tr", {}, el("td", { text: k.nazev }),
      ...[k.deti_s_ap, k.spec_skoly, k.bezne_skoly_se_spec_tridou, k.spec_tridy, k.spec_zaci, k.kap_spec_volno].map((v) => el("td", { text: fmt(v) })),
      el("td", { text: `${fmt(k.factor, 1)}×` })));
    tb.append(el("tr", { class: "total" }, el("td", { text: "Česko" }),
      ...[A.deti, S.skoly, S.bezne_skoly_se_spec_tridou, S.tridy, S.zaci, D.kapacita.spec_volno].map((v) => el("td", { text: fmt(v) })),
      el("td", { text: `${fmt((A.deti + S.zaci) / S.zaci, 1)}×` })));
    t.append(tb);
    $("#table-kraje").append(t);
  }

  /* ---------- Druh postižení ---------- */
  function initDruh() {
    const R = D.druh;
    const get = (name) => R.find((r) => r.druh === name);
    const specTot = S.zaci_podle_druhu_celkem, bezTot = D.bezne_zp_podle_druhu_celkem;
    const sMain = get("mentální postižení").specialni + get("více vad").specialni;
    const lighter = ["závažné poruchy učení", "závažné poruchy chování", "závažné vady řeči"].map(get);
    const bLight = lighter.reduce((s, r) => s + r.bezne, 0), sLight = lighter.reduce((s, r) => s + r.specialni, 0);
    $("#druh-intro").textContent = `Speciální třídy dnes slouží hlavně dětem s mentálním postižením nebo s více vadami najednou. Ty tvoří ${pct(sMain, specTot)} jejich žáků. Děti se zdravotním postižením v běžných třídách mají většinou něco jiného: závažnou poruchu učení, chování nebo řeči (${pct(bLight, bezTot)}). Takových dětí je v běžných třídách ${fmt(bLight)}, ve speciálních třídách jen ${fmt(sLight)}.`;
    $("#druh-cap").innerHTML = `Zdroj: <a href="https://dsia.msmt.cz/vystupy/region/data/M03_2026.xlsx">výkaz M 3</a>, oddíly VIII a IX, <a href="https://dsia.msmt.cz/vystupy/region/vu_region2026.html">MŠMT, výkonová data 2026</a>, stav k 30. 9. 2026. Běžné třídy: jen děti s postižením podle § 16 odst. 9 školského zákona, které zjistila poradna (${fmt(bezTot)}). Statistika neříká, jaké postižení mají právě děti s asistentem. Děti s autismem a další vadou jsou ve skupině „více vad“. Bez nejmenších skupin (hluchoslepí).`;
    legend("#legend-druh", [[C.spec, "ve speciálních třídách"], [C.ap, "v běžných třídách"]]);

    const rows = [...R].sort((a, b) => (b.specialni + b.bezne) - (a.specialni + a.bezne));
    const plot = $("#plot-druh");
    const narrow = plot.clientWidth < 640;
    // na úzkém displeji popisek nad pruhy, aby se dlouhé názvy neořízly
    const W = narrow ? plot.clientWidth : 900, rowH = narrow ? 62 : 46, top = 4, left = narrow ? 2 : 200, right = narrow ? 56 : 80, off = narrow ? 18 : 0;
    const H = top + rows.length * rowH + 22;
    const max = Math.max(...rows.map((r) => Math.max(r.specialni, r.bezne)));
    const bw = W - left - right, x = (v) => (v / max) * bw;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Děti se zdravotním postižením ve speciálních a v běžných třídách podle druhu postižení" });
    for (let v = 0; v <= max; v += narrow ? 20000 : 10000) {
      s.append(svg("line", { x1: left + x(v), x2: left + x(v), y1: top, y2: H - 18, class: "grid" }));
      s.append(svg("text", { x: left + x(v), y: H - 4, "text-anchor": v === 0 && left < 10 ? "start" : "middle", class: "axis" }, fmt(v)));
    }
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      const g = svg("g", { class: "bar-row" });
      g.append(narrow
        ? svg("text", { x: 0, y: y + 14, class: "bar-label" }, r.druh)
        : svg("text", { x: left - 10, y: y + 25, "text-anchor": "end", class: "bar-label" }, r.druh));
      g.append(svg("rect", { x: left, y: y + off + 5, width: Math.max(1, x(r.specialni)), height: 16, rx: 3, fill: C.spec }));
      g.append(svg("text", { x: left + Math.max(1, x(r.specialni)) + 6, y: y + off + 17, class: "bar-val bar-val--s" }, fmt(r.specialni)));
      g.append(svg("rect", { x: left, y: y + off + 23, width: Math.max(1, x(r.bezne)), height: 16, rx: 3, fill: C.ap }));
      g.append(svg("text", { x: left + Math.max(1, x(r.bezne)) + 6, y: y + off + 35, class: "bar-val bar-val--s" }, fmt(r.bezne)));
      g.append(svg("rect", { x: 0, y, width: W, height: rowH, fill: "transparent" }));
      s.append(g);
      hover(g, `<strong>${r.druh}</strong><br>${fmt(r.specialni)} ve speciálních třídách<br>${fmt(r.bezne)} v běžných třídách`);
    });
    plot.append(s);

    const t = el("table", {}, el("thead", {}, el("tr", {}, ...["Druh postižení", "Ve speciálních třídách", "V běžných třídách"].map((h) => el("th", { scope: "col", text: h })))));
    const tb = el("tbody");
    for (const r of rows) tb.append(el("tr", {}, el("td", { text: r.druh }), el("td", { text: fmt(r.specialni) }), el("td", { text: fmt(r.bezne) })));
    tb.append(el("tr", { class: "total" }, el("td", { text: "Celkem, včetně menších skupin" }), el("td", { text: fmt(specTot) }), el("td", { text: fmt(bezTot) })));
    t.append(tb);
    $("#table-druh").append(t);
  }

  /* ---------- Metoda ---------- */
  function initMethod() {
    const items = [
      `Všechna čísla jsou z výkazů MŠMT M 3 a R 13 za základní školy, stav k ${D.stav}. Data za jednotlivé školy zveřejňuje MŠMT v databázi DSIA.`,
      `Děti s asistentem: počet doporučení asistenta pedagoga v běžných třídách (příloha R 43). Dítě má zpravidla jedno doporučení, přesný počet dětí výkaz neuvádí. Poradny doporučily asistenty v rozsahu ${fmt(A.uvazky_doporucene)} úvazků, školy žádají peníze na ${fmt(A.uvazky_financovane)}, protože jeden asistent často pomáhá víc dětem.`,
      `Asistenti: fyzické osoby a úvazky v základních školách (výkaz R 13, ř. 1401d). Asistent, který pracuje ve více školách stejného ředitelství, je započten jednou. Z úvazků je ${fmt(A.uvazky_spec_tridy)} ve speciálních třídách.`,
      `Stupně podpory: děti podle převažujícího stupně podpůrných opatření v běžných třídách (oddíl IV). Dítě s opatřeními více stupňů je započteno jednou. Proto je doporučení asistenta se 4. stupněm (${fmt(A.deti_podle_stupne["4"])}) víc než dětí se 4. stupněm (${fmt(po[3])}).`,
      `Speciální školy a třídy: třídy zřízené podle § 16 odst. 9 školského zákona (oddíl X). Speciální škola je škola, která má jen speciální třídy. Bez tříd při dětských domovech se školou a výchovných ústavech.`,
      `Nové třídy: ${fmt(A.deti)} dětí děleno dnešní průměrnou velikostí speciální třídy ${fmt(S.prumer_trida, 1)}, zaokrouhleno na stovky.`,
      "Obce: podle kódu obce, kde škola nebo její pracoviště sídlí.",
      `Volná místa ve speciálních školách: nejvyšší povolený počet žáků základní školy z rejstříku škol (stav k ${D.kapacita.rejstrik_ke_dni.split("-").reverse().map(Number).join(". ")}) minus žáci k 30. 9. 2026. Jen školy, které mají pouze speciální třídy. Jde o rejstříkovou rezervu. Skutečná dostupnost míst závisí také na prostoru a personálu.`,
      "Obsah stupňů podpory: vyhláška č. 27/2016 Sb., příloha 1, znění od 1. 9. 2026. Podmínky zařazení do speciální třídy: § 16 odst. 9 školského zákona a § 19 až 21 vyhlášky.",
    ];
    const box = $("#method");
    for (const t of items) box.append(el("li", { text: t }));
  }

  initHero();
  initLevels();
  initUnits();
  initReasons();
  initMethod();
  let chartWidth = 0;
  function renderCharts() {
    const width = $("#plot-cap").clientWidth;
    if (!width || width === chartWidth) return;
    chartWidth = width;
    hideTip();
    for (const id of ["#plot-cap", "#plot-kraje", "#plot-druh", "#legend-kraje", "#legend-druh", "#table-kraje", "#table-druh"]) $(id).replaceChildren();
    initCap();
    initKraje();
    initDruh();
  }
  renderCharts();
  new ResizeObserver(renderCharts).observe($("#plot-cap"));
})();
