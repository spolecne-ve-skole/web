/* Přehled témat na fakta.html a přesměrování starých odkazů na karty. */
(() => {
  "use strict";

  const oldLinks = {
    "vysledky-klesaji": "vysledky",
    zdrzuji: "spoluzaci",
    agresivni: "bezpeci",
    "ucitele-odchazeji": "ucitele",
    zavislost: "asistenti",
    miliardy: "naklady",
    "volny-cas": "specialni-skoly",
    "zvlastni-skoly": "specialni-skoly",
    spu: "specialni-skoly",
    "zs-specialni": "specialni-skoly",
    "pribyva-diagnoz": "diagnozy",
    "30000": "naklady"
  };
  const oldNovelaLinks = {
    "jen-financovani": "#rozpory-title",
    "zvladne-sam": "#a8",
    "doplati-obec": "#a6",
    reditel: "#a1"
  };

  const match = /^#karta-(.+)$/.exec(location.hash);
  if (match && oldLinks[match[1]]) {
    location.replace(`fakta/${oldLinks[match[1]]}.html`);
    return;
  }
  if (match && oldNovelaLinks[match[1]]) {
    location.replace(`proc-novela.html${oldNovelaLinks[match[1]]}`);
    return;
  }
  if (location.hash === "#argumenty") history.replaceState(null, "", "#temata");

  const root = document.querySelector("#fact-topics");
  if (!root || typeof FACTA === "undefined") return;

  for (const [index, topic] of FACTA.topics.entries()) {
    const item = document.createElement("li");
    item.className = "fact-topic";
    item.innerHTML = `
      <p class="fact-topic__tag"><span>${String(index + 1).padStart(2, "0")}</span>${topic.tag}</p>
      <h3><a href="fakta/${topic.id}.html">${topic.title}</a></h3>
      <p class="fact-topic__answer">${topic.overview}</p>
      <p class="fact-topic__more"><a href="fakta/${topic.id}.html">Vysvětlení, data a zdroje</a></p>`;
    root.append(item);
  }
})();
