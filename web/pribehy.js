/* Kam lidé posílají příběhy. Dokud je null, tlačítko se nezobrazí.
   Příklad: { typ: "email", adresa: "pribehy@example.cz" } nebo { typ: "formular", url: "https://…" } */
const PRIBEHY_KONTAKT = { typ: "formular", url: "https://tally.so/r/2jeGZb" };

/* Společně ve škole – rozcestník příběhů a formulář. Data jsou v pribehy-data.js. */

(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (v != null && v !== false) n.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null) n.append(kid);
    return n;
  };

  const MAIL_BODY = [
    "Kolik je dítěti let a s čím se ve škole potýká?", "", "",
    "Jakou má podporu a jak mu asistent pomáhá?", "", "",
    "Do jaké školy chodí? (stačí „malá vesnická“ nebo „velká městská“)", "", "",
    "Co by pro vás novela znamenala?", "", "",
    "Souhlasím se zveřejněním upraveného a anonymizovaného příběhu po mém schválení: ano / ne",
  ].join("\n");

  // Karta v rozcestníku: obrázek, nadpis, kdo to je a pravidlo novely. Celý příběh je na vlastní stránce.
  function card(p) {
    const img = p.obrazek ? el("img", {
      class: "tile__img", src: `images/pribehy/${p.obrazek}-800.webp`, alt: "",
      width: "800", height: "533", loading: "lazy", decoding: "async",
    }) : null;
    return el("li", { class: "tile" + (p.model ? " tile--model" : ""), id: `pribeh-${p.id}` },
      el("a", { class: "tile__link", href: `pribehy/${p.id}.html` },
        img,
        el("span", { class: "tile__body" },
          p.model ? el("span", { class: "story__badge", text: "Ilustrativní příběh" }) : null,
          el("h3", { class: "tile__title", text: p.nadpis }),
          el("span", { class: "tile__who", text: p.kdo }),
          p.stitek ? el("span", { class: "tile__rule" }, "Téma: ", el("strong", { text: p.stitek })) : null)));
  }

  function render(list) {
    const box = $("#stories");
    if (!box) return;
    box.replaceChildren();
    if (!list.length) {
      box.append(el("p", { class: "stories__empty", text: "První příběhy právě sbíráme. Pošlete nám ten svůj." }));
      return;
    }
    if (list.some((p) => p.model)) {
      box.append(el("div", { class: "stories__note" },
        el("h2", { text: "Ilustrativní příběhy" }),
        el("p", { text: "Příběhy jsou inspirované skutečnými zkušenostmi rodičů a pracovníků škol. Jsou převyprávěné v první osobě a upravené pro ochranu soukromí; nejde o doslovná svědectví konkrétních osob." }),
        el("p", {}, "Máte vlastní zkušenost? ", el("a", { href: "#poslat", text: "Pošlete nám svůj příběh." }), " Před zveřejněním vám upravený text pošleme ke schválení.")));
    }
    box.append(el("ul", { class: "tiles" }, list.map(card)));
  }

  // Formulář Tally vložený přímo do stránky; výška se přizpůsobí obsahu (embed.js).
  function tallyEmbed(url) {
    const id = url.split("/").filter(Boolean).pop();
    const src = `https://tally.so/embed/${id}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`;
    const frame = el("iframe", { "data-tally-src": src, width: "100%", height: "900", title: "Formulář: Pošlete nám svůj příběh" });
    const load = () => (window.Tally ? window.Tally.loadEmbeds() : (frame.src = src));
    const s = document.createElement("script");
    s.src = "https://tally.so/widgets/embed.js";
    s.onload = load;
    s.onerror = load;
    document.body.append(s);
    return [frame, el("p", { class: "story-send__fallback" }, "Formulář se nenačetl? ",
      el("a", { href: url, target: "_blank", rel: "noopener", text: "Otevřete ho v novém okně." }))];
  }

  function renderSend() {
    const box = $("#story-send");
    if (!box) return;
    const k = PRIBEHY_KONTAKT;
    if (!k) {
      box.append(el("p", { class: "story-send__soon", text: "Formulář pro příběhy právě zakládáme." }));
      return;
    }
    if (k.typ === "formular" && /tally\.so\//.test(k.url)) {
      box.append(...tallyEmbed(k.url));
      return;
    }
    const href = k.typ === "email"
      ? `mailto:${k.adresa}?subject=${encodeURIComponent("Náš příběh")}&body=${encodeURIComponent(MAIL_BODY)}`
      : k.url;
    box.append(el("a", { class: "btn", href, text: "Poslat náš příběh" }));
  }

  window.pribehyRender = render; // pro ruční náhled s ukázkovými daty
  render(PRIBEHY);
  renderSend();
})();
