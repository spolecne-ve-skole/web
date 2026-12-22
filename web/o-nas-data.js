/* Kdo za iniciativou stojí: stránka Kdo jsme (o-nas.html, o-nas.js).
   Skupiny se na stránce zobrazí v tomhle pořadí; prázdná skupina se nezobrazí.

   Lidé (zakladatele, osobnosti, politici):
     jmeno     – celé jméno
     role      – kdo to je, jednou větou („speciální pedagožka“, „poslankyně, školský výbor“)
     strana    – jen u politiků; „nezávislý“ / „nezávislá“, když nikam nepatří
     citat     – volitelné: proč se připojil, vlastními slovy, schválené
     foto      – volitelné: cesta k fotce (čtverec, aspoň 240 × 240 px), jinak se ukážou iniciály
     odkaz     – volitelné: web nebo profil

   Organizace a školy:
     nazev, typ („Rodičovský spolek“, „Základní škola“…), misto (obec nebo kraj),
     logo (volitelné, cesta k obrázku), odkaz (volitelné), citat (volitelné),
     popis (volitelné: věcný popis spolupráce, nikoli citace)

   Web je od 22. 12. 2026 spuštěný, vymyšlené ukázky sem nepatří. Každé jméno zveřejnit jen s výslovným souhlasem. */

const KDO = [
  {
    id: "zakladatele", nadpis: "Kdo iniciativu založil", druh: "lide",
    polozky: [
      { jmeno: "Martin Mahr", role: "Programátor a rodič z Jižní Moravy." },
    ],
  },
  {
    id: "organizace", nadpis: "Organizace", druh: "organizace",
    uvod: "Organizace, se kterými spolupracujeme na ochraně podpory dětí ve školách. Každá si nechává svou identitu i svá témata.",
    polozky: [
      { nazev: "Asociace malých inovativních škol (Asociace MIŠ)", typ: "Asociace škol", logo: "images/organizace/asociace-mis.jpg", odkaz: "https://www.asociacemis.cz/", popis: "Spolupracujeme při přípravě rodičovské petice. Vycházíme také z jejích tezí k odkladu změny financování asistentů pedagoga a k přechodovému období." },
    ],
  },
  {
    id: "skoly", nadpis: "Školy a školky", druh: "organizace",
    uvod: "Ředitelé a učitelé, kteří vědí, co asistent ve třídě znamená. Nejvíc novela dopadne na malé školy.",
    polozky: [
    ],
  },
  {
    id: "osobnosti", nadpis: "Osobnosti", druh: "lide",
    uvod: "Odborníci a známí lidé, kteří se k požadavkům připojili.",
    polozky: [
    ],
  },
  {
    id: "politici", nadpis: "Politici", druh: "lide",
    uvod: "Napříč stranami. Podpora politiků neznamená, že jsme stranický projekt: jde nám o konkrétní parametry novely.",
    polozky: [
    ],
  },
];
