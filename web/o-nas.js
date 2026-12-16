/* Společně ve škole – stránka Kdo jsme. Data jsou v o-nas-data.js. */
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

  const VIDET = 9;            // kolik položek ve skupině ukázat, zbytek pod tlačítkem
  const SPOJKY = /^(a|ve?|z|ze|s|se|na|do|u|o|pro|spolek|z\.|s\.|o\.|ZŠ|MŠ|klub|centrum|asociace)$/i;

  // Iniciály: u lidí jméno a příjmení, u organizací první dvě slova, která nejsou spojka ani zkratka typu.
  function initials(text) {
    const words = text.replace(/[,.()]/g, " ").split(/\s+/).filter((w) => w && !SPOJKY.test(w));
    return ((words[0]?.[0] || "") + (words[1]?.[0] || "")).toUpperCase();
  }

  function badge(p) {
    return p.ukazka ? el("span", { class: "story__badge who__badge", text: "Ukázka" }) : null;
  }

  function person(p) {
    const pic = p.foto
      ? el("img", { class: "who__pic", src: p.foto, alt: "", width: "120", height: "120", loading: "lazy" })
      : el("span", { class: "who__pic who__pic--mono", "aria-hidden": "true", text: initials(p.jmeno) });
    const name = p.odkaz ? el("a", { href: p.odkaz, rel: "noopener", text: p.jmeno }) : p.jmeno;
    return el("li", { class: "who who--person" + (p.ukazka ? " who--sample" : "") },
      pic,
      el("div", { class: "who__body" },
        badge(p),
        el("p", { class: "who__name" }, name),
        el("p", { class: "who__role", text: [p.role, p.strana].filter(Boolean).join(", ") }),
        p.citat ? el("blockquote", { class: "who__quote" }, el("p", { text: p.citat })) : null));
  }

  function org(o) {
    const pic = o.logo
      ? el("img", { class: "who__logo", src: o.logo, alt: "", loading: "lazy" })
      : el("span", { class: "who__logo who__logo--mono", "aria-hidden": "true", text: initials(o.nazev) });
    const name = o.odkaz ? el("a", { href: o.odkaz, rel: "noopener", text: o.nazev }) : o.nazev;
    return el("li", { class: "who who--org" + (o.ukazka ? " who--sample" : "") },
      pic,
      el("div", { class: "who__body" },
        badge(o),
        el("p", { class: "who__name" }, name),
        el("p", { class: "who__role", text: [o.typ, o.misto].filter(Boolean).join(", ") }),
        o.popis ? el("p", { text: o.popis }) : null,
        o.citat ? el("blockquote", { class: "who__quote" }, el("p", { text: o.citat })) : null));
  }

  function group(g) {
    const items = g.polozky.map(g.druh === "lide" ? person : org);
    const list = el("ul", { class: "whos whos--" + g.druh }, items);
    let more = null;
    if (items.length > VIDET + 1) {
      items.slice(VIDET).forEach((li) => (li.hidden = true));
      more = el("button", { class: "btn btn--quiet whos__more", type: "button", text: `Zobrazit všech ${items.length}` });
      more.addEventListener("click", () => { items.forEach((li) => (li.hidden = false)); more.remove(); });
    }
    return el("section", { class: "whogroup", id: g.id, "aria-labelledby": `${g.id}-title` },
      el("h2", { id: `${g.id}-title` }, g.nadpis, g.polozky.length > 1 ? el("span", { class: "whogroup__n", text: ` ${g.polozky.length}` }) : null),
      g.uvod ? el("p", { class: "whogroup__intro", text: g.uvod }) : null,
      list, more);
  }

  const box = $("#kdo-seznam");
  if (!box) return;
  const groups = KDO.filter((g) => g.polozky.length);
  if (groups.some((g) => g.polozky.some((p) => p.ukazka))) {
    box.append(el("div", { class: "stories__note" },
      el("p", {}, el("strong", { text: "Část stránky je ukázková. " }),
        "Položky označené „Ukázka“ jsou vymyšlené. Ukazují, jak bude stránka vypadat, až se k iniciativě přidají další organizace, školy a lidé.")));
  }
  box.append(...groups.map(group));
})();
