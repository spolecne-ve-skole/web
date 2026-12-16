# Jak zopakovat výpočty

Data do repozitáře nedáváme, mají přes 90 MB. Všechna jsou veřejná.

## 1. Stáhnout data do `data/raw/`

| Soubor | Odkud | Velikost |
|---|---|---|
| `M03_2025.xlsx` | MŠMT, výkon základních škol k 30. 9. 2025: https://dsia.msmt.cz/vystupy/region/data/M03_2025.xlsx | 45 MB |
| `R13_2025.xlsx` | MŠMT, ředitelství škol (asistenti pedagoga) k 30. 9. 2025: https://dsia.msmt.cz/vystupy/region/data/R13_2025.xlsx | 16 MB |
| `RSSZ-cela-CR.jsonld` | Rejstřík škol a školských zařízení, celá ČR (aktualizuje se denně): https://lkod-ftp.msmt.gov.cz/00022985/88a7c12b-6084-4e47-8b50-46097c6e683f/RSSZ-cela-CR.jsonld | 31 MB |

Přehled výkonových dat MŠMT: https://dsia.msmt.cz/vystupy/region/vu_region2025.html. Metodické pokyny k výkazům a formuláře jsou na stejném webu.

## 2. Spustit skripty

Jen Python 3, žádné další knihovny. Z kořene repozitáře:

```sh
mkdir -p data/csv
python3 skripty/xlsx2csv.py data/raw/M03_2025.xlsx data/csv v0325t v0325a_2 v0325a_3 v0325a_4 v0325_43
python3 skripty/xlsx2csv.py data/raw/R13_2025.xlsx data/csv v1325_3

# kalkulačka: profil každé školy a typické školy
python3 skripty/skoly.py data/csv                      # vytvoří data/skoly_rows.json a data/skoly_typy.json
python3 skripty/skoly_js.py data/csv web/skoly.js data/skoly_typy.json data/raw/RSSZ-cela-CR.jsonld   # rejstřík: názvy škol

# graf úvodní stránky: úplné agregace za ČR a všech 14 krajů
python3 skripty/kraje.py data/csv web/kraje-data.js

# stránka My, děti: součty za ČR a kraje
python3 skripty/deti.py data/csv data/raw/RSSZ-cela-CR.jsonld > web/deti-data.js
```

Se stejnými vstupními soubory vyjdou `web/skoly.js` i `web/deti-data.js` bajt po bajtu stejně. Rejstřík se ale mění denně, takže kapacity speciálních škol se mohou s novější verzí mírně lišit.

Co který list výkazu obsahuje a jak se počítá, popisuje [`metodika/reserse-data-o-skolach.md`](../metodika/reserse-data-o-skolach.md).
