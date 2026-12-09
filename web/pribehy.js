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
const PRIBEHY_KONTAKT = null;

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
    const track = el("ul", { class: "stories__track", tabindex: "0", "aria-label": "Příběhy rodin, posouvejte do stran" },
      list.map((p, i) => card(p, i, list.length)));
    const step = (dir) => () => {
      const first = track.querySelector(".story");
      const w = first ? first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
      track.scrollBy({ left: dir * w, behavior: "smooth" });
    };
    const prev = el("button", { class: "stories__btn", type: "button", "aria-label": "Předchozí příběh" }, "←");
    const next = el("button", { class: "stories__btn", type: "button", "aria-label": "Další příběh" }, "→");
    prev.addEventListener("click", step(-1));
    next.addEventListener("click", step(1));
    const update = () => {
      prev.disabled = track.scrollLeft <= 8;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    };
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    box.append(track, el("div", { class: "stories__nav" }, prev, next));
    update();
  }

  function renderSend() {
    const box = $("#story-send");
    if (!box) return;
    const k = PRIBEHY_KONTAKT;
    if (!k) {
      box.append(el("p", { class: "story-send__soon", text: "Adresu pro příběhy právě zakládáme." }));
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
