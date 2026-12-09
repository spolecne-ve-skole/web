/* Společně ve škole – příběhy rodin.
   Každý příběh zveřejňujeme jen se souhlasem rodiče, anonymně a po jeho schválení konečného textu.
   Nepatří sem jméno dítěte, školy ani obce. U malých škol by podle nich šlo dítě poznat.

   Formát jednoho příběhu:
   {
     nadpis: "Krátký výstižný nadpis",
     kdo: "maminka chlapce, 7 let",
     skola: "malá vesnická škola",
     podpora: "3. stupeň, asistentka 20 hodin týdně",
     text: ["Odstavec.", "Další odstavec."],
     hrozi: "Co rodině hrozí po novele, jednou nebo dvěma větami."
   }
*/
const PRIBEHY = [];

/* Kam lidé posílají příběhy. Dokud je null, tlačítko se nezobrazí.
   Příklad: { typ: "email", adresa: "pribehy@example.cz" } nebo { typ: "formular", url: "https://…" } */
const PRIBEHY_KONTAKT = { typ: "formular", url: "https://tally.so/r/2jeGZb" };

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

  function card(p, i, n) {
    return el("li", { class: "story", "aria-label": `Příběh ${i + 1} z ${n}` },
      el("h3", { class: "story__title", text: p.nadpis }),
      el("p", { class: "story__meta" },
        p.kdo ? el("span", { text: p.kdo }) : null,
        [p.skola, p.podpora].some(Boolean) ? el("span", { text: [p.skola, p.podpora].filter(Boolean).join(", ") }) : null),
      el("div", { class: "story__text" }, (Array.isArray(p.text) ? p.text : [p.text]).map((t) => el("p", { text: t }))),
      p.hrozi ? el("p", { class: "story__risk" }, el("strong", { text: "Co hrozí: " }), p.hrozi) : null);
  }

  function render(list) {
    const box = $("#stories");
    if (!box) return;
    box.replaceChildren();
    if (!list.length) {
      box.append(el("p", { class: "stories__empty", text: "První příběhy právě sbíráme. Pošlete nám ten svůj." }));
      return;
    }
    box.append(el("ul", { class: "stories__list" }, list.map((p, i) => card(p, i, list.length))));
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
