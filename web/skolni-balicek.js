/* Veřejné materiály z aktuálního zadání. Výpočet dodává stejná phamax jako kalkulačka.
   Soukromé malé počty se nepřenášejí ani do výsledného součtu, ani do obrázku. */
(() => {
  'use strict';
  const SITE='https://spolecneveskole.cz';
  const CALL='https://portal.gov.cz/e-petice/2318-asistenti-pedagoga-tam-kde-je-deti-potrebuji';
  const MODEL='RIA-354-20261221';
  const n=x=>Number(x).toLocaleString('cs-CZ',{maximumFractionDigits:2});
  const range=(a,b)=>a===null?'Doplnit údaje':Math.abs(a-b)<1e-8?n(a):n(a)+'–'+n(b);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function prepare({inputs:i,state,calculate,nowKnown=true}) {
    if(!state.schoolKey)throw Error('Nejdřív vyberte konkrétní školu. Potom můžete vytvořit její materiály.');
    if(state.nowMode==='reference'||state.source.kind==='type')throw Error('Pro materiály školy doplňte její výchozí hodiny. Typická škola slouží pouze jako srovnávací příklad.');
    for(const id of ['c1','p1','c25','p25','c69','p69','c1big','s3','s45','hn','jaz'])if(i[id]!==null&&(!Number.isFinite(i[id])||i[id]<0||!Number.isInteger(i[id])))throw Error('Počty tříd a dětí musí být nezáporná celá čísla.');
    if(nowKnown&&(!Number.isFinite(i.now)||i.now<0))throw Error('Opravte výchozí hodiny přímé práce.');
    if(state.dataYear!==2026||state.nowIncludesClub)throw Error('Pro veřejný přehled vyberte školu s daty ZŠ 2026. Družinu do tohoto srovnání nezahrnujeme.');
    const r=calculate({...i,sd45:0});
    if(r.invalidObec)throw Error('Opravte podíl hmotné nouze v obci nebo ho nechte prázdný.');
    const touched=new Set(state.touched),assumed=new Set(state.assumedCounts);
    const unknown=[];
    if(['data','reference','type'].includes(state.nowMode))unknown.push('Skutečný rozvrh a změny týmu po výkazu.');
    if(!nowKnown)unknown.push('Výchozí hodiny přímé práce za ZŠ.');
    if(state.source.kind==='school')unknown.push('Změny tříd a počtu žáků po září 2026.');
    if(!r.zeroed&&!touched.has('hn'))unknown.push('Počet dětí splňujících podmínky podpory z důvodu hmotné nouze.');
    if(!r.zeroed&&!touched.has('jaz'))unknown.push('Počet dětí s nárokem na jazykovou podporu a nedostatečnou češtinou.');
    if(!r.zeroed&&i.obecPct===null)unknown.push('Podíl dětí z rodin v hmotné nouzi v obci.');
    const vary=[];
    // Pro veřejný export chráníme malé PO4/5 včetně vědomě zadané nuly.
    if(i.s45===null||assumed.has('s45')||i.s45<3)vary.push('s45');
    // Ručně doplněné malé citlivé sociální a jazykové skupiny také nezpřístupníme výsledkem.
    for(const id of ['hn','jaz'])if(!r.zeroed&&touched.has(id)&&i[id]<3)vary.push(id);
    if(i.s3===null&&!r.zeroed)unknown.push('Počet dětí se 3. stupněm podpory.');
    if(i.c1&&i.c1big===null&&!r.zeroed)unknown.push('Počet prvních tříd s alespoň 15 prvňáky.');
    const values=[];
    for(let combination=0;combination<3**vary.length;combination++) {
      const input={...i,sd45:0};vary.forEach((id,j)=>input[id]=Math.floor(combination/(3**j))%3);
      const result=calculate(input);if(result.total===null){values.length=0;break;}values.push(result.total);
    }
    const low=values.length?Math.min(...values):null,high=values.length?Math.max(...values):null;
    const key=state.schoolKey,parts=key.split('|');
    const schoolUrl=SITE+'/?'+new URLSearchParams({skola:key})+'#kalkulacka';
    // Výstup nemá vstupní citlivé počty, obecní podíl ani skrytý přesný součet.
    return {school:parts[0],town:parts[1]||'',address:parts[2]||'',schoolKey:key,schoolUrl,
      pupils:i.p1+i.p25+i.p69,classes:i.c1+i.c25+i.c69,now:nowKnown?i.now:null,
      nowLabel:state.nowMode==='user'?'Podpora podle zadání':'Podpora v roce 2026',
      inputLabel:state.source.kind==='own'||state.nowMode==='user'||[...touched].some(id=>id!=='sd45')?'Výkazová data s úpravami v kalkulačce':'Výkazová data k 30. 9. 2026',
      low,high,unknown,protected:!!vary.length,
      result:range(low,high),created:new Date().toISOString(),model:MODEL,dataYear:2026,
      scope:'ZŠ bez družiny',callUrl:CALL,
      assumption:r.zeroed?'Pod průměrem 15 se v modelu pro ZŠ počítá pouze 4./5. stupeň podpory.':(!touched.has('hn')||!touched.has('jaz'))?'Nezadanou hmotnou nouzi a jazyk nezapočítáváme. Doplnění může výsledek změnit oběma směry.':'Model používá doplněné údaje. Konečné parametry mohou být změněny.'};
  }
  function posterHTML(v) {
    const gaps=v.unknown.length?v.unknown.map(t=>'<li>'+esc(t)+'</li>').join(''):'<li>Údaje byly doplněny v kalkulačce; jejich správnost ověřuje vedení školy.</li>';
    return `<article class="school-poster"><p class="school-poster__brand">Společně ve škole</p><h1>Potřebná pomoc dětem.<br>Dobré podmínky pro celou třídu.</h1><h2><a href="${esc(v.schoolUrl)}" style="color:inherit;text-decoration:none">${esc(v.school)}</a></h2><p class="school-poster__meta">${esc(v.town)} · ${n(v.pupils)} žáků · ${n(v.classes)} běžných tříd<br>${esc(v.inputLabel)}</p><div class="school-poster__numbers"><div><h3>${esc(v.nowLabel)}</h3><strong>${v.now===null?'—':n(v.now)}</strong><span>hodin přímé práce týdně</span></div><div><h3>Podle návrhu – neúplný odhad</h3><strong>${esc(v.result)}</strong><span>hodin přímé práce týdně</span></div></div><p class="school-poster__scope">${esc(v.scope)}. Výkaz 2026 už zahrnuje první třídy. ${v.nowLabel==='Podpora podle zadání'?'Výchozí hodiny zadalo vedení školy.':'Výchozí úvazky přepočítáváme × 36 hodin; skutečný rozvrh se může lišit.'}</p>${v.protected?'<p class="school-poster__privacy">Rozmezí chrání malé počty dětí. Přesné údaje zadané v kalkulačce se do veřejného výsledku nepřenášejí.</p>':''}<section class="school-poster__gaps"><h3>Jaká data nemáme k dispozici</h3><ul>${gaps}</ul><p>${esc(v.assumption)}</p></section><div class="school-poster__call"><div><h2>Podpořte výzvu za potřebnou pomoc dětem a dobré podmínky ve školách.</h2><p>Jsme rodičovská iniciativa. Hájíme děti, rodiče, pedagogy a asistenty. Podobu systému necháváme odborné diskusi.</p><a href="${CALL}">Podepsat na státní ePetici č. 2318</a></div><img src="images/qr-vyzva.svg?v=20270101epetice" width="140" height="140" alt="QR kód: státní ePetice č. 2318 na Portálu veřejné správy"></div><footer>Vlastní výpočet z MŠMT 2026 a modelu v RIA k tisku 354. Nejde o potvrzený příděl ani počet lidí. Model ${MODEL}.<br>Vytvořeno ${esc(new Date(v.created).toLocaleDateString('cs-CZ'))}. Zdroje a metodika: spolecneveskole.cz/data-a-metodika.html<br>Obrázek zachycuje toto zadání; veřejný školní odkaz otevírá výkazová data školy.</footer></article>`;
  }
  function facebookText(v) {
    return `Jak by se změna financování asistentů mohla dotknout naší školy?\n\nRodičovská iniciativa Společně ve škole připravila orientační kalkulačku podle dat MŠMT 2026 a modelu v hodnocení dopadů vládního návrhu. Pro ${v.school} vychází ${v.now===null?'neznámý výchozí stav':n(v.now)+' hodin přímé práce týdně'} oproti ${v.result} hodinám podle modelu. Srovnání je pouze za ZŠ bez družiny, výkaz už zahrnuje první třídy.\n\n${v.protected?'Rozmezí chrání malé počty dětí. ':''}${v.assumption} Nejde o potvrzený budoucí příděl ani počet zaměstnanců.\n\nJaká data nemáme k dispozici:\n${v.unknown.length?v.unknown.map(t=>'• '+t).join('\n'):'Údaje doplněné v kalkulačce ověřuje vedení školy.'}\n\nVýpočet pro školu si můžete prohlédnout zde:\n${v.schoolUrl}\nObrázek zachycuje zadání při vytvoření; odkaz otevírá veřejná výkazová data školy.\n\nPokud vám záleží na potřebné pomoci dětem a dobrých podmínkách pro výuku celé třídy, můžete podpořit výzvu rodičů:\n${CALL}\n\nZdroje a metodika: ${SITE}/data-a-metodika.html\nModel ${MODEL}, vytvořeno ${new Date(v.created).toLocaleDateString('cs-CZ')}.\n\nSdílení těchto informací samo o sobě neznamená institucionální připojení školy k výzvě.`;
  }
  function wrap(ctx,text,x,y,width,line,max=99) {
    const words=String(text).split(/\s+/);let row='',lines=0;
    for(const word of words){const test=row?row+' '+word:word;if(ctx.measureText(test).width>width&&row){ctx.fillText(row,x,y);y+=line;lines++;row=word;if(lines>=max-1)break;}else row=test;}
    ctx.fillText(row,x,y);return y+line;
  }
  async function facebookCanvas(v) {
    const c=document.createElement('canvas');c.width=1200;c.height=1200;const g=c.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,1200,1200);g.fillStyle='#b8102b';g.fillRect(48,38,5,1120);
    g.fillStyle='#1f2d7a';g.font='bold 27px Arial';g.fillText('Společně ve škole',92,77);
    g.font='bold 43px Georgia';wrap(g,v.school,92,146,1010,51,2);
    g.fillStyle='#535a72';g.font='24px Arial';g.fillText(`${v.pupils} žáků · ${v.classes} běžných tříd · data ZŠ 2026`,92,260);
    g.fillStyle='#1f2d7a';g.font='bold 26px Arial';wrap(g,v.nowLabel,92,323,450,32,2);wrap(g,'Podle návrhu – neúplný odhad',650,323,450,32,2);
    g.font='bold 58px Georgia';g.fillText(v.now===null?'—':n(v.now),92,442);g.font='bold 51px Georgia';g.fillText(v.result,650,442);
    g.font='23px Arial';g.fillText('hodin přímé práce týdně',92,484);g.fillText('hodin přímé práce týdně',650,484);
    g.fillStyle='#535a72';g.font='23px Arial';wrap(g,v.protected?'Rozmezí chrání malé počty dětí. Přesné citlivé počty nezveřejňujeme.':'Vlastní výpočet podle aktuálního zadání v kalkulačce.',92,552,1015,30,2);
    g.fillStyle='#161a2c';g.font='bold 28px Arial';g.fillText('Jaká data nemáme k dispozici',92,651);
    g.font='23px Arial';wrap(g,v.unknown.length?v.unknown.join(' '):'Údaje doplněné v kalkulačce ověřuje vedení školy.',92,702,1015,30,6);
    g.font='20px Arial';g.fillStyle='#535a72';wrap(g,'ZŠ bez družiny. První třídy jsou ve výkazu zahrnuté. Jde o neúplný model, ne potvrzený příděl nebo počet lidí.',92,872,1010,27,2);
    g.fillStyle='#1f2d7a';g.font='bold 34px Georgia';wrap(g,'Podpořte potřebnou pomoc dětem a dobré podmínky ve školách.',92,976,795,42,2);
    g.font='25px Arial';g.fillText('Státní ePetice č. 2318',92,1084);
    const qr=await new Promise((ok,no)=>{const image=new Image();image.onload=()=>ok(image);image.onerror=no;image.src='images/qr-vyzva.svg?v=20270101epetice';});g.drawImage(qr,975,947,160,160);
    g.font='18px Arial';g.fillStyle='#535a72';g.fillText(`MŠMT 2026 · model RIA-354 · vytvořeno ${new Date(v.created).toLocaleDateString('cs-CZ')}`,92,1155);
    return c;
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  let latest=null;
  function printPoster(){if(!latest)return;document.getElementById('school-poster-print')?.remove();const d=document.createElement('div');d.id='school-poster-print';d.innerHTML=posterHTML(latest);document.body.append(d);document.body.classList.add('school-poster-printing');}
  function open(v){
    latest=v;document.getElementById('school-kit-dialog')?.remove();
    const dialog=document.createElement('dialog');dialog.id='school-kit-dialog';dialog.className='school-kit-dialog';
    dialog.innerHTML=`<div class="school-kit-toolbar"><button type="button" data-action="close" aria-label="Zavřít materiály">Zavřít</button><button type="button" class="btn" data-action="print">Vytisknout plakát / uložit PDF</button><button type="button" class="help-btn" data-action="png">Stáhnout obrázek pro Facebook</button><button type="button" class="help-btn" data-action="text">Stáhnout text příspěvku</button></div><p class="school-kit-note">Veřejná verze chrání malé počty dětí rozmezím, i když jste zadali přesnou hodnotu. Ostatní úpravy se promítnou do materiálů. Nic se neodesílá ani nezveřejňuje.</p><p><a href="skoly-podpora.html?${esc(new URLSearchParams({skola:v.schoolKey}))}">Jak připojit školu k výzvě</a></p><p id="school-kit-status" role="status"></p><div class="school-kit-preview">${posterHTML(v)}</div><details><summary>Text příspěvku pro Facebook</summary><textarea readonly aria-label="Připravený text pro Facebook">${esc(facebookText(v))}</textarea><p>Škola může text upravit. Sdílení neznamená veřejné připojení školy k výzvě.</p></details>`;
    dialog.addEventListener('click',async e=>{const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
      if(action==='close'){dialog.close();return;}
      if(action==='print'){printPoster();window.print();return;}
      const slug=v.town.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
      if(action==='text')download(new Blob([facebookText(v)],{type:'text/plain;charset=utf-8'}),slug+'-facebook.txt');
      if(action==='png')try{const canvas=await facebookCanvas(v);canvas.toBlob(blob=>download(blob,slug+'-facebook.png'),'image/png');}catch(_){dialog.querySelector('#school-kit-status').textContent='Obrázek se nepodařilo připravit. Zkuste to znovu po načtení stránky.';}
    });document.body.append(dialog);dialog.showModal();return dialog;
  }
  window.addEventListener('afterprint',()=>{document.body.classList.remove('school-poster-printing');document.getElementById('school-poster-print')?.remove();});
  window.SkolniBalicek={prepare,posterHTML,facebookText,facebookCanvas,open,preparePrint:printPoster};
})();
