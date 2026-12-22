# Pokyny pro AI agenty (Codex, Claude)

Web rodičovské iniciativy Společně ve škole k novele školského zákona o asistentech pedagoga (sněmovní tisk 354). Strategie, úkoly a soukromé podklady jsou v soukromém repozitáři `spolecne-ve-skole/podklady` (na disku `../spolecne-ve-skole`). Začněte souborem `../spolecne-ve-skole/AGENTS.md` a úkolníčkem `../spolecne-ve-skole/06-ukoly.md`.

## Jak web funguje

- Čisté HTML, CSS a JS bez sestavování a bez knihoven. Popis souborů: [`web/README.md`](web/README.md).
- Nasazení: push do `main` → GitHub Actions (`.github/workflows/pages.yml`) → https://spolecneveskole.cz. Při nasazení se spouští `node skripty/pribehy.mjs`.
- Mapa stránek je cesta návštěvníka: zaujmout (`index.html`), vysvětlit novelu (`proc-novela.html`), informovat (`fakta.html`, `deti.html`), dojmout (`pribehy.html`), podepsat (`petice.html`). `o-nas.html` je v patičce.
- Menu a patička jsou v každém HTML souboru zvlášť a navíc v šabloně `skripty/pribehy.mjs`. Při změně upravte všechny.

## Pravidla, která se snadno poruší

- **E-maily:** nikdy neodesílat bez Martinova výslovného souhlasu s konkrétním finálním návrhem a adresáty. Nejdřív ukázat předmět, celé znění, všechny příjemce včetně kopie a skryté kopie a případné přílohy; pak vyčkat na pokyn k odeslání právě této verze. Obecný návrh oslovit lidi nebo „poslat e-mail“ ani souhlas s plánem nestačí. Bez schválení pouze připravit návrh či koncept; neodesílat ani nenaplánovat automatické odeslání. Při věcné změně textu, příjemců nebo příloh vyžádat nový souhlas. Viz [společné pokyny](../AGENTS.md).
- **Cache:** po každé změně CSS, JS nebo dat zvyšte `?v=…` u `<link>` a `<script>` ve všech HTML, které soubor načítají. Jinak návštěvníci dostanou starou verzi.
- **Generované soubory ručně neupravujte:** `web/skoly.js` (`skripty/skoly_js.py`), `web/deti-data.js` (`skripty/deti.py`), `web/pribehy/*.html` (`skripty/pribehy.mjs`) a `web/fakta/*.html` (`skripty/fakta.mjs`). Postup je v `data/README.md` a `web/README.md`.
- **Ochrana malých počtů (upřesněno Martinem 18. 12. 2026):** počet dětí se 4. a 5. stupněm podpory ve škole i družině zveřejňovat od 3 dětí, jinak `null` včetně skutečné nuly. Ostatní údaje o podpoře a hodinách AP se přebírají z veřejných dat MŠMT bez dřívějšího prahu 5. Stejné pravidlo platí pro kalkulačku i mapu; skrytá nová školní hodnota má společné rozmezí 0–48 hodin a nevyplňuje se skutečným chráněným počtem.
- **Tvrzení:** co tvrdí vláda a RIA o novele, rozebírá `proc-novela.html`. Otázky o inkluzi obecně jsou v `fakta-data.js`; přehled je na `fakta.html` a podrobné stránky v `fakta/` vyrábí `skripty/fakta.mjs`. Každé tvrzení je na jednom místě.
- **Zdroje:** každé tvrzení má zdroj (zákon, důvodová zpráva a RIA, MŠMT, ČŠI, výzkum). Vlastní výpočet označte. Doslovné citace jen ověřené v původním dokumentu, jinak „shrnutí stanoviska“.
- **Ukázková data:** modelové příběhy (`model: true` v `pribehy-data.js`) jsou vymyšlené a na webu viditelně označené. Ukázkoví lidé a organizace jsou od spuštění z `o-nas-data.js` odstranění, nové nepřidávejte. Nic vymyšleného nesmí vypadat jako skutečné. Žádná skutečná jména bez výslovného souhlasu.
- **Web je spuštěný (22. 12. 2026, pokyn Martina):** stránky se indexují a nemají označení prototypu. Do nových stránek a generátorů nedávejte `noindex` ani „Pracovní prototyp, neveřejné“. `noindex` má jen `404.html`.
- **Commity:** autor s noreply e-mailem GitHubu, ne pracovním. Před commitem `git status`: na repozitáři pracuje víc agentů, cizí rozdělanou práci necommitujte naslepo.

## Tón a texty

- **Před generováním nebo úpravou článků** přečtěte společný redakční standard v soukromých podkladech: `../podklady/12-redakcni-styl-clanku.md` (v tomto workspace). Řídí hlas, práci s fakty, lidskou situací a opomíjenou souvislostí; doplňuje pravidla níže. Dokumentace stylu se na veřejný web nekopíruje.
- Česky, krátké věty, konkrétně. Žádné nadsázky, které by oponent snadno vyvrátil.
- „Směr ano, parametry takhle ne.“ Dobré části novely otevřeně podporujeme. Úvodní stránka musí sedět příznivci i odpůrci inkluze: ukazuje, co je v systému špatně tak jako tak a co novela ještě zhorší.
- Nestranicky, napříč diagnózami, se školami, ne proti nim.
- Vzhled: motiv školního sešitu (modrý inkoust, červený okraj). Bez křiklavých žlutých rámečků, bez generických „SaaS“ karet.

## Ověření před pushem

Spusťte `python3 -m http.server 8766` ve složce `web/`, projděte změněné stránky na šířce 1280 i 390 px a zkontrolujte, že nic nepřetéká do strany a v konzoli nejsou chyby. Kalkulačka: vyberte školu a ověřte, že se čísla spočítají.
