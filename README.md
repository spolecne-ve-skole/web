# Společně ve škole – web

Web rodičovské iniciativy k novele školského zákona o asistentech pedagoga (sněmovní tisk 354). Pracovní název, zatím neveřejné.

Nosná myšlenka: stát musí dát podporu všem dětem, které ji potřebují, a pro každé najít vhodnou formu. **Jiná forma podpory ano, méně podpory ne.**

## Co tu je

- `web/` – celý web. Čisté HTML, CSS a JavaScript, bez sestavování a bez knihoven. Podrobnosti v [`web/README.md`](web/README.md).
  - `index.html` – úvodní stránka: co na novele podporujeme, kalkulačka pro konkrétní školu, rozcestník, časová osa.
  - `proc-novela.html` – rozbor argumentů vlády k novele.
  - `fakta.html` – fakta a mýty o společném vzdělávání.
  - `deti.html` – „My, děti“: kolik dětí potřebuje asistenta, stupně podpory, speciální školy, kraje.
  - `pribehy.html` a `pribehy/` – příběhy rodin a formulář pro poslání příběhu.
  - `petice.html`, `o-nas.html` – požadavky petice a kdo za iniciativou stojí.
- `skripty/` – výpočty z veřejných dat MŠMT (`web/skoly.js`, `web/deti-data.js`) a generátor stránek příběhů (`pribehy.mjs`).
- `metodika/` – rešerše zdrojů dat a výzkumu, ze kterých web vychází.
- `data/` – návod, odkud stáhnout data a jak výpočet zopakovat. Samotná data v repozitáři nejsou.
- `grafika/` – zdrojová grafika v plném rozlišení. Na web se nenasazuje, web používá zmenšené verze ve `web/images/`.

Pokyny pro AI agenty: [`AGENTS.md`](AGENTS.md).

## Spuštění na vlastním počítači

```sh
cd web
python3 -m http.server 8766
```

Pak otevřete http://127.0.0.1:8766. Web funguje i otevřený přímo ze souboru.

## Data a soukromí

Všechna čísla jsou z veřejných dat: výkonové výkazy MŠMT (M 3, R 13), rejstřík škol, sněmovní tisk 354. Za jednotlivé školy web ukazuje počty dětí s podporou a hodiny asistentů tak, jak je zveřejňuje MŠMT, bez prahu (od 18. 12. 2026). Výjimka: děti se 4./5. stupněm jen při aspoň 3 dětech. Práh je ve `skripty/skoly_js.py` jako `MIN` (0 = vypnuto, 5 = zapnuto) a `MIN_S45`. Mapa malých škol má vlastní práh 5, viz `metodika/mapa-skol.md`.

Jak čísla zopakovat: [`data/README.md`](data/README.md).

## Licence

- Kód (`web/*.js`, `web/*.css`, `skripty/`): MIT, viz [`LICENSE`](LICENSE).
- Texty a grafy: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.cs).
- Data MŠMT jsou pod licencí CC BY 4.0, rejstřík škol je volně užitelný. Zdroj je uveden u každého grafu.
