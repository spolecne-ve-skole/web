/* Společně ve škole – data pro rozcestník i generátor skripty/pribehy.mjs.
   model: true označuje ilustrativní zpracování, nikoli doslovné svědectví.
   Žádná jména dětí, škol ani obcí. Původ textů zůstává v soukromých podkladech.
   Příběhy zaslané formulářem zveřejňujeme až po schválení konečného textu autorem.
   Obrázky: images/pribehy/<obrazek>-800.webp, -1200.webp a sdileni/<obrazek>.jpg.
*/
const PRIBEHY = [
  {
    id: "mala-skola", model: true,
    nadpis: "Našli jsme školu, kde si syn zvyká. Teď se bojíme, že o ni přijde.",
    kdo: "Z pohledu rodičů chlapce s autismem",
    skola: "malá vesnická škola, přípravný ročník",
    podpora: "doporučená asistentka pedagoga",
    stitek: "Hledání vhodné školy",
    citat: "Jak mu vysvětlíme, že ze školy, na kterou si konečně zvykl, bude muset zase odejít?",
    obrazek: "ondra",
    obrazekPopis: "Rytinová ilustrace malé vesnické třídy. Chlapec zezadu nad sešitem, vedle něj prázdná židle se svetrem asistentky, učitelka u jiné skupiny dětí.",
    text: [
      "Od začátku jsme se snažili dělat všechno správně. Zvláštností jsme si u syna všimli kolem druhých narozenin. Ve dvou a půl letech jsme je řešili s pediatričkou a po třetích narozeninách jsme měli za sebou psychologické vyšetření a předběžnou diagnózu autismu. Nejdřív jsme se s tím museli srovnat. Pak jsme kontaktovali ranou péči, četli knihy a se synem pracovali, nakolik nám síly stačily.",
      "Je to chytrý kluk. Jen mluví svým osobitým způsobem a k činnostem, které sám nechce dělat, se jen tak přemluvit nenechá. Do školky nastoupil po čtvrtých narozeninách. Už k zápisu jsme šli se všemi vyšetřeními a doporučeními. Nebylo to jednoduché, ale díky spolupráci nás, školky a speciálně pedagogického centra ty dva roky zvládl a posunul se o pořádný kus dopředu.",
      "Před nástupem do školy jsme se všichni shodli: my rodiče, učitelky, psycholožka i poradna. Pro syna bude nejlepší malotřídka nebo malá vesnická škola, ideálně nejprve přípravný ročník. Po odkladu jsme takové místo našli v nedaleké vesnici. I když jsme nebyli spádoví, přijali ho.",
      "Syn si začal zvykat na novou školu, učitele, asistentku, spolužáky i nový režim. Když už se zdálo, že je všechno na dobré cestě, přišel návrh změn financování asistentů. Teď se bojíme, že naše škola nebude mít peníze na pomoc, kterou syn potřebuje. Zatím není natolik samostatný, aby ve třídě fungoval bez ní a všechno zůstalo na jedné paní učitelce.",
      "Jak mu vysvětlíme, že ze školy, na kterou si konečně zvykl, bude muset zase odejít? Spádová škola má pětkrát tolik dětí a plné třídy. Přemýšlíme i o domácím vzdělávání. Jenže jeden z nás by se musel vzdát práce a příjmu.",
      "Chápeme, že stát musí hospodařit. Ale na dětech, které se nenarodily do standardní konfekční velikosti, by se podle nás šetřit nemuselo.",
    ],
  },
  {
    id: "dvacet-deti", model: true,
    nadpis: "Dvacet dětí. Patnáct z nich potřebuje podporu.",
    kdo: "Z pohledu učitelky", skola: "20 žáků ve třídě",
    podpora: "2 děti se 3. stupněm podpory, 13 s 2. stupněm",
    stitek: "Jedna asistentka místo dvou",
    citat: "Potřebuju učit celou třídu. Nemůžu být u všech současně.",
    obrazek: "trida",
    obrazekPopis: "Rytinová ilustrace třídy zezadu. Učitelka vykládá u tabule, jediná asistentka se věnuje dítěti mezi lavicemi.",
    text: [
      "Mám ve třídě dvacet dětí. Dvě mají třetí stupeň podpory, dalších třináct druhý. Když řeknu dvacet žáků, nemusí to znít jako náročná třída. Jenže samotný počet neřekne, kolik pomoci jednotlivé děti potřebují.",
      "Dřív jsme měly dvě asistentky. Od září máme jednu. Jede naplno. Já taky. Potřebuju učit celou třídu a zároveň se věnovat dětem, které potřebují pomoc navíc. Nemůžu být u všech současně.",
      "U těch dvou dětí se třetím stupněm mám navíc pocit, že přiznaná podpora jejich skutečným potřebám nestačí už teď.",
      "A teď se bojím, že podle nového systému nebudeme mít asistentku ani na celý úvazek. Ve třídě mám dítě s autismem. Jak bude zvládat střídání lidí? Kdo u něj bude, když bude potřebovat pomoc? Tohle teď řeším.",
    ],
  },
  {
    id: "mala-skola-plna-trida", model: true,
    nadpis: "Máme malou školu. V některých hodinách ale jednatřicet dětí.",
    kdo: "Z pohledu ředitelky", skola: "prvostupňová škola, 68 žáků",
    podpora: "10 dětí s podpůrnými opatřeními, z toho 2 se 3. stupněm",
    stitek: "Spojování tříd",
    citat: "Menší počet dětí v celé škole mi neřekne, jak zvládneme konkrétní hodinu.",
    obrazek: "reditelka",
    obrazekPopis: "Rytinová ilustrace ředitelky ve dveřích zaplněné výtvarné učebny. Děti u společných stolů kreslí.",
    text: [
      "Naše škola má jen první stupeň a osmašedesát žáků. Jsme malá škola ve výjimce. Jenže malá škola neznamená, že máme v každé hodině malou skupinku dětí.",
      "Na výuku máme financovaných 110 hodin týdně, osm hodin tak musíme spojovat. Na tělocvik, výtvarnou, pracovní a hudební výchovu máme pohromadě jednatřicet žáků.",
      "Celkem k nám chodí deset dětí s podpůrnými opatřeními. Dvě mají třetí stupeň a každé z nich má asistenta na půl úvazku. Tohle je naše dnešní situace.",
      "Příští rok přitom v první třídě čekáme tři děti se třetím stupněm podpory a jedno se čtvrtým. Potřebuju naplánovat, kdo je bude učit a jakou pomoc budeme mít k dispozici. Místo toho si kladu otázku, o kolik asistence přijdeme a jak to celé poskládáme.",
      "Menší počet dětí v celé škole mi neřekne, jak zvládneme konkrétní hodinu.",
    ],
  },
  {
    id: "rodicum-neumime-slibit", model: true,
    nadpis: "Rodičům teď neumíme říct, jestli tu pomoc zůstane.",
    kdo: "Z pohledu asistentky v malotřídce", skola: "malotřídní škola",
    podpora: "4 asistenti, děti nejčastěji se 3. stupněm podpory",
    stitek: "Nejistota při výběru školy",
    citat: "Rodiče se mají rozhodovat o škole, ale nevědí, jestli v ní potřebná pomoc zůstane.",
    obrazek: "malotridka",
    obrazekPopis: "Rytinová ilustrace dne otevřených dveří v malé škole. Rodiče hledí do třídy, kde učitelka a asistentka pomáhají skupinám dětí.",
    text: [
      "Pracuju jako asistentka v malotřídní škole. Máme poměrně hodně dětí s podpůrnými opatřeními, nejčastěji třetího stupně. Asistenti jsme tu čtyři.",
      "V okolí jsme známí tím, že s těmito dětmi umíme pracovat. Když od nás odcházejí na druhý stupeň, bývají dobře připravené. I ty, které potřebovaly podporu. Za tím je každodenní práce učitelů i asistentů.",
      "Nedávno jsme měli den otevřených dveří. Přišli také rodiče dětí s podpůrnými opatřeními. Hledali školu, která bude jejich dítěti vyhovovat.",
      "Paní ředitelka jim musela říct, že podle navrhovaných pravidel se obává ztráty financování asistentů. Rodiče se tak mají rozhodovat o škole, ale nevědí, jestli v ní potřebná pomoc zůstane.",
      "A my jim tu jistotu teď dát neumíme.",
    ],
  },
  {
    id: "kdo-uci-ostatni", model: true,
    nadpis: "Když řeším bezpečí jednoho dítěte, kdo učí ostatní?",
    kdo: "Z pohledu učitelky v malé škole", skola: "malá škola",
    podpora: "děti s různými vzdělávacími potřebami", stitek: "Podpora celé třídy",
    citat: "Ve dvou se můžeme rozdělit. Jedna řeší naléhavou situaci, druhá se věnuje zbytku třídy.",
    obrazek: "ostatni",
    obrazekPopis: "Rytinová ilustrace asistentky pomáhající dětem u lavic, zatímco učitelka u dveří klidně podporuje jedno dítě.",
    text: [
      "Do naší malé školy přicházejí i děti, kterým ve velké škole nebylo dobře. U nás jsou spokojenější. To ale neznamená, že jejich potíže zmizely.",
      "Máme děti s dysfázií, silným ADHD, autismem, děti s odlišným mateřským jazykem i děti mimořádně nadané. Téměř v každé třídě někdo potřebuje něco navíc.",
      "Když se situace vyhrotí a dítě začne házet židlemi nebo ohrožovat samo sebe, musím především zajistit bezpečí. V tu chvíli nemůžu zároveň pokračovat ve výuce ostatních.",
      "Proto je pro mě asistentka tak důležitá. Ve dvou se můžeme rozdělit. Jedna řeší naléhavou situaci, druhá se může věnovat zbytku třídy.",
      "Když slyším, že máme málo žáků, a proto máme zvládnout výuku bez asistence, říkám si: a kdo bude v takovou chvíli s těmi ostatními?",
    ],
  },
  {
    id: "skola-a-prace", model: true,
    nadpis: "Bez asistentky bych musela přestat chodit do práce.",
    kdo: "Z pohledu maminky", skola: "běžná základní škola",
    podpora: "asistentka pedagoga", stitek: "Dopad na celou rodinu",
    citat: "Abych mohla chodit do práce, potřebuju vědět, že můj syn má ve škole pomoc, kterou potřebuje.",
    obrazek: "prace",
    obrazekPopis: "Rytinová ilustrace maminky a dítěte zezadu u kuchyňského stolu se školním sešitem, batohem a pracovním počítačem.",
    text: [
      "Ve speciálně pedagogickém centru nám doporučili, abychom pro syna našli malotřídku. Zkusili jsme čtyři soukromé školy.",
      "Řešili jsme i to, jestli při přijímání ukázat doporučení z poradny. Všichni nám radili, že ano. Chtěli jsme, aby škola věděla, co syn potřebuje. Ani na jednu z těch čtyř škol ho ale nepřijali.",
      "Nakonec nastoupil do běžné školy s asistentkou. Bez její pomoci si jeho docházku neumím představit.",
      "Kdyby o ni přišel a školu bez ní nezvládal, zbývalo by mi domácí vzdělávání. Jenže to by pro mě znamenalo odejít ze zaměstnání, abych ho mohla učit.",
      "Když se mluví o penězích na asistenty, přemýšlím proto i o vlastní práci. Abych do ní mohla chodit, potřebuju vědět, že můj syn má ve škole pomoc, kterou potřebuje.",
    ],
  },
];

if (typeof module !== "undefined") module.exports = PRIBEHY;
