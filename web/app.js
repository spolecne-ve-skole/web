/* Společně ve škole – logika úvodní stránky (index.html) a stránky Fakta a mýty (fakta.html). Bez knihoven, funguje i z file://. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined) n.append(kid);
    return n;
  };
  const SVGNS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs = {}, text) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  // oddělovač tisíců: úzká nezlomitelná mezera (běžná nezlomitelná je v Charteru příliš široká)
  const fmt = (x, d = 1) => x.toLocaleString("cs-CZ", { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\u00a0/g, "\u202f");
  const fmtSigned = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x), 1);
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------- Model PHAmax (RIA k tisku 354) ---------- */
  const PPC = 32; // hodin přímé práce na úvazek
  function coef(avg) {
    if (avg < 15) return 0;
    if (avg <= 18) return 0.8;
    if (avg <= 24) return 1.0;
    if (avg <= 27) return 1.1;
    return 1.2;
  }

  function phamax(i, opts = {}) {
    const lift = opts.liftTo15 ? (a) => Math.max(a, 15) : (a) => a;
    const classes = i.c1 + i.c25 + i.c69;
    const pupils = i.p1 + i.p25 + i.p69;
    const avgAll = classes ? pupils / classes : 0;
    const avg1 = i.c1 ? i.p1 / i.c1 : 0;
    const avg25 = i.c25 ? lift(i.p25 / i.c25) : 0;
    const avg69 = i.c69 ? lift(i.p69 / i.c69) : 0;
    const zeroed = !opts.liftTo15 && classes > 0 && avgAll < 15;
    // tříd 1. ročníku s aspoň 15 prvňáky: u vybrané školy známe přesně, jinak podle průměru 1. ročníku
    const big1 = Number.isFinite(i.c1big) ? Math.min(i.c1big, i.c1) : (avg1 >= 15 ? i.c1 : 0);

    // RIA: nominální hranice 10 % a koncentrační hranice 175 % podílu HN v obci.
    // Modelové předpoklady: použít přísnější z obou krácení, nesčítat je;
    // PO3/jazyk krátit nejvýše na polovinu, PO4/5 nekrátit.
    const hnShare = pupils ? i.hn / pupils : 0;
    const obecPct = i.obecPct ?? null;
    const invalidObec = obecPct !== null && (!Number.isFinite(obecPct) || obecPct <= 0 || obecPct > 100);
    const reductionAt = (threshold, kind) => {
      const excess = Math.max(0, (hnShare - threshold) / threshold);
      const factor = 1 - Math.min(excess, 1) / 2;
      const hnHours = hnShare > threshold ? i.hn + threshold * pupils : i.hn * 2;
      return { threshold, kind, excess, factor, hnHours, hours: hnHours + (i.s3 * 5 + i.jaz) * factor };
    };
    const nominal = reductionAt(0.10, "nominal");
    const concentration = obecPct !== null && !invalidObec ? reductionAt(1.75 * obecPct / 100, "concentration") : null;
    // Rozhodnutí nesmí záviset na neznámém PO3: nižší hranice je vždy stejně přísná nebo přísnější.
    const reduction = concentration && concentration.threshold < nominal.threshold ? concentration : nominal;
    const { hnHours, factor: needFactor } = reduction;

    const rows = [
      { label: `Třídy 1. ročníku s aspoň 15 prvňáky (${big1} × 18 h)`, h: big1 * 18, z: true },
      { label: `Třídy 2.–5. ročníku (${i.c25} × 4,5 h × ${fmt(coef(avg25), 1)})`, h: i.c25 * 4.5 * coef(avg25), z: true },
      { label: `Třídy 6.–9. ročníku (${i.c69} × 1,5 h × ${fmt(coef(avg69), 1)})`, h: i.c69 * 1.5 * coef(avg69), z: true },
      { label: `Žáci se 3. stupněm (${i.s3 === null ? "?" : i.s3} × 5 h)`, h: i.s3 * 5 * needFactor, base: i.s3 * 5, z: true },
      { label: `Žáci se 4. a 5. stupněm (${i.s45 === null ? "?" : i.s45} × 24 h)`, h: i.s45 * 24, z: false },
      { label: `V družině (${i.sd45} × 8 h)`, h: i.sd45 * 8, z: false },
      { label: `Žáci z rodin v hmotné nouzi (${i.hn} × 2 h)`, h: hnHours, base: i.hn * 2, z: true },
      { label: `Žáci s nedostatečnou znalostí češtiny (${i.jaz} × 1 h)`, h: i.jaz * needFactor, base: i.jaz, z: true },
    ];
    for (const r of rows) { r.gross = r.h; r.zeroed = zeroed && r.z && r.h > 0; if (zeroed && r.z) r.h = 0; }
    // Neznámé PO nesmějí vytvořit zdánlivě úplný součet. Pod 15 se PO3 neuplatňuje.
    const missing = [];
    if (invalidObec) missing.push("platný podíl hmotné nouze v obci (více než 0 a nejvýše 100 %), nebo pole ponechte prázdné");
    if (i.c1 > 0 && i.c1big === null && !zeroed) { missing.push("počet prvních tříd s alespoň 15 prvňáky"); rows[0].h = null; }
    if (i.s3 === null && !zeroed) { missing.push("počet dětí se 3. stupněm"); rows[3].h = null; }
    if (i.s45 === null) { missing.push("počet dětí se 4. a 5. stupněm"); rows[4].h = null; }
    const total = missing.length ? null : rows.reduce((s, r) => s + r.h, 0);
    return { rows, total, missing, avgAll, zeroed, hnShare, sdHours: rows[5].h, reduction, nominal, concentration, invalidObec };
  }

  function thresholdNotices(i) {
    const classes=i.c1+i.c25+i.c69,pupils=i.p1+i.p25+i.p69;
    if (!classes) return [];
    const r=phamax(i), notices=[];
    if (pupils<15*classes) {
      notices.push(`Do celoškolního průměru 15 chybí ${15*classes-pupils} ${15*classes-pupils===1?"žák":15*classes-pupils<=4?"žáci":"žáků"}. Pod hranicí zůstávají jen příspěvky za PO4/5 ve škole a družině. Přesný zisk při dosažení hranice závisí také na rozdělení nových žáků do tříd a jejich potřebách.`);
    } else {
      const drop=Math.floor(pupils-15*classes)+1;
      if(drop<=3) {
        const relevant=r.rows.filter(row=>row.z);
        const lost=relevant.some(row=>row.h===null)||r.invalidObec?null:relevant.reduce((sum,row)=>sum+row.h,0);
        notices.push(`Při úbytku ${drop} ${drop===1?"žáka":"žáků"} klesne celoškolní průměr pod 15. Příspěvky, které se pod touto hranicí nulují, v nynějším zadání představují ${lost===null?"neznámý počet hodin; doplňte chybějící údaje":`${fmt(lost,1)} h týdně`}. PO4/5 ve škole a družině zůstává. Jde o dopad samotné hranice při ostatních parametrech beze změny; skutečný úbytek žáků může změnit i další části výpočtu.`);
      }
      for(const [label,c,p,rate] of [["2.–5. ročníku",i.c25,i.p25,4.5],["6.–9. ročníku",i.c69,i.p69,1.5]]) {
        if(!c) continue;
        const k=coef(p/c), candidates=[];
        for(const boundary of [18,24,27]) {
          const to=p/c<=boundary?Math.floor(boundary*c)+1:boundary*c,d=to-p,next=coef(to/c);
          if(d&&Math.abs(d)<=3&&next!==k) candidates.push({d,next});
        }
        candidates.sort((a,b)=>Math.abs(a.d)-Math.abs(b.d));
        if(candidates.length) {
          const {d,next}=candidates[0];
          notices.push(`Při změně počtu žáků ve ${label} o ${d>0?"+":"−"}${Math.abs(d)} se koeficient naplněnosti změní z ${fmt(k,1)} na ${fmt(next,1)}. Samotný příspěvek za tyto třídy se změní z ${fmt(c*rate*k,1)} na ${fmt(c*rate*next,1)} h týdně; ostatní složky zde neměníme.`);
        }
      }
    }
    return notices;
  }
  const CALC_FIELDS=["c1","p1","c25","p25","c69","p69","s3","s45","sd45","hn","jaz","obecPct","now","c1big"];
  const CALC_MODEL="RIA-354-20261221";
  function fteToHours(value) {
    const text=String(value).trim();
    if(text==="") return null;
    if(!/^\d+(?:[.,]\d+)?$/.test(text)) return NaN;
    const hours=Number(text.replace(",","."))*36;
    return Number.isFinite(hours)?hours:NaN;
  }
  function parseSavedCalculation(text) {
    if(text.length>50000) throw new Error("Soubor je příliš velký.");
    const data=JSON.parse(text),st=data.state;
    if(data.format!=="spolecneveskole-kalkulacka"||data.version!==1||data.model!==CALC_MODEL||!st||!data.inputs) throw new Error("Neznámý formát nebo verze výpočtu.");
    if(st.dataYear!==undefined && ![2025,2026].includes(st.dataYear)) throw new Error("Neplatný rok výkazu.");
    if(st.clubSource!==undefined && !["none","2025","manual"].includes(st.clubSource)) throw new Error("Neplatný zdroj družiny.");
    if(st.dataYear===2026 && (st.nowIncludesClub || !st.clubSource)) throw new Error("Nesouhlasí rozsah srovnání.");
    for(const id of CALC_FIELDS) {
      const v=data.inputs[id];
      if(typeof v!=="string"||v.length>32||v!==""&&!(id==="obecPct"?/^\d+(?:[.,]\d+)?$/:/^\d+(?:\.\d+)?$/).test(v)) throw new Error("Neplatný vstup.");
    }
    for(const key of ["assumedCounts","touched"]) if(!Array.isArray(st[key])||st[key].some(id=>!CALC_FIELDS.includes(id))) throw new Error("Neplatné označení neznámých údajů.");
    if(st.assumedCounts.some(id=>!["s3","s45"].includes(id))) throw new Error("Neplatné skryté počty.");
    if(!["type","data","reference","unknown","user"].includes(st.nowMode)) throw new Error("Neplatný zdroj výchozího stavu.");
    if(st.nowUnit!==undefined&&!["hours","fte"].includes(st.nowUnit)) throw new Error("Neplatná jednotka výchozího stavu.");
    for(const key of ["typeAdjusted","clubHidden","nowIncludesClub","hasClub"]) if(typeof st[key]!=="boolean") throw new Error("Neplatný stav výpočtu.");
    for(const key of ["typeNow","schoolNow","c1big"]) if(st[key]!==null&&(!Number.isFinite(st[key])||st[key]<0)) throw new Error("Neplatná hodnota.");
    if(st.c1big!==(data.inputs.c1big===""?null:Number(data.inputs.c1big))) throw new Error("Nesouhlasí počet prvních tříd.");
    if(!st.source||!["type","school","own"].includes(st.source.kind)||typeof st.source.name!=="string"||st.source.name.length>500) throw new Error("Neplatný název výpočtu.");
    for(const key of ["id","group"]) if(st.source[key]!=null&&(typeof st.source[key]!=="string"||st.source[key].length>100)) throw new Error("Neplatný typ školy.");
    if(typeof st.estimate!=="string"||st.estimate.length>2000||st.schoolKey!==null&&(typeof st.schoolKey!=="string"||st.schoolKey.length>1000)) throw new Error("Neplatný popis výpočtu.");
    const types=["A_malotridka","B_prvni_stupen","C_mala_uplna","D_stredni","E_velka"];
    if(st.source.kind==="type"&&!types.includes(st.source.id)||st.source.group!=null&&!types.includes(st.source.group)) throw new Error("Neznámý typ školy.");
    return data;
  }

  /* ---------- Rozvrh: součty PPČ zůstávají za celou školu ---------- */

  /* ---------- Kalkulačka ---------- */
  const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
  const hoursAcc = (x) => {               // „1 hodinu / 2 hodiny / 5 hodin / 2,5 hodiny“
    const r = Math.round(x * 10) / 10;
    return `${fmt(r, 1)} ${Number.isInteger(r) ? plural(r, "hodinu", "hodiny", "hodin") : "hodiny"}`;
  };
  const avgPupils = (x) => {
    const r = Math.round(x * 10) / 10;
    return Number.isInteger(r) ? `${fmt(r, 0)} ${plural(r, "žák", "žáci", "žáků")}` : `${fmt(r, 1)} žáka`;
  };

  // o kolik procent úvazků asistentů skupina škol přijde (souhrn za skupinu)
  const lossPct = (t) => (1 - t.ap_nov_mean / t.ap_now_mean) * 100;
  const GROUP_OF = { A: "A_malotridka", B: "B_prvni_stupen", C: "C_mala_uplna", D: "D_stredni", E: "E_velka" };

  // Domečky od nejmenší po největší školu
  const HOUSES = {
    A_malotridka: { w: 62, floors: 1, cols: 2, roof: "pitched", bell: true },
    B_prvni_stupen: { w: 86, floors: 1, cols: 4, roof: "pitched" },
    C_mala_uplna: { w: 100, floors: 2, cols: 4, roof: "pitched" },
    D_stredni: { w: 124, floors: 3, cols: 5, roof: "hip", clock: true },
    E_velka: { w: 150, floors: 4, cols: 6, roof: "flat" },
  };
  function houseSvg({ w, floors, cols, roof, bell, clock }) {
    const FH = 22, RH = roof === "flat" ? 6 : roof === "hip" ? 16 : 22, top = bell ? 14 : 2, k = 1.2;
    const H = top + RH + floors * FH + 1, y0 = H - 1 - floors * FH, ry = y0 - RH;
    const s = svg("svg", { width: (w + 10) * k, height: H * k, viewBox: `-5 0 ${w + 10} ${H}`, "aria-hidden": "true" });
    if (bell) s.append(svg("path", { class: "house__roof", d: `M${w / 2 - 5},${ry + 8} V${ry - 4} L${w / 2},${ry - 12} L${w / 2 + 5},${ry - 4} V${ry + 8} Z` }));
    if (roof === "pitched") s.append(svg("path", { class: "house__roof", d: `M-4,${y0} L${w / 2},${ry} L${w + 4},${y0} Z` }));
    else if (roof === "hip") s.append(svg("path", { class: "house__roof", d: `M-4,${y0} L${w * 0.2},${ry} L${w * 0.8},${ry} L${w + 4},${y0} Z` }));
    else s.append(svg("rect", { class: "house__roof", x: -3, y: ry, width: w + 6, height: RH, rx: 1 }));
    if (clock) s.append(svg("circle", { class: "house__win", cx: w / 2, cy: ry + RH / 2 + 1, r: 4.5 }));
    s.append(svg("rect", { class: "house__wall", x: 0, y: y0, width: w, height: floors * FH }));
    const cw = w / cols, ww = Math.min(cw * 0.5, 10);
    for (let f = 0; f < floors; f++) {
      const ground = f === floors - 1;
      for (let c = 0; c < cols; c++) {
        const cx = cw * (c + 0.5);
        if (ground && Math.abs(cx - w / 2) < ww / 2 + 8) continue;  // místo pro dveře
        s.append(svg("rect", { class: "house__win", x: cx - ww / 2, y: y0 + f * FH + 6, width: ww, height: 10, rx: 1 }));
      }
    }
    s.append(svg("rect", { class: "house__door", x: w / 2 - 5, y: H - 1 - 15, width: 10, height: 15, rx: 1 }));
    return s;
  }

  function initCalc() {
    // nápověda v samostatném okně
    for (const b of document.querySelectorAll("[data-dialog]")) {
      const d = document.getElementById(b.dataset.dialog);
      b.addEventListener("click", () => d.showModal());
      d.addEventListener("click", (e) => { if (e.target === d) d.close(); });   // klik mimo okno zavře
    }
    const ids = CALC_FIELDS;
    const inp = Object.fromEntries(ids.map((id) => [id, $("#" + id)]));
    // nowMode: type (medián typu), data (R13 2026 nebo R43 2025), reference (jiná typická škola), unknown, user
    const state = { dataYear: 2026, clubSource: "none", c1big: null, source: null, schoolKey: null, estimate: "", typeNow: null, schoolNow: null, nowMode: "type", nowUnit: "hours", typeAdjusted: false, assumedCounts: new Set(), touched: new Set(), clubHidden: false, nowIncludesClub: false, hasClub: false };
    const fteInput=$("#now-fte");
    const syncFte=()=>{fteInput.value=inp.now.value===""?"":(Number(inp.now.value)/36).toLocaleString("cs-CZ",{useGrouping:false,maximumFractionDigits:8});};
    const read = () => {
      const i = Object.fromEntries(ids.map((id) => [id, Math.max(0, parseFloat(inp[id].value) || 0)]));
      for (const id of ["s3", "s45"]) if (inp[id].value === "" && !state.assumedCounts.has(id)) i[id] = null;
      const obecValue = inp.obecPct.value.trim();
      i.obecPct = obecValue === "" ? null : /^\d+(?:[.,]\d+)?$/.test(obecValue) ? Number(obecValue.replace(",", ".")) : NaN;
      i.c1big = state.c1big;
      return i;
    };
    const set = (vals) => { for (const [k, v] of Object.entries(vals)) inp[k].value = v === null || v === undefined ? "" : String(v); if("now" in vals) syncFte(); };
    $("#now-unit").addEventListener("change",e=>{state.nowUnit=e.target.value;syncFte();render();});
    fteInput.addEventListener("input",()=>{
      const hours=fteToHours(fteInput.value);
      inp.now.value=hours===null||Number.isNaN(hours)?"":String(hours);
      inp.now.dispatchEvent(new Event("input",{bubbles:true}));
    });


    /* --- ulice s domečky --- */
    const street = $("#types");
    const houses = [];
    for (const info of TYPE_INFO) {
      const t = TYPY[info.id];
      if (!t) continue;
      const b = el("button", { type: "button", class: "house", role: "radio", "aria-checked": "false", "data-id": info.id,
        "aria-label": `${info.name}, ${fmt(t.n, 0)} škol v Česku, modelově o ${fmt(lossPct(t), 0)} % úvazků méně`, title: info.desc },
        el("span", { class: "house__art" }, el("span", { class: "house__tag", text: "Sem patří vaše škola" }), houseSvg(HOUSES[info.id])),
        el("span", { class: "house__name", text: info.name }),
        el("span", { class: "house__count", text: `${fmt(t.n, 0)} škol` }),
        el("span", { class: "house__loss", title: "O kolik procent úvazků asistentů by školy této skupiny přišly, souhrnně za celou skupinu" },
          el("span", { "aria-hidden": "true", text: "↓ " }), `${fmt(lossPct(t), 0)} % úvazků`));
      b.addEventListener("click", () => pickType(info.id));
      b.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const nb = houses[(houses.indexOf(b) + step + houses.length) % houses.length];
        nb.focus(); pickType(nb.dataset.id);
      });
      houses.push(b);
      street.append(b);
    }
    // id = vybraná typická škola; group = skupina, kam patří vyhledaná škola (rozsvítí se její domeček)
    function markType(id, group = null) {
      for (const b of houses) {
        const on = b.dataset.id === id;
        b.setAttribute("aria-checked", on);
        b.classList.toggle("is-group", b.dataset.id === group);
        b.tabIndex = on || (!id && b === houses[0]) ? 0 : -1;
      }
    }
    function pickType(id) {
      const t = TYPY[id], info = TYPE_INFO.find((x) => x.id === id);
      state.dataYear = 2026;
      state.clubSource = "none";
      state.typeNow = t.ap_now_med_h;
      state.nowMode = "type";
      state.typeAdjusted = false;
      state.assumedCounts.clear(); state.touched.clear(); state.clubHidden = false; state.nowIncludesClub = false; state.hasClub = false;
      set({ c1: t.c1, p1: t.p1, c25: t.c25, p25: t.p25, c69: t.c69, p69: t.p69,
            s3: t.po3, s45: Math.round(t.po45), sd45: null, hn: 0, jaz: 0, obecPct: null, now: state.typeNow });
      state.c1big = t.c1 && t.p1 / t.c1 >= 15 ? t.c1 : 0;
      inp.c1big.value = state.c1big;
      state.source = { kind: "type", id, name: info.name, t };
      state.schoolKey = null;
      state.estimate = "Ukázkové počty vycházejí z průměru této skupiny škol. Šipkami je můžete upravit.";
      $("#find").value = "";
      setSchoolParam(null);
      markType(id); render();
    }

    /* --- vyhledání školy --- */
    const find = $("#find"), list = $("#find-list");
    const index = SKOLY.map((s) => norm(`${s[14] || ""} ${s[0]} ${s[1]}`));
    // Název školy z rejstříku (s[14]); obec připojíme, jen když v názvu není. Bez názvu obec a ulice.
    const schoolLabel = (s) => !s[14] ? `${s[0]}, ${s[1]}` : norm(s[14]).includes(norm(s[0])) ? s[14] : `${s[14]}, ${s[0]}`;
    // Název + obec + adresa tvoří stabilní a jednoznačný klíč pro sdílený odkaz na školu.
    const schoolKey = (s) => `${s[14] || ""}|${s[0]}|${s[1]}`;
    function setSchoolParam(value) {
      try {
        const url = new URL(location.href);
        if (value) url.searchParams.set("skola", value);
        else url.searchParams.delete("skola");
        history.replaceState(null, "", url);
      } catch (_) {
        // Kalkulačka funguje i v prohlížečích, které nepovolí změnit lokální file:// adresu.
      }
    }
    let hits = [], active = -1;
    function closeList() { list.hidden = true; find.setAttribute("aria-expanded", "false"); find.removeAttribute("aria-activedescendant"); active = -1; }
    function showList() {
      const q = norm(find.value.trim());
      list.innerHTML = "";
      if (q.length < 2) { closeList(); return; }
      const toks = q.split(/\s+/);
      hits = [];
      for (let k = 0; k < SKOLY.length && hits.length < 8; k++) if (toks.every((t) => index[k].includes(t))) hits.push(k);
      if (!hits.length) list.append(el("li", { class: "find__empty", role: "option", "aria-disabled": "true", text: "Žádná běžná základní škola. Zkuste jen název obce nebo školy." }));
      hits.forEach((k, n) => {
        const s = SKOLY[k], pupils = s[4] + s[6] + s[8];
        const li = el("li", { id: `find-${n}`, role: "option", "aria-selected": "false" },
          el("span", { class: "find__name", text: schoolLabel(s) }),
          el("span", { class: "find__meta", text: `${s[1]}, ${s[0]}, ${s[2]} kraj, ${fmt(pupils, 0)} žáků` }));
        li.addEventListener("mousedown", (e) => { e.preventDefault(); pickSchool(k); });
        list.append(li);
      });
      list.hidden = false; find.setAttribute("aria-expanded", "true");
    }
    function moveActive(d) {
      if (!hits.length) return;
      active = (active + d + hits.length) % hits.length;
      [...list.children].forEach((li, n) => li.setAttribute("aria-selected", n === active));
      find.setAttribute("aria-activedescendant", `find-${active}`);
      list.children[active].scrollIntoView({ block: "nearest" });
    }
    find.addEventListener("input", () => { active = -1; showList(); });
    find.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) showList(); moveActive(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveActive(-1); }
      else if (e.key === "Enter") { e.preventDefault(); if (active >= 0) pickSchool(hits[active]); else if (hits.length === 1) pickSchool(hits[0]); }
      else if (e.key === "Escape") closeList();
    });
    find.addEventListener("blur", () => setTimeout(closeList, 100));

    function pickSchool(k) {
      const s = SKOLY[k];
      const [s3, s45, nowH, clubPupils] = [s[10], s[11], s[12], s[15]];
      state.dataYear = 2026;
      state.clubSource = s[16] ? "2025" : "none";
      state.schoolNow = nowH;
      state.touched.clear();
      state.assumedCounts = new Set([...(s3 === null ? ["s3"] : []), ...(s45 === null ? ["s45"] : [])]);
      state.nowMode = nowH === null ? "unknown" : "data";
      set({ c1: s[3], p1: s[4], c25: s[5], p25: s[6], c69: s[7], p69: s[8], s3, s45, sd45: clubPupils, hn: 0, jaz: 0, obecPct: null, now: nowH });
      // Družina z jiného roku patří pouze do doplňkového odhadu.
      state.hasClub = state.clubSource === "2025";
      if (state.hasClub) state.touched.add("sd45");
      state.clubHidden = state.hasClub && clubPupils === null;
      state.nowIncludesClub = false;
      state.c1big = s[9];
      inp.c1big.value = state.c1big;
      state.source = { kind: "school", name: schoolLabel(s) };
      state.schoolKey = schoolKey(s);
      state.estimate = "";
      find.value = schoolLabel(s);
      setSchoolParam(schoolKey(s));
      state.source.group = GROUP_OF[s[13]] || null;
      closeList(); markType(null, state.source.group); render();
    }

    // Vlastní šipky fungují i na dotykových zařízeních bez číselné klávesnice.
    for (const button of document.querySelectorAll("[data-count-target]")) {
      button.addEventListener("click", () => {
        const field = inp[button.dataset.countTarget];
        const current = field.value === "" ? 0 : Number(field.value);
        field.value = Math.max(0, current + Number(button.dataset.countStep));
        field.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }

    $("#use-type-baseline").addEventListener("click", () => {
      const group = state.source && state.source.group;
      if (!group || !TYPY[group]) return;
      inp.now.value = TYPY[group].ap_now_med_h;
      syncFte();
      state.referenceType = TYPE_INFO.find(t => t.id === group).name;
      state.nowMode = "reference";
      render();
    });

    $("#out-incomplete").addEventListener("click", (event) => {
      const button = event.target.closest("[data-confirm-zero]");
      if (!button) return;
      const field = inp[button.dataset.confirmZero];
      field.value = "0";
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.focus();
    });

    /* --- ruční úpravy --- */
    $("#calc").addEventListener("input", (e) => {
      const id = e.target.id;
      if (!ids.includes(id)) return;
      if (id === "c1" || id === "p1") { state.c1big = null; inp.c1big.value = ""; }
      if (id === "c1big") state.c1big = inp.c1big.value === "" ? null : Math.max(0, +inp.c1big.value);
      if (["c1", "p1", "c25", "p25", "c69", "p69", "c1big"].includes(id) && state.source && state.source.kind !== "own") {
        state.source = { kind: "own", name: state.source.name };
        markType(null);
      }
      if (id === "s3" || id === "s45") {
        state.assumedCounts.delete(id);
        state.estimate = "";
        // Medián skupiny slouží dál jako pevná srovnávací základna scénáře.
        if (state.nowMode === "type") {
          state.typeAdjusted = true;
          state.estimate = "";
        }
      }
      if (["hn", "jaz", "sd45"].includes(id)) {
        if (inp[id].value === "") state.touched.delete(id);
        else state.touched.add(id);
      }
      if (id === "sd45") {
        state.clubHidden = false;
        state.clubSource = inp.sd45.value === "" ? "none" : "manual";
      }
      if (id === "now") state.nowIncludesClub = false;
      if (id === "now") state.nowMode = inp.now.value === "" ? "unknown" : "user";
      if (id === "now" && document.activeElement !== fteInput && state.nowUnit === "hours") syncFte();
      render();
    });

    function summary(i, r) {
      const box = $("#pick-summary");
      const classes = i.c1 + i.c25 + i.c69, pupils = i.p1 + i.p25 + i.p69;
      box.innerHTML = "";
      if (!classes) { box.append(el("p", { class: "facts__title", text: "Vyberte domeček nebo najděte svou školu." })); return; }
      const src = state.source;
      const title = !src ? "Vaše čísla" : src.kind === "own" ? `${src.name}, upravená čísla`
        : src.kind === "type" ? `Typická ${src.name.charAt(0).toLowerCase() + src.name.slice(1)}` : src.name;
      const tile = (num, label, cls = "", extra = null) =>
        el("div", { class: "fact " + cls }, el("strong", { class: "fact__num", text: num }), el("span", { class: "fact__label", text: label }), extra);
      const avgR = Math.round(r.avgAll * 10) / 10;
      const tiles = [
        tile(fmt(classes, 0), plural(classes, "třída", "třídy", "tříd")),
        tile(fmt(pupils, 0), plural(pupils, "žák", "žáci", "žáků")),
        tile(fmt(avgR, 1), r.zeroed ? "žáků na třídu, pod hranicí 15" : "žáků na třídu v průměru", r.zeroed ? "fact--alert" : ""),
      ];
      const groupId = src && (src.kind === "type" ? src.id : src.group);
      if (state.dataYear === 2026 && groupId && src.kind !== "own") {
        const g = TYPY[groupId], info = TYPE_INFO.find((x) => x.id === groupId);
        if (src.kind === "type") {
          tiles.push(tile(`${fmt(g.zero, 0)} z ${fmt(g.n, 0)}`, "takových škol v Česku má průměr pod 15", g.zero ? "fact--alert" : "",
            el("span", { class: "fact__bar", "aria-hidden": "true" }, el("i", { style: `width:${((g.zero / g.n) * 100).toFixed(1)}%` }))));
        } else {
          tiles.push(tile(`↓ ${fmt(lossPct(g), 0)} %`, `modelová změna úvazků: ${info.group} jako celek`, "fact--alert"));
        }
      }
      box.append(el("p", { class: "facts__title", text: title }), el("div", { class: "facts__row" }, tiles));
    }

    function nowSource() {
      if (inp.now.value === "") return state.source?.kind === "school" && state.schoolNow === null
        ? "Hodiny této školy neuvádíme: málo dětí s asistentem (ochrana osobních údajů)."
        : "Údaj chybí — můžete ho doplnit.";
      if (state.nowMode === "reference") return "Ukázka podle podobných škol, nikoli údaj vybrané školy.";
      if (state.nowMode === "data" && state.dataYear === 2026) return "Odhad z úvazků k 30. 9. 2026 včetně prvních tříd.";
      if (state.nowMode === "type") return state.typeAdjusted
        ? "Prostřední počet hodin u škol tohoto typu; úprava počtů dětí jej nemění."
        : `Prostřední počet hodin u škol tohoto typu podle dat ${state.dataYear}.`;
      if (state.nowMode === "data") return state.nowIncludesClub && state.hasClub ? "Podle požadovaného financování školy a její družiny (2025)" : "Podle požadovaného financování školy (2025)";
      return "Přímá práce asistentů za ZŠ bez družiny.";
    }

    // Chybějící údaje mají zůstat u čísel, i když je model umí vyčíslit bez nich.
    function renderInputGaps(i, r) {
      const gap = (text, target, action = "Doplnit údaj") => ({ text, target, action });
      const show = (id, title, gaps) => {
        const box = $(id);
        const wasOpen = box.querySelector("details")?.open;
        box.replaceChildren();
        if (!gaps.length) return;
        const details = el("details", {}, el("summary", { text: title }), el("ul", {}, ...gaps.map(g => el("li", { text: g.text }))));
        details.open = !!wasOpen;
        const first = gaps.find(g => g.target);
        if (first) details.append(el("button", { type: "button", "data-input-gap": first.target, text: first.action }));
        box.append(details);
      };
      const historical = ["data", "type", "reference"].includes(state.nowMode);
      show("#baseline-gaps", "Jak údaj upřesnit", historical ? [
        ...(state.dataYear === 2025 ? [gap("Podporu prvních tříd od září 2026 a další zdroje.", "now")] : []),
        gap("Skutečný rozvrh a změny týmu po výkazu.", "now"),
      ] : state.nowMode === "unknown" ? [gap("Celkové přímé hodiny asistentů za ZŠ.", "now")] : []);
      const gaps = [];
      if (!r.zeroed && !state.touched.has("hn")) gaps.push(gap("Počet žáků z rodin v hmotné nouzi.", "hn"));
      if (!r.zeroed && !state.touched.has("jaz")) gaps.push(gap("Počet žáků s nárokem na jazykovou podporu a nedostatečnou češtinou.", "jaz"));
      if (!r.zeroed && (state.assumedCounts.has("s3") || i.s3 === null)) gaps.push(gap("Počet žáků se 3. stupněm podpory.", "s3"));
      if (state.assumedCounts.has("s45") || i.s45 === null) gaps.push(gap("Počet žáků se 4./5. stupněm ve škole (skrytý).", "s45"));
      if (state.dataYear === 2025 && (state.clubHidden || !state.touched.has("sd45"))) gaps.push(gap("Počet dětí se 4./5. stupněm v družině.", "sd45"));
      if (!r.zeroed && i.c1 > 0 && i.c1big === null) gaps.push(gap("Počet tříd s alespoň 15 prvňáky.", "c1big"));
      if (state.source?.kind === "school") gaps.push(gap(`Změny tříd a počtu žáků po září ${state.dataYear}.`, "c1"));
      if (!r.zeroed && i.obecPct === null) gaps.push(gap("Podíl žáků z rodin v hmotné nouzi v obci; koncentrační krácení bez něj nepočítáme.", "obecPct"));
      show("#model-gaps", "Co lze doplnit", gaps);
      const wrap = $("#school-link-wrap");
      wrap.hidden = !state.schoolKey;
      if (state.schoolKey) {
        const link = new URL(location.href);
        link.search = "";
        link.searchParams.set("skola", state.schoolKey);
        link.hash = "kalkulacka";
        $("#school-calc-link").href = link.href;
      }
    }
    $("#calc").addEventListener("click", e => {
      const action = e.target.closest("[data-input-gap]");
      if (!action) return;
      const field = action.dataset.inputGap === "now" && state.nowUnit === "fte" ? fteInput : inp[action.dataset.inputGap];
      for (let parent = field.parentElement; parent; parent = parent.parentElement) if (parent.tagName === "DETAILS") parent.open = true;
      field.focus();
      field.scrollIntoView({ block: "center", behavior: "smooth" });
    });

    const S45_HIDDEN_MAX = 2;   // MIN_S45 = 3 ve skripty/skoly_js.py: pod 3 dětmi se počet neuvádí (0 až 2)
    function render() {
      const i = read(), r = phamax(i);
      const fteMode=state.nowUnit==="fte", invalidFte=fteMode&&Number.isNaN(fteToHours(fteInput.value));
      $("#now-unit").value=state.nowUnit;
      $("#now-hours-wrap").hidden=fteMode;
      $("#now-fte-wrap").hidden=!fteMode;
      $("#now-conversion").hidden=!fteMode;
      $("#now-conversion").textContent=inp.now.value!==""?`Přepočet: ${fmt(i.now/36,8)} úvazku × 36 = ${fmt(i.now,2)} hodin přímé práce týdně. Jde o součet úvazků, ne počet osob.`:"Dnešní plný úvazek odpovídá 36 hodinám přímé práce týdně. Zadejte součet úvazků, ne počet osob.";
      $("#now-fte-error").hidden=!invalidFte;
      fteInput.setAttribute("aria-invalid",String(invalidFte));
      fteInput.setAttribute("aria-describedby",invalidFte?"now-conversion now-fte-error":"now-conversion");
      $("#baseline-title").htmlFor=fteMode?"now-fte":"now";
      inp.obecPct.setAttribute("aria-invalid", String(r.invalidObec));
      inp.obecPct.setAttribute("aria-describedby", r.invalidObec ? "obec-hint obec-error" : "obec-hint");
      $("#obec-error").hidden = !r.invalidObec;
      const classes = i.c1 + i.c25 + i.c69;
      summary(i, r);
      const warnings = $("#calc-thresholds"), notices = thresholdNotices(i);
      warnings.hidden = !notices.length;
      warnings.replaceChildren(el("h4", {text:"Pozor na hranice výpočtu"}), ...notices.map(text=>el("p",{class:"calc__fine",text})));
      renderInputGaps(i, r);
      const complete = r.total !== null;
      const assumedLabels = [...state.assumedCounts].map(id => id === "s3" ? "3. stupněm" : "4. a 5. stupněm");
      // Skrytý počet dětí se 4./5. stupněm (pod prahem MIN_S45 ve skripty/skoly_js.py) je 0 až S45_HIDDEN_MAX: výsledek je rozmezí.
      const s45Hidden = state.assumedCounts.has("s45");
      const rHigh = complete && (s45Hidden || state.clubHidden) && !state.assumedCounts.has("s3")
        ? phamax({ ...i, s45: s45Hidden ? S45_HIDDEN_MAX : i.s45, sd45: state.clubHidden ? S45_HIDDEN_MAX : i.sd45 }) : null;
      const rangeMode = !!rHigh && rHigh.total !== null && rHigh.total > r.total;
      const schoolOnly = state.dataYear === 2026;
      const low = complete ? r.total - (schoolOnly ? r.sdHours : 0) : null;
      const high = rangeMode ? rHigh.total - (schoolOnly ? rHigh.sdHours : 0) : low;
      const primaryRange = high - low > 1e-9;
      const range = (a, b, digits = 2) => a === null ? "—" : Math.abs(b - a) > 1e-9 ? `${fmt(a, digits)}–${fmt(b, digits)}` : fmt(a, digits);
      const club = $("#club-estimate");
      const oldClub = state.clubSource === "2025";
      club.hidden = !schoolOnly || !complete || state.clubSource === "none";
      club.textContent = club.hidden ? "" : `Včetně družiny podle návrhu ${range(r.total, rangeMode ? rHigh.total : r.total, 0)} h týdně. ${oldClub ? "Družinu odhadujeme podle října 2025." : "Počet v družině jste zadali sami."}`;
      $("#club-hint").textContent = oldClub ? (state.clubHidden ? "Říjen 2025, skrytý počet (0 až 2). Můžete zadat aktuální údaj." : "Říjen 2025. Můžete zadat aktuální údaj.") : "Volitelné pro odhad s družinou.";
      inp.sd45.placeholder = state.clubHidden ? "0–2" : "?";
      inp.s45.placeholder = s45Hidden ? "0–2" : "?";
      const assumptionAffectsResult = state.assumedCounts.has("s45") || state.assumedCounts.has("s3") && !r.zeroed;
      $("#estimate-note").textContent = schoolOnly && s45Hidden ? "Kvůli ochraně dětí uvádíme u malých počtů rozmezí 0 až 2. Znáte-li přesný počet, můžete ho zadat." : complete && assumedLabels.length
        ? (rangeMode
          ? `Počet dětí se 4. a 5. stupněm ${s45Hidden && state.clubHidden ? "ve škole i v družině je skrytý" : s45Hidden ? "je skrytý" : "v družině je skrytý"} kvůli ochraně dětí (0 až ${S45_HIDDEN_MAX} děti), proto uvádíme rozmezí. Pro ředitele: znáte-li skutečný počet, zadejte ho výše.`
          : `${assumedLabels.length > 1 ? "Počty v obou skupinách jsou skryté" : `Počet dětí se ${assumedLabels[0]} je skrytý`} kvůli ochraně dětí. Pro orientační výpočet používáme 0. Pro ředitele: znáte-li skutečné počty, upravte je výše.`)
        : complete ? state.estimate : "";
      // hmotná nouze, čeština a družina začínají na nule: výsledek je bez nich a to musí být vidět hned u čísla
      // Chybějící části = pole, která uživatel nechal na výchozí nule; vědomě zadaná nula (nebo číslo) je údaj.
      const missingList = [["hn", "hmotné nouze"], ["jaz", "češtiny"], ...(schoolOnly ? [] : [["sd45", "družiny"]])]
        .filter(([id]) => !state.touched.has(id) && (!r.zeroed || id === "sd45")).map(([, label]) => label);   // pod 15 se hmotná nouze a čeština nulují
      const defaultsOnly = missingList.length > 0;
      const missingParts = missingList.length > 1 ? `${missingList.slice(0, -1).join(", ")} a ${missingList[missingList.length - 1]}` : missingList[0];
      $("#model-source").textContent = (r.zeroed ? "Pod průměrem 15: jen podpora 4./5. stupně. " : "") + (primaryRange ? "Rozmezí kvůli ochraně dětí" : assumptionAffectsResult ? "Odhad: u skrytých počtů předpokládáme 0" : "Orientační výpočet")
        + (defaultsOnly ? (assumptionAffectsResult ? `; bez ${missingParts}` : ` bez ${missingParts}`) : "")
        + (!r.zeroed && i.obecPct === null ? "; bez koncentračního krácení vůči obci" : "");
      $("#s3-word").textContent = plural(i.s3, "dítě", "děti", "dětí");
      $("#s45-word").textContent = plural(i.s45, "dítě", "děti", "dětí");

      // políčka k doplnění rostou s číslem
      for (const b of document.querySelectorAll("#calc .blank")) b.style.width = `${Math.max(1.6, (b.value || b.placeholder).length + 0.7)}ch`;
      // podle novely
      $("#out-hours").textContent = range(low, high, 0);
      const guidance = $("#out-incomplete");
      guidance.hidden = complete;
      guidance.replaceChildren();
      for (const id of ["s3", "s45", "c1big"]) {
        const needed = !complete && inp[id].value === "" && (id === "s45" || !r.zeroed && (id === "s3" || i.c1 > 0));
        inp[id].classList.toggle("is-missing", needed);
      }
      if (!complete) {
        const protectedCounts = state.source?.kind === "school" && state.estimate.startsWith("Otazník");
        guidance.append(el("p", {}, el("strong", { text: `Doplňte ${r.missing.join(" a ")}.` }),
          protectedCounts ? " Malé počty dětí nezveřejňujeme kvůli jejich ochraně." : ""));
        if (r.invalidObec) guidance.append(el("button", { type: "button", "data-input-gap": "obecPct", text: "Opravit podíl v obci" }));
        const actions = el("div", { class: "count-confirm" });
        for (const [id, label] of [["s3", "3. stupeň"], ["s45", "4./5. stupeň"]]) {
          if (!inp[id].classList.contains("is-missing")) continue;
          actions.append(el("button", { type: "button", class: "count-confirm__button", "data-confirm-zero": id,
            "aria-controls": id, text: `${label}: žádné děti (0)` }));
        }
        if (actions.children.length) {
          guidance.append(el("p", { text: "Zadejte známý počet výše. Pokud takové děti ve škole nejsou, potvrďte nulu:" }), actions);
        }
      }
      $("#new-big").classList.toggle("is-zero", high === 0 && classes > 0);
      // dnes
      $("#now-src").textContent = nowSource();
      $("#baseline-title").textContent = state.nowMode === "user" ? "Vámi zadaná podpora" : state.nowMode === "unknown" ? "Hodiny podpory" : ["type", "reference"].includes(state.nowMode) ? `Podobné školy v roce ${state.dataYear}` : `Podpora v roce ${state.dataYear}`;
      inp.now.placeholder = state.source?.kind === "school" && state.schoolNow === null ? "—" : "?";
      const known = inp.now.value !== "";
      const canReference = state.dataYear === 2026 && !!(state.source?.group && TYPY[state.source.group]);
      $("#use-type-baseline").hidden = known || !canReference;

      const scope = classes ? `za školu${schoolOnly ? " bez družiny" : ""} (${classes} ${plural(classes, "třída", "třídy", "tříd")})` : "";
      const withClub = state.nowIncludesClub && state.hasClub;
      $("#scope-now").textContent = scope + (withClub ? " a družinu" : "");
      $("#scope-new").textContent = scope + (!schoolOnly && (i.sd45 > 0 || withClub) ? " a družinu" : "");
      $("#grid-new").textContent = !schoolOnly && complete && r.sdHours > 0 ? `Z toho ${fmt(r.sdHours, 0)} hodin pro družinu.` : "";
      $("#grid-now").textContent = known ? (state.nowMode === "reference" && state.source?.kind === "school" && state.schoolNow === null
          ? "Pokud znáte hodiny asistentů vaší školy, přepište je výše." : "") : state.source?.kind === "school" && state.schoolNow === null
        ? `Doplňte hodiny asistentů pedagoga od školy${canReference ? ". Srovnání s typickou školou níže počty dětí ve vaší škole nezohledňuje" : ""}.`
        : "Zadejte hodiny přímé práce asistentů za týden.";

      // rozdíl
      const diffEl = $("#out-diff");
      diffEl.hidden = !(known && complete && classes) || primaryRange;
      if (!diffEl.hidden) {
        const d = r.total - (state.nowIncludesClub ? 0 : r.sdHours) - i.now;
        diffEl.classList.toggle("is-loss", d < 0);
        const comparison = state.nowMode === "reference" ? "Oproti typické škole" : state.nowMode === "data" ? (schoolOnly ? "Oproti úvazkům ze září 2026" : "Oproti požadovanému financování z roku 2025") : state.nowMode === "user" ? "Oproti vámi zadanému stavu" : `Oproti podobným školám v roce ${state.dataYear}`;
        const estimateWord = assumptionAffectsResult || defaultsOnly && !r.zeroed ? "odhadem " : "";
        const scopeNote = !schoolOnly && r.sdHours > 0 && !state.nowIncludesClub ? " (bez družiny)" : "";
        diffEl.textContent = Math.round(d) === 0 ? `${comparison} vychází ${estimateWord}přibližně stejně hodin týdně${scopeNote}.`
          : d < 0 ? `${comparison} vychází ${estimateWord}o ${hoursAcc(Math.round(-d))} týdně méně${scopeNote}${i.now ? ` (−${fmt((-d / i.now) * 100, 0)} %)` : ""}.`
          : `${comparison} vychází ${estimateWord}o ${hoursAcc(Math.round(d))} týdně více${scopeNote}.`;
      }
      $("#comparison-note").textContent = state.nowMode === "data"
        ? "Tento rozdíl není změnou proti úplnému současnému stavu. Doplňte dnešní hodiny a ověřte uvedené vstupy; konečné parametry novely se mohou změnit."
        : "Výsledek závisí na zadaných údajích a uvedených omezeních. Nejde o potvrzený příděl ani počet zaměstnanců.";

      $("#out-class").hidden = !classes;

      // rozpis pro ředitele
      $("#out-fte").textContent = complete ? (rangeMode ? `${fmt(r.total / PPC, 2)}–${fmt(rHigh.total / PPC, 2)}` : fmt(r.total / PPC, 2)) : "—";
      $("#out-avg").textContent = r.avgAll ? `Průměr celé školy: ${avgPupils(r.avgAll)} na třídu.` : "";
      // Stejný rozsah na obou stranách: družinu odečíst, pokud není ve výchozím stavu.
      const newLow = complete ? r.total - (state.nowIncludesClub ? 0 : r.sdHours) : null;
      const newHigh = complete ? (rangeMode ? rHigh.total - (state.nowIncludesClub ? 0 : rHigh.sdHours) : newLow) : null;
      const signed = (value, digits = 1) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${fmt(Math.abs(value), digits)}`;
      const delta = (low, high, digits = 1) => Math.abs(high - low) > 1e-9 ? `${signed(low, digits)} až ${signed(high, digits)}` : signed(low, digits);
      const compareRows = $("#out-comparison");
      compareRows.replaceChildren();
      for (const [label, before, low, high] of [
        ["Přímé hodiny týdně", known ? i.now : null, newLow, newHigh],
        ["Přepočtené úvazky", known ? i.now / 36 : null, newLow === null ? null : newLow / PPC, newHigh === null ? null : newHigh / PPC],
      ]) compareRows.append(el("tr", {}, el("th", { scope: "row", text: label }), el("td", { class: "num", text: before === null ? "—" : fmt(before, 2) }), el("td", { class: "num", text: range(low, high) })));
      $("#out-comparison-scope").textContent = `${nowSource()} Srovnání ${state.nowIncludesClub ? "zahrnuje školu a vykázanou družinu" : "je pouze za ZŠ, bez družiny na obou stranách"}.`;
      $("#out-comparison-change").textContent = known && complete
        ? `Změna přímých hodin: ${delta(newLow - i.now, newHigh - i.now)} h týdně${i.now > 0 ? ` (${delta((newLow / i.now - 1) * 100, (newHigh / i.now - 1) * 100)} %)` : ""}. Změna úvazků: ${delta(newLow / PPC - i.now / 36, newHigh / PPC - i.now / 36, 2)}${i.now > 0 ? ` (${delta((newLow / PPC / (i.now / 36) - 1) * 100, (newHigh / PPC / (i.now / 36) - 1) * 100)} %)` : "; procentní změnu z nulového základu nelze určit"}.`
        : "Pro srovnání doplňte chybějící údaje a výchozí hodiny. Pomlčka znamená neznámou hodnotu.";
      const red = r.reduction;
      $("#out-reduction").textContent = r.invalidObec ? "Opravte podíl hmotné nouze v obci; výsledek zatím nelze určit."
        : r.zeroed ? "Celoškolní průměr je pod 15. Zůstává pouze PO4/5 ve škole a družině; krácení podle hmotné nouze už výsledek nemění."
        : `Podíl HN ve škole: ${fmt(r.hnShare * 100, 2)} %. Nominální hranice: 10 %. ${r.concentration ? `Koncentrační hranice: ${fmt(r.concentration.threshold * 100, 2)} % (= 175 % z obecního podílu ${fmt(i.obecPct, 2)} %).` : "Koncentrační hranici bez obecního podílu nepočítáme."} `
          + (red.excess > 0 ? `Používáme ${red.kind === "concentration" ? "koncentrační" : "nominální"} krácení: PO3 a jazyk o ${fmt((1 - red.factor) * 100, 1)} %. Příspěvek za HN: ${fmt(i.hn * 2, 1)} → ${fmt(red.hnHours, 1)} h.` : "Použitá hranice není překročena, příspěvky nekrátíme.")
          + " Modelový předpoklad: přísnější z obou krácení, bez jejich sčítání; PO3 a jazyk nejvýše na polovinu, PO4/5 bez krácení."
          + (red.excess > 1 ? " Překročení hranice je větší než 100 %; u PO3 a jazyka se proto uplatňuje předpokládaný strop krácení na polovinu." : "")
          + (!state.touched.has("hn") ? " Počet dětí v HN ve škole zatím neznáme a používáme výchozí nulu; doplňte jej pro posouzení krácení." : "");
      const rowsEl = $("#out-rows"), table = rowsEl.closest("table");
      rowsEl.innerHTML = "";
      for (const [index, row] of r.rows.entries()) {
        const rowHigh = rangeMode ? rHigh.rows[index].h : row.h;
        if (row.gross === 0 && row.h !== null && !rowHigh) continue;
        const label = rangeMode && index === 4 && s45Hidden ? `Žáci se 4. a 5. stupněm (skrytý počet 0–${S45_HIDDEN_MAX} × 24 h)`
          : rangeMode && index === 5 && state.clubHidden ? `V družině (skrytý počet 0–${S45_HIDDEN_MAX} × 8 h)` : row.label;
        rowsEl.append(el("tr", { class: row.zeroed ? "is-zeroed" : null },
          el("td", { text: label }), el("td", { class: "num", text: row.h === null ? "neznámé" : row.zeroed ? `${fmt(row.base ?? row.gross, 1)} → 0` : row.base > row.h + 1e-9 ? `${fmt(row.base, 1)} → ${fmt(row.h, 1)}` : range(row.h, rowHigh, 1) })));
      }
      if (!rowsEl.children.length) rowsEl.append(el("tr", {}, el("td", { text: "Zatím nic k výpočtu." }), el("td")));
      let tf = table.querySelector("tfoot");
      if (!tf) { tf = el("tfoot"); table.append(tf); }
      tf.replaceChildren(el("tr", {}, el("td", { text: "Celkem" }), el("td", { class: "num", text: complete ? range(r.total, rangeMode ? rHigh.total : r.total, 1) : "neúplné" })));
    }

    const fileStatus=$("#calc-file-status");
    const snapshot=()=>({format:"spolecneveskole-kalkulacka",version:1,model:CALC_MODEL,savedAt:new Date().toISOString(),inputs:Object.fromEntries(ids.map(id=>[id,inp[id].value])),state:{...state,source:{kind:state.source.kind,name:state.source.name,id:state.source.id,group:state.source.group},assumedCounts:[...state.assumedCounts],touched:[...state.touched]}});
    $("#calc-save").addEventListener("click",()=>{
      try {
        if(state.nowUnit==="fte"&&Number.isNaN(fteToHours(fteInput.value)))throw new Error("Neplatný počet úvazků.");
        const text=JSON.stringify(snapshot(),null,2);parseSavedCalculation(text);
        const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
        const link=el("a",{href:url,download:"spolecne-ve-skole-vypocet.json"});
        document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
        fileStatus.textContent="Výpočet je připraven ke stažení. Soubor můžete později načíst tlačítkem Načíst výpočet.";
      } catch(_) {fileStatus.textContent="Výpočet nelze uložit. Opravte neplatné vstupy; neznámá pole můžete nechat prázdná.";}
    });
    $("#calc-load").addEventListener("click",()=>$("#calc-file").click());
    $("#calc-file").addEventListener("change",async e=>{
      const file=e.target.files[0];if(!file)return;
      try {
        if(file.size>50000)throw new Error("Soubor je příliš velký.");
        const saved=parseSavedCalculation(await file.text()),st=saved.state;
        set(saved.inputs);
        Object.assign(state,{dataYear:st.dataYear??2025,clubSource:st.clubSource??"none",c1big:st.c1big,source:{kind:st.source.kind,name:st.source.name,id:st.source.id,group:st.source.group},schoolKey:st.schoolKey,estimate:st.estimate,typeNow:st.typeNow,schoolNow:st.schoolNow,nowMode:st.nowMode,nowUnit:st.nowUnit||"hours",typeAdjusted:st.typeAdjusted,clubHidden:st.clubHidden,nowIncludesClub:st.nowIncludesClub,hasClub:st.hasClub,assumedCounts:new Set(st.assumedCounts),touched:new Set(st.touched)});
        find.value=st.source.kind==="school"?st.source.name:"";
        setSchoolParam(st.schoolKey);closeList();markType(st.source.kind==="type"?st.source.id:null,st.source.group);render();
        fileStatus.textContent=`Načten výpočet s daty z roku ${state.dataYear} včetně ručních údajů. Novým výběrem školy načtete data 2026.`;
      } catch(_) {fileStatus.textContent="Soubor se nepodařilo načíst. Vyberte soubor výpočtu z této kalkulačky se shodnou verzí modelu. Vaše zadání se nezměnilo.";}
      e.target.value="";
    });
    const preparePrint=()=>{
      if(document.body.classList.contains("school-poster-printing"))return;
      $("#calc-print")?.remove();
      const report=el("article",{id:"calc-print"});
      report.append(el("h1",{text:"Společně ve škole — vlastní výpočet podpory"}),el("p",{text:`${state.source?.name||"Vlastní zadání"} · ${new Date().toLocaleString("cs-CZ")} · data ZŠ ${state.dataYear} · model ${CALC_MODEL}`}),el("p",{text:"Orientační výpočet podle RIA k tisku 354. Konečné parametry mohou být změněny. https://spolecneveskole.cz/"}),el("p",{text:$("#model-source").textContent}),el("h2",{text:"Srovnání hodin a úvazků"}),el("p",{text:$("#out-comparison-scope").textContent}),$("#out-comparison").closest("table").cloneNode(true),el("p",{text:$("#out-comparison-change").textContent}),el("p",{text:"Výchozí úvazek: 36 přímých hodin; nový: 32. Nejde o počet zaměstnanců."}));
      if(!$("#club-estimate").hidden)report.append(el("p",{text:$("#club-estimate").textContent}));
      if(state.nowUnit==="fte")report.append(el("p",{text:$("#now-conversion").textContent}));
      const table=el("table"),tbody=el("tbody");
      for(const id of ids){
        const field=inp[id],label=id==="now"?"Výchozí přímé hodiny týdně":$("label[for='"+id+"']")?.textContent||field.getAttribute("aria-label")||id;
        const assumed=state.assumedCounts.has(id)||id==="sd45"&&state.clubHidden;
        const absent=["hn","jaz","sd45"].includes(id)&&!state.touched.has(id);
        tbody.append(el("tr",{},el("th",{scope:"row",text:label}),el("td",{text:assumed?"Skrytý údaj — viz rozmezí výsledku":absent?"Neznámé; ve výpočtu předpoklad 0":field.value===""?"Nezadáno":field.value})));
      }
      table.append(tbody);
      report.append(el("h2",{text:"Použité vstupy"}),table,el("h2",{text:"Rozpis podle návrhu"}),el("p",{text:"Rozpis zahrnuje školu a zadanou družinu. Rozsah srovnání s výchozím stavem je uveden u první tabulky."}),$("#out-rows").closest("table").cloneNode(true),el("p",{text:$("#out-reduction").textContent}),el("p",{text:$("#estimate-note").textContent}),el("p",{text:$("#comparison-note").textContent}));
      report.append(el("p",{text:"Předpoklady krácení: přísnější z hranic 10 % a 175 % obecního podílu HN, bez sčítání krácení; PO3 a jazyk nejvýše na polovinu, PO4/5 beze změny. Bez obecního podílu koncentraci nezohledňujeme. Zdroj modelu: RIA k tisku 354, https://www.psp.cz/sqw/historie.sqw?o=10&t=354"}));
      for(const notice of thresholdNotices(read()))report.append(el("p",{text:notice}));
      report.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));
      document.body.append(report);document.body.classList.add("calc-printing");
    };
    window.addEventListener("beforeprint",preparePrint);
    window.addEventListener("afterprint",()=>document.body.classList.remove("calc-printing"));
    $("#calc-print-button").addEventListener("click",()=>window.print());

    $("#calc-school-kit-button").addEventListener("click",()=>{
      const status=$("#calc-school-kit-status");
      try {
        if(state.nowUnit==="fte"&&Number.isNaN(fteToHours(fteInput.value)))throw Error("Opravte výchozí počet úvazků.");
        const view=window.SkolniBalicek.prepare({inputs:read(),state,calculate:phamax,nowKnown:inp.now.value!==""});
        window.SkolniBalicek.open(view);status.textContent="";
      } catch(error) {status.textContent=error.message;}
    });

    let requestedSchool = null;
    try { requestedSchool = new URLSearchParams(location.search).get("skola"); } catch (_) {}
    const requestedSchoolIndex = requestedSchool
      ? SKOLY.findIndex((s) => norm(schoolKey(s)) === norm(requestedSchool) || norm(schoolLabel(s)) === norm(requestedSchool))
      : -1;
    if (requestedSchoolIndex >= 0) pickSchool(requestedSchoolIndex);
    else pickType(TYPE_INFO[0].id);
  }

  /* ---------- Graf: úbytek podle velikosti školy ---------- */
  function initSize() {
    const select = $("#size-region");
    const national = SIZE_REGIONS.CZ.bands.reduce((sum, b) => ({ now: sum.now + b.now, nov: sum.nov + b.nov }), { now: 0, nov: 0 });
    $("#size-total-now").textContent = fmt(national.now, 0);
    $("#size-total-nov").textContent = fmt(national.nov, 0);
    $("#size-fte-loss").textContent = fmt((1 - national.nov / national.now) * 100, 1);
    $("#size-hours-loss").textContent = fmt((1 - national.nov * 32 / (national.now * 36)) * 100, 1);
    const regionKey = () => Object.hasOwn(SIZE_REGIONS, select.value) ? select.value : "CZ";
    select.replaceChildren(...Object.entries(SIZE_REGIONS).map(([key, region]) => el("option", { value: key, text: region.name })));
    function readRegion() {
      const key = new URLSearchParams(location.search).get("kraj");
      select.value = key && Object.hasOwn(SIZE_REGIONS, key) ? key : "CZ";
    }
    function changeText(b) {
      if (!b.now) return b.nov ? "nové úvazky" : "—";
      const change = Math.round((b.nov / b.now - 1) * 100);
      return `${change > 0 ? "+" : change < 0 ? "−" : ""}${fmt(Math.abs(change), 0)} %`;
    }
    function render() {
      hideTip();
      const region = SIZE_REGIONS[regionKey()], bands = region.bands, u = region.under15_2026;
      $("#under15-region").textContent = region.name;
      const mapLink = $("#under15-map");
      const mapUrl = new URL(mapLink.href);
      mapUrl.searchParams.set("region", regionKey());
      mapLink.href = mapUrl.href;
      const total = bands.reduce((sum, b) => ({ n: sum.n + b.n, now: sum.now + b.now, nov: sum.nov + b.nov }), { n: 0, now: 0, nov: 0 });
      $("#size-region-summary").textContent = `Škola a družina 2025: ${fmt(total.now, 0)} → ${fmt(total.nov, 0)} úvazků (${changeText(total)}) · ${fmt(total.n, 0)} ředitelství`;

      const stats = $("#stats-under15");
      const tiles = [
        [fmt(u.schools, 0), "škol má průměr pod 15 žáků na třídu"],
        [fmt(u.s3, 0), "dětí se 3. stupněm do nich chodí. Model za ně nepřičítá žádné hodiny."],
        [`${fmt(u.apNow, 0)} → ${fmt(u.apNov, 0)}`, "úvazků ve školách v září 2026 a podle návrhu"],
        [fmt(u.zeroWithApNow, 0), "škol mělo asistenta a v modelu by na školní část nedostalo žádné hodiny"],
      ];
      stats.replaceChildren();
      for (const [n, t] of tiles) stats.append(el("p", { class: "stat" }, el("strong", { text: n }), el("span", { text: t })));

      const plot = $("#plot-size");
      const narrow = plot.clientWidth < 640;
      const W = narrow ? 420 : 900, rowH = 46, top = 8, left = narrow ? 92 : 112, right = narrow ? 130 : 170, H = top + bands.length * rowH + 4;
      const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Modelová změna úvazků podle velikosti školy: ${region.name}` });
      const bw = W - left - right;
      const maxRatio = Math.max(1, ...bands.map((b) => b.now ? b.nov / b.now : 1));
      const baselineWidth = bw / maxRatio;
      const hasGains = bands.some((b) => b.nov > b.now);
      bands.forEach((b, k) => {
        const y = top + k * rowH, keep = b.now ? Math.min(1, b.nov / b.now) : b.nov ? 1 : 0, loss = b.now ? 1 - keep : 0;
        const g = svg("g", { class: "size__row", tabindex: 0 });
        g.append(svg("text", { x: left - 12, y: y + 17, "text-anchor": "end", class: "size__label" }, b.label));
        g.append(svg("text", { x: left - 12, y: y + 33, "text-anchor": "end", class: "size__n" }, `${fmt(b.n, 0)} škol`));
        g.append(svg("rect", { x: left + baselineWidth * keep + 2, y: y + 8, width: Math.max(0, baselineWidth * loss - 2), height: 22, rx: 4, class: "size__lost" }));
        g.append(svg("rect", { x: left, y: y + 8, width: baselineWidth * keep, height: 22, rx: 4, class: "size__keep" }));
        if (b.now && b.nov > b.now) g.append(svg("rect", { x: left + baselineWidth, y: y + 8, width: baselineWidth * (b.nov / b.now - 1), height: 22, rx: 4, class: "size__added" }));
        g.append(svg("text", { x: left + bw + 12, y: y + 17, class: "size__pct" + (b.nov > b.now ? " size__pct--gain" : "") }, changeText(b)));
        g.append(svg("text", { x: left + bw + 12, y: y + 33, class: "size__n" }, `${fmt(b.now, 0)} → ${fmt(b.nov, 0)} úvazků`));
        g.append(svg("rect", { x: 0, y, width: W, height: rowH, fill: "transparent" }));
        const tipText = `${region.name}, ${b.label}: ${fmt(b.n, 0)} ředitelství, z toho ${fmt(b.under15, 0)} s průměrem pod 15. Úvazky AP včetně družiny: ${fmt(b.now, 0)} požadováno v roce 2025, ${fmt(b.nov, 0)} model RIA.`;
        g.addEventListener("mousemove", (e) => showTip(tipText, e.clientX, e.clientY));
        g.addEventListener("mouseleave", hideTip);
        g.addEventListener("focus", () => { const r = g.getBoundingClientRect(); showTip(tipText, r.left + r.width / 2, r.top); });
        g.addEventListener("blur", hideTip);
        s.append(g);
      });
      plot.replaceChildren(s);
      plot.append(el("p", { class: "size__legend" },
        el("span", {}, el("i", { class: "size__key size__key--keep" }), "zůstane"),
        el("span", {}, el("i", { class: "size__key size__key--lost" }), "ubude"),
        hasGains ? el("span", {}, el("i", { class: "size__key size__key--added" }), "přibude") : null));

      const t = el("table", {}, el("thead", {}, el("tr", {}, ...["Velikost školy", "Škol", "Z toho pod 15", "Požadováno 2025", "Model RIA", "Změna"].map((h) => el("th", { scope: "col", text: h })))));
      const tb = el("tbody");
      for (const b of bands) tb.append(el("tr", {}, el("td", { text: b.label }), ...[b.n, b.under15, b.now, b.nov].map((v) => el("td", { class: "num", text: fmt(v, 0) })), el("td", { class: "num", text: changeText(b) })));
      t.append(tb);
      $("#table-size").replaceChildren(t);
    }
    readRegion(); render();
    select.addEventListener("change", () => {
      const url = new URL(location.href);
      if (regionKey() === "CZ") url.searchParams.delete("kraj");
      else url.searchParams.set("kraj", regionKey());
      history.replaceState(null, "", url);
      render();
    });
    window.addEventListener("popstate", () => { readRegion(); render(); });
    let narrow = $("#plot-size").clientWidth < 640;
    window.addEventListener("resize", () => {
      const next = $("#plot-size").clientWidth < 640;
      if (next !== narrow) { narrow = next; render(); }
    });
  }

  /* ---------- Tooltip ---------- */
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y + 14;
    if (left + r.width > innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > innerHeight - 8) top = y - r.height - 14;
    tip.style.left = left + "px"; tip.style.top = top + "px";
  }
  const hideTip = () => { tip.hidden = true; };

  /* ---------- Graf: země ---------- */
  function initCountries() {
    const css = getComputedStyle(document.documentElement);
    const cSeg = css.getPropertyValue("--s2").trim(), cInc = css.getPropertyValue("--s1").trim();
    const data = PISA_COUNTRIES.map((d) => ({ ...d, change: d.m2025 - d.m2012, seg_: d.seg >= SEG_THRESHOLD })).sort((a, b) => a.change - b.change);
    const avg = (arr) => arr.reduce((s, d) => s + d.change, 0) / arr.length;
    const segAvg = avg(data.filter((d) => d.seg_)), incAvg = avg(data.filter((d) => !d.seg_));

    $("#legend-countries").append(
      el("span", {}, el("i", { style: `background:${cSeg}` }), `Víc oddělují (2,5 % a víc mimo běžné školy), průměr ${fmtSigned(segAvg)} bodu`),
      el("span", {}, el("i", { style: `background:${cInc}` }), `Inkluzivnější (pod 2,5 %), průměr ${fmtSigned(incAvg)} bodu`));

    const W = 760, rowH = 30, top = 28, L = 190, R = 60, H = top + data.length * rowH + 8;
    const maxLoss = 55;
    const x = (loss) => L + (loss / maxLoss) * (W - L - R);
    const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Sloupcový graf poklesu výsledků v matematice PISA 2012–2025 podle zemí" });
    const grid = svg("g", { class: "grid" }), axis = svg("g", { class: "axis" });
    for (let t = 0; t <= 50; t += 10) {
      grid.append(svg("line", { x1: x(t), x2: x(t), y1: top - 6, y2: H - 4 }));
      axis.append(svg("text", { x: x(t), y: top - 12, "text-anchor": "middle" }, t === 0 ? "0" : "−" + t));
    }
    root.append(grid, axis);
    data.forEach((d, i) => {
      const y = top + i * rowH + 6, h = rowH - 12, x0 = x(0), x1 = x(-d.change), r = 4;
      const isCz = d.name === "Česko";
      root.append(svg("text", { class: "dlabel" + (isCz ? " dlabel--strong" : ""), x: L - 10, y: y + h / 2 + 4, "text-anchor": "end" }, `${d.name} (${fmt(d.seg, 1)} %)`));
      root.append(svg("path", { d: `M${x0},${y} H${x1 - r} Q${x1},${y} ${x1},${y + r} V${y + h - r} Q${x1},${y + h} ${x1 - r},${y + h} H${x0} Z`, fill: d.seg_ ? cSeg : cInc }));
      root.append(svg("text", { class: "dlabel" + (isCz ? " dlabel--strong" : ""), x: x1 + 6, y: y + h / 2 + 4 }, fmtSigned(d.change)));
      const hit = svg("rect", { class: "hit", x: 0, y: y - 6, width: W, height: rowH });
      const html = `<strong>${d.name}</strong><br>PISA matematika 2012: ${d.m2012}, 2025: ${d.m2025} (${fmtSigned(d.change)})<br>Mimo běžné školy: ${fmt(d.seg, 2)} %${d.note ? "<br>" + d.note : ""}`;
      hit.addEventListener("mousemove", (e) => showTip(html, e.clientX, e.clientY));
      hit.addEventListener("mouseleave", hideTip);
      root.append(hit);
    });
    root.append(svg("line", { class: "zero-line", x1: x(0), x2: x(0), y1: top - 6, y2: H - 4 }));
    $("#plot-countries").append(root);

    const t = el("table", {}, el("thead", {}, el("tr", {}, ["Země", "Mimo běžné školy", "PISA M 2012", "PISA M 2025", "Změna"].map((h) => el("th", { scope: "col", text: h })))),
      el("tbody", {}, data.map((d) => el("tr", {}, el("td", { text: d.name }), el("td", { text: fmt(d.seg, 2) + " %" }), el("td", { text: d.m2012 }), el("td", { text: d.m2025 }), el("td", { text: fmtSigned(d.change) })))));
    $("#table-countries").append(t);
  }

  /* ---------- Graf: ČR v čase ---------- */
  function initCz() {
    const css = getComputedStyle(document.documentElement);
    const colors = [css.getPropertyValue("--s1").trim(), css.getPropertyValue("--s2").trim(), css.getPropertyValue("--s3").trim()];
    const { years, series, reformYear } = PISA_CZ;
    $("#legend-cz").append(...series.map((s, i) => el("span", {}, el("i", { class: "line", style: `background:${colors[i]}` }), s.name)));

    const W = 760, H = 340, L = 44, R = 110, T = 16, B = 34;
    const x = (yr) => L + ((yr - 2000) / 25) * (W - L - R);
    const yMin = 460, yMax = 525;
    const y = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B);
    const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Spojnicový graf výsledků ČR v PISA 2000–2025" });
    const grid = svg("g", { class: "grid" }), axis = svg("g", { class: "axis" });
    for (let v = 460; v <= 520; v += 20) {
      grid.append(svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v) }));
      axis.append(svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, v));
    }
    years.forEach((yr) => axis.append(svg("text", { x: x(yr), y: H - 10, "text-anchor": "middle" }, yr)));
    root.append(grid, axis);
    root.append(svg("line", { class: "reform-line", x1: x(reformYear), x2: x(reformYear), y1: T, y2: H - B }));
    root.append(svg("text", { class: "reform-label", x: x(reformYear) + 6, y: T + 12 }, "reforma 2016"));

    const ends = [];
    series.forEach((s, si) => {
      const pts = years.map((yr, i) => [yr, s.values[i]]).filter((p) => p[1] !== null);
      root.append(svg("path", { d: pts.map((p, i) => (i ? "L" : "M") + x(p[0]) + "," + y(p[1])).join(" "), fill: "none", stroke: colors[si], "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
      pts.forEach((p) => root.append(svg("circle", { cx: x(p[0]), cy: y(p[1]), r: 4, fill: colors[si], stroke: "#fff", "stroke-width": 2 })));
      const last = pts[pts.length - 1];
      ends.push({ name: s.name, y: y(last[1]), v: last[1] });
    });
    // přímé popisky na konci, bez překryvu
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
    ends.forEach((e) => root.append(svg("text", { class: "dlabel", x: x(2025) + 10, y: e.y + 4 }, `${e.name} ${e.v}`)));

    // crosshair
    const cross = svg("line", { x1: 0, x2: 0, y1: T, y2: H - B, stroke: "#9aa1b5", "stroke-width": 1, visibility: "hidden" });
    root.append(cross);
    const hit = svg("rect", { class: "hit", x: L, y: T, width: W - L - R, height: H - T - B });
    hit.addEventListener("mousemove", (e) => {
      const pt = root.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(root.getScreenCTM().inverse());
      let best = years[0];
      for (const yr of years) if (Math.abs(x(yr) - p.x) < Math.abs(x(best) - p.x)) best = yr;
      const idx = years.indexOf(best);
      cross.setAttribute("x1", x(best)); cross.setAttribute("x2", x(best)); cross.setAttribute("visibility", "visible");
      showTip(`<strong>PISA ${best}</strong><br>` + series.map((s) => `${s.name}: ${s.values[idx] ?? "nesrovnatelné"}`).join("<br>"), e.clientX, e.clientY);
    });
    hit.addEventListener("mouseleave", () => { cross.setAttribute("visibility", "hidden"); hideTip(); });
    root.append(hit);
    $("#plot-cz").append(root);

    const t = el("table", {}, el("thead", {}, el("tr", {}, el("th", { scope: "col", text: "Rok" }), series.map((s) => el("th", { scope: "col", text: s.name })))),
      el("tbody", {}, years.map((yr, i) => el("tr", {}, el("td", { text: yr }), series.map((s) => el("td", { text: s.values[i] ?? "–" }))))));
    $("#table-cz").append(t);
  }

  /* ---------- Citace a časová osa ---------- */
  function initQuotes() {
    $("#quotes").append(...QUOTES.map((q) => el("figure", { class: "quote" },
      el("p", { text: q.text }),
      el("footer", {}, el("strong", { text: q.who }), `${q.paraphrase ? "Shrnutí stanoviska, " : ""}${q.what}`,
        q.src && SRC[q.src] ? [", ", el("a", { href: SRC[q.src].url, rel: "noopener", target: "_blank", text: "zdroj" })] : null))));
  }
  function initTimeline() {
    $("#timeline").append(...TIMELINE.map((t) => el("li", { class: t.now ? "is-now" : null }, el("time", { text: t.date }), el("p", { text: t.text }))));
  }

  // Staré odkazy z úvodní stránky pošleme na nový přehled, který je přesměruje na správné téma.
  if (/^#(karta-|argumenty$)/.test(location.hash)) { location.replace("fakta.html" + location.hash); return; }

  // Každá stránka spustí jen to, co na ní je.
  const run = (sel, fn) => { if ($(sel)) fn(); };
  run("#calc", initCalc);
  run("#plot-size", initSize);
  run("#plot-countries", initCountries);
  run("#plot-cz", initCz);
  run("#quotes", initQuotes);
  run("#timeline", initTimeline);
})();
