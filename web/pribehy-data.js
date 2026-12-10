/* Společně ve škole – data příběhů rodin. Čte je rozcestník (pribehy.js) i skript,
   který vyrábí samostatné stránky příběhů: node skripty/pribehy.mjs (spouští se i při nasazení).

   Každý skutečný příběh zveřejňujeme jen se souhlasem rodiče, anonymně a po jeho schválení konečného textu.
   Nepatří sem jméno dítěte, školy ani obce. U malých škol by podle nich šlo dítě poznat.

   Formát jednoho příběhu:
   {
     id: "ondra",                 // krátké, bez diakritiky; adresa stránky pribehy/ondra.html
     nadpis: "Krátký výstižný nadpis",
     kdo: "maminka chlapce, 7 let",
     skola: "malá vesnická škola",
     podpora: "3. stupeň, asistentka 20 hodin týdně",
     stitek: "Průměr pod 15 žáků",  // které pravidlo novely příběh ukazuje, krátce (na kartě)
     citat: "Nejsilnější věta příběhu.",  // nahoře na stránce příběhu a v náhledu při sdílení
     obrazek: "ondra",            // images/pribehy/ondra-800.webp, -1200.webp a sdileni/ondra.jpg
     obrazekPopis: "Co je na obrázku, pro nevidomé.",
     text: ["Odstavec.", "Další odstavec."],
     hrozi: "Co rodině hrozí po novele, jednou nebo dvěma větami.",
     pravidlo: "Které pravidlo novely to způsobí.",
     odkaz: "proc-novela.html#a8"  // kde je pravidlo v rozboru
   }
   Modelový (vymyšlený) příběh má navíc model: true.
*/
const PRIBEHY = [
  {
    id: "ondra",
    model: true,
    stitek: "Průměr pod 15 žáků",
    citat: "Kdyby k nám přibylo jediné dítě, měla by škola průměr 15 a peníze na asistentku by dostala.",
    obrazek: "ondra",
    obrazekPopis: "Třída malotřídky. Kluk zezadu nad sešitem, vedle něj prázdná židle se svetrem asistentky. Učitelka u tabule vykládá jiné skupině dětí.",
    nadpis: "Kdyby se do vesnice přistěhovala jedna rodina, Ondra by asistentku měl.",
    kdo: "maminka Ondry, 8 let, ADHD a dyslexie",
    skola: "malotřídka, 29 dětí ve dvou třídách",
    podpora: "3. stupeň, asistentka sdílená se spolužákem",
    text: [
      "Ondra chodí do druhé třídy ve škole, kam jsem chodila i já. Dvě třídy, pět ročníků, 29 dětí. Ve třídě s ním sedí prvňáci i třeťáci a paní učitelka střídá výklad pro tři ročníky najednou. Ondra má ADHD a dyslexii. Poradna mu loni přiznala 3. stupeň podpory a asistentku, o kterou se dělí se spolužákem.",
      "Asistentka sedí u Ondry, když ostatní píšou diktát, a vrací ho k úkolu, když se zasekne. Bez ní by čtení vzdal. S ní letos poprvé přečetl celou knížku.",
      "Podle novely rozhoduje průměr žáků na třídu. Naše škola má 14,5. Pod hranicí 15 žáků škola za děti se 3. stupněm nedostane ani hodinu asistenta. Kdyby k nám přibylo jediné dítě, měla by průměr 15 a peníze na asistentku by dostala.",
      "Paní ředitelka už to s rodiči probírala. Jedna rodina zvažuje převést dítě do města. Pak průměr klesne na 14 a podporu ztratí i Ondrův spolužák.",
    ],
    hrozi: "Přestup do městské školy 12 kilometrů daleko, do třídy s 27 dětmi. Tam za Ondru škola dostane 5 hodin asistenta týdně a asistentka bude patřit celé třídě.",
    pravidlo: "Je-li průměr školy pod 15 žáků na třídu, nedostane za děti se 3. stupněm nic.",
    odkaz: "proc-novela.html#a8",
  },
  {
    id: "eliska",
    model: true,
    stitek: "Ze 4. na 3. stupeň",
    citat: "Přistihl jsem se, že přemýšlím, jestli psycholožku nepoprosit, aby Elišku nechala na papíře horší, než je.",
    obrazek: "eliska",
    obrazekPopis: "Školní šatna. Mezi bundami na věšácích je schovaná holčička, vidět jsou jen kolena a boty. Na chodbě běhají děti.",
    nadpis: "Eliška se zlepšila. Za odměnu přijde o asistentku.",
    kdo: "tatínek Elišky, 10 let, porucha autistického spektra",
    skola: "malá vesnická škola, v průměru 13 dětí na třídu",
    podpora: "4. stupeň, asistentka 24 hodin týdně",
    text: [
      "Když Eliška šla k zápisu, nemluvila s nikým kromě nás. Ve školce proseděla dva roky pod stolem. SPC jí doporučilo 4. stupeň podpory, asistentku na celý týden a individuální vzdělávací plán. Vybrali jsme malou školu, kde ji paní učitelka zná od zápisu.",
      "Po třech letech Eliška odpovídá u tabule, chodí do jídelny a má kamarádku. Všechno to ale stojí na asistentce. Ráno s ní projde rozvrh, protože každá změna, i jiná paní učitelka na tělocvik, ji dokáže vyřadit na celý den. O přestávce ji najde v šatně, kam se schová před hlukem na chodbě. A když se v hodině zasekne, pomůže jí dřív, než to přeroste ve zhroucení, které by jinak paní učitelka řešila na úkor dalších dvanácti dětí.",
      "Letos nás čeká kontrolní vyšetření. Psycholožka v SPC říká, že Eliška by dnes spíš odpovídala 3. stupni. Pro nás je to největší úspěch. Neznamená to, že asistentku nepotřebuje. Znamená to, že s ní funguje. Jenže škola s průměrem pod 15 žáků za dítě se 3. stupněm podle novely nedostane nic. Z 24 hodin asistentky by bylo nula.",
      "Přistihl jsem se, že přemýšlím, jestli psycholožku nepoprosit, aby Elišku nechala na papíře horší, než je. Tohle by žádný rodič řešit neměl.",
    ],
    hrozi: "Konec asistentky ze dne na den, přesně ve chvíli, kdy se má podpora ubírat postupně. A riziko, že se rozpadne všechno, co Eliška tři roky budovala.",
    pravidlo: "Děti se 4. a 5. stupněm novela chrání. Kdo se zlepší na 3. stupeň a chodí do školy s průměrem pod 15 žáků, ztratí podporu celou.",
    odkaz: "proc-novela.html#a7",
  },
  {
    id: "kuba",
    model: true,
    stitek: "Přísnější stupně",
    citat: "Víme předem, jak ten rok dopadne. Jen ho budeme muset nechat dopadnout.",
    obrazek: "kuba",
    obrazekPopis: "Lavice prvňáka: otevřený slabikář, kartičky s obrázky, ruka s tužkou nad prázdnou linkou a přesýpací hodiny.",
    nadpis: "Než Kuba dostane asistenta, musí nejdřív rok selhávat.",
    kdo: "maminka Kuby, 6 let, vývojová dysfázie",
    skola: "běžná škola v okresním městě",
    podpora: "poradna doporučuje 3. stupeň a asistenta",
    text: [
      "Kuba mluví od tří let, ale rozumíme mu hlavně my. U zápisu se zasekl u básničky a rozplakal se. Po vyšetření v poradně dostal odklad. Letos chodí dvakrát týdně na logopedii a do předškolní skupiny ve školce.",
      "V září půjde do první třídy. Poradna říká, že by mu od začátku nejvíc pomohl asistent: aby rozuměl zadání, měl čas odpovědět a nepřestal mluvit úplně, až se mu spolužáci začnou smát.",
      "Podle záměru ministerstva popsaného v RIA k novele ale bude před přiznáním 3. stupně potřeba vyhodnotit, že 2. stupeň byl „prokazatelně neúčinný“. Kuba tedy musí nejdřív zkusit úpravy bez asistenta a ukázat, že nefungují. V praxi to znamená velkou část první třídy.",
      "První třída je rok, kdy se děti učí číst a kdy si vytvoří vztah ke škole. Víme předem, jak ten rok dopadne. Jen ho budeme muset nechat dopadnout.",
    ],
    hrozi: "Neúspěch hned na začátku školy, možná opakování ročníku a dítě, které do školy nechce. Asistenta by Kuba dostal, až když bude pozdě.",
    pravidlo: "Podle RIA bude před 3. stupněm nutné prokázat, že 2. stupeň nefungoval. Upraví to vyhláška ministerstva, její návrh zatím není zveřejněný.",
    odkaz: "proc-novela.html#a5",
  },
  {
    id: "bara",
    model: true,
    stitek: "Konec doporučení",
    citat: "Z 20 hodin pro Báru bude pár hodin pro čtyři děti.",
    obrazek: "bara",
    obrazekPopis: "Plná třída zezadu, děti se hlásí. Holčička s copem uprostřed nehybně sedí. Asistentka je na druhém konci třídy u jiného dítěte.",
    nadpis: "Asistentka hlídá Bářiny záchvaty. Teď bude patřit celé třídě.",
    kdo: "maminka Báry, 9 let, epilepsie a porucha pozornosti",
    skola: "sídlištní škola, 24 dětí ve třídě",
    podpora: "3. stupeň, asistentka 20 hodin týdně podle doporučení poradny",
    text: [
      "Bára má epilepsii. Záchvaty jsou krátké a pozná je jen ten, kdo ji zná: na pár vteřin se zastaví a pak neví, co se dělo. Ve škole jí tak uteče půlka výkladu a nikdo si toho nevšimne. Asistentka si všimne, dopíše jí zadání, a kdyby záchvat trval déle, ví, co dělat.",
      "Poradna doporučila asistentku na 20 hodin týdně. Stojí to v doporučení a škola ho dnes musí dodržet.",
      "Podle novely doporučení na asistenta dnem účinnosti zákona zaniknou. Škola za Báru dostane 5 hodin asistenta týdně a další hodiny podle počtu tříd. Asistentka bude patřit celé třídě a paní ředitelka ji podle zákona zajistí, jen „je-li to důvodné“.",
      "Ve třídě jsou kromě Báry další tři děti s podporou. Paní ředitelka je skvělá a udělá, co může. Jenže z 20 hodin pro Báru bude pár hodin pro čtyři děti.",
    ],
    hrozi: "Záchvat, kterého si nikdo nevšimne. A holka, která ve škole sedí, ale polovinu dne v ní vlastně není.",
    pravidlo: "Doporučení poradny na asistenta zanikne ze zákona. Škola za dítě se 3. stupněm dostane 5 hodin asistenta týdně.",
    odkaz: "proc-novela.html#a1",
  },
  {
    id: "patrik",
    model: true,
    stitek: "Hmotná nouze nad 10 %",
    citat: "Za děti, jako je Patrik, dostane škola méně než stejná škola v bohatším městě.",
    obrazek: "patrik",
    obrazekPopis: "Prázdná oprýskaná školní chodba. Kluk sedí sám na lavičce u zavřených dveří třídy. Za oknem paneláky a komín továrny.",
    nadpis: "Kde je podpory potřeba nejvíc, dostanou jí méně.",
    kdo: "maminka Patrika, 11 let, ADHD a poruchy chování",
    skola: "škola v menším městě, každé sedmé dítě z rodiny v hmotné nouzi",
    podpora: "3. stupeň, asistent pro třídu",
    text: [
      "Patrik je hodný kluk, ale nevydrží sedět. Když se nudí, vyrušuje, a když na něj někdo zvýší hlas, vybuchne. Ve čtvrté třídě dostal dvojku z chování a škola nám doporučila, ať zkusíme jinou. Pak mu poradna přiznala 3. stupeň podpory a asistenta.",
      "Pan asistent s ním vyjde na chodbu, když to v něm vře, a pak se spolu vrátí. Patrik se za celý rok nepopral. Paní učitelka říká, že konečně může učit celou třídu.",
      "Naše škola je ve městě, kde zavřeli fabriku. Skoro každé sedmé dítě je z rodiny, která pobírá dávky v hmotné nouzi. Podle novely se škole, kde je takových dětí víc než 10 %, snižují hodiny za potřebnost. Za děti, jako je Patrik, dostane méně než stejná škola v bohatším městě.",
      "Paní ředitelka už řekla, že asistentů bude méně. Které děti o ně přijdou, zatím neví.",
    ],
    hrozi: "Méně asistentů tam, kde je dětí s potížemi nejvíc. Pro Patrika návrat k poznámkám, vyloučení z vyučování a nakonec možná přestup do speciální školy.",
    pravidlo: "Nad 10 % žáků z rodin v hmotné nouzi se škole krátí hodiny za potřebnost, i za děti se 3. stupněm. Když je v hmotné nouzi každé sedmé dítě (14 %), asi o pětinu, od 20 % na polovinu.",
    odkaz: "proc-novela.html#a6",
  },
];

if (typeof module !== "undefined") module.exports = PRIBEHY;
