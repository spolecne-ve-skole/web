# Kolik dětí by se přesouvalo z málo naplněných škol

Vlastní výpočet 17. 12. 2026 pro článek `web/fakta/male-skoly.html`. Skript: `skripty/male-skoly.py`; úplný agregovaný výstup včetně metodiky: `web/male-skoly-souhrn.json`. Reprodukce je popsána v `data/README.md`.

## Vstupy a scénář

- MŠMT, M 3, oddíl X (`v0325t`), žáci a třídy k 30. 9. 2025. Zdroj: https://dsia.msmt.cz/vystupy/region/vu_region2025.html
- Rejstřík škol, JSON-LD s `datumVystupu: 2026-12-17`. Zdroj: https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld
- Hypotetický přesun všech běžných tříd poskytovatelů s průměrem pod 15 žáků na třídu. Není to predikce, seznam rušených škol ani určení zákonné podlimitnosti.
- Jednotkou počtu škol je RED_IZO, stejně jako v kalkulačce; může zahrnovat více pracovišť. Počítají se běžné třídy běžných, nezrušených škol. Spojené ročníky jsou jedna třída.

## Výsledky

| Skupina pod průměrem 15 | Školy (RED_IZO) | Žáci v běžných třídách |
|---|---:|---:|
| Všichni zřizovatelé | 1 174 | 62 696 |
| Veřejní (obec, kraj, MŠMT) | 953 | 47 319 |
| Veřejní, jediný poskytovatel běžné ZŠ v obci | 896 | 44 141 |

Při zjišťování jiného poskytovatele v obci se počítají i neveřejné běžné školy. U více pracovišť se podmínka ověřuje ve všech obcích školy. Nezapočítáváme speciální školy jako univerzální alternativu běžné ZŠ.

Veřejné přijímající školy (s průměrem nejméně 15) zahrnují 2 650 IZO. K 2 645 se podařilo přiřadit kapacitu. Součet kladných rozdílů mezi kapacitou a historickým počtem žáků je **278 420**. Od kapacity IZO odečítáme i žáky jeho speciálních tříd. Pět škol bez přiřazené kapacity (1 147 vykázaných žáků) se do tohoto součtu nezahrnuje. U dvou IZO je dnešní rejstříková kapacita nižší než historický počet žáků; jejich příspěvek do kladné rezervy je nula. Nevyvozujeme z toho překročení limitu, protože oba vstupy mají různá data.

## Co závěr dovoluje a co zatím nevíme

Administrativní rezerva v celé republice je vyšší než počet žáků v modelu. Nemáme tedy podklad pro tvrzení, že přesun znemožňuje celková celostátní kapacita.

Rezerva není aktuální nabídka volných míst a nebyla přiřazena konkrétním přesouvaným dětem. Nové školy po září 2025 nejsou zahrnuty. Neověřujeme volná místa v ročnících, personál, družinu ani podporu. Kapacity navíc nejsou rozděleny mezi pracoviště téhož IZO. Nelze z nich odvodit délku cest.

Obec je obec pracoviště, nikoli bydliště dítěte. **44 141 není počet nově dojíždějících dětí.** Část může dojíždět už dnes. Pro dojezdové časy a skutečnou dosažitelnost je další krok přiřadit konkrétní školy a jejich pracoviště, zohlednit kapacitu společně pro všechny přesuny a prověřit trasy i jízdní řády. Bez bydlišť lze odhadovat cestu od zrušené školy, nikoli skutečnou novou cestu každého dítěte.

## Ověření

Počty 1 174 / 62 696 a 953 / 47 319 byly nezávisle zkontrolovány součty tříd a žáků z oddílu III (`v0325c_1`, pole `R03012` a `R03013`) stejného výkazu. Shodují se přesně. Celkové počty běžných tříd a jejich žáků jsou 48 463 a 972 517. Počty pod 15 se shodují také s existujícími krajskými agregacemi webu.
