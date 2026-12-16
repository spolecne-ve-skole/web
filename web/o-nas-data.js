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

   ukazka: true = vymyšlená ukázková položka. Na webu má razítko a stránka upozorní, že jde o ukázku.
   Před spuštěním webu ukázky smazat. Každé jméno zveřejnit jen s výslovným souhlasem. */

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
      { nazev: "Spolek Vzorové děti, z. s.", typ: "Rodičovský spolek", misto: "Brno", citat: "Naše děti potřebují asistenta kvůli tomu, co potřebují, ne kvůli tomu, kolik mají spolužáků.", ukazka: true },
      { nazev: "Asociace rodičů Příkladov", typ: "Zastřešující organizace", misto: "Praha", ukazka: true },
      { nazev: "Klub rodičů dětí s ADHD Ukázkov", typ: "Svépomocná skupina", misto: "Olomouc", ukazka: true },
      { nazev: "Centrum podpory Vzorná, o. p. s.", typ: "Nezisková organizace", misto: "Ostrava", ukazka: true },
    ],
  },
  {
    id: "skoly", nadpis: "Školy a školky", druh: "organizace",
    uvod: "Ředitelé a učitelé, kteří vědí, co asistent ve třídě znamená. Nejvíc novela dopadne na malé školy.",
    polozky: [
      { nazev: "ZŠ a MŠ Vzorová Lhota", typ: "Malotřídní škola", misto: "Jihomoravský kraj", ukazka: true },
      { nazev: "ZŠ Příkladov", typ: "Základní škola", misto: "Vysočina", ukazka: true },
      { nazev: "MŠ Ukázková", typ: "Mateřská škola", misto: "Zlínský kraj", ukazka: true },
      { nazev: "ZŠ a MŠ Horní Vzorov", typ: "Základní škola", misto: "Jihočeský kraj", ukazka: true },
      { nazev: "ZŠ Dolní Příkladov", typ: "Malotřídní škola", misto: "Plzeňský kraj", ukazka: true },
      { nazev: "MŠ Sluníčko Ukázkov", typ: "Mateřská škola", misto: "Pardubický kraj", ukazka: true },
    ],
  },
  {
    id: "osobnosti", nadpis: "Osobnosti", druh: "lide",
    uvod: "Odborníci a známí lidé, kteří se k požadavkům připojili.",
    polozky: [
      { jmeno: "Jana Vzorová", role: "Speciální pedagožka, 25 let v poradně", citat: "Asistent není luxus. Pro některé děti je to jediná cesta, jak chodit do školy se sourozenci.", ukazka: true },
      { jmeno: "Petr Příkladný", role: "Spisovatel a otec", ukazka: true },
    ],
  },
  {
    id: "politici", nadpis: "Politici", druh: "lide",
    uvod: "Napříč stranami. Podpora politiků neznamená, že jsme stranický projekt: jde nám o konkrétní parametry novely.",
    polozky: [
      { jmeno: "Eva Ukázková", role: "Poslankyně, školský výbor", strana: "Strana A", citat: "Zákon má počítat s dětmi, ne jen s průměry.", ukazka: true },
      { jmeno: "Tomáš Vzor", role: "Senátor", strana: "Strana B", ukazka: true },
      { jmeno: "Marie Příkladová", role: "Starostka obce Vzorov", strana: "nezávislá", ukazka: true },
    ],
  },
];
