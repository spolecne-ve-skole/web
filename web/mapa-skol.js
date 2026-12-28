/* Vlastní mapa bez knihoven. Data vytváří skripty/mapa-skol.py. */
(async () => {
  'use strict';
  const assistantDataUrl = new URL('mapa-asistenti-data.json?v=20261228zs', document.currentScript.src);
  const assistantDrafts = new Map();
  let assistantData, originalLegend;
  const assistantMode=()=>document.getElementById('scenario').value==='assistants';
  const modelDataUrl = new URL('mapa-skol-data.json?v=20261228zs', document.currentScript.src);
  const $ = id => document.getElementById(id);
  const fmt = n => new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:0}).format(n);
  const decimal = n => n == null ? '—' : new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:1}).format(n);
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fold = s => s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const ns='http://www.w3.org/2000/svg';
  const map=$('school-map'), controls=['scenario','scope','region','radius'];
  let data, selected=null, current, view=[0,0,1000,650], pointer=null, moved=false;
  let origins=[], flows=[], unplaced={}, stats={}, points=[], positions=[];
  let network={connections:[],nodes:[],receivers:[],peers:[],groups:[]};
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let tileTimer, tileZoom=null;
  const tileNodes=new Map();
  const basemapEnabled=()=>$('basemap').checked;
  const tileTemplate=map.dataset.tileUrl;
  const svgStyle=`.region{fill:none;stroke:#9ba9c4;stroke-width:.7;vector-effect:non-scaling-stroke}.school{fill:#30488f;stroke:#fff;stroke-width:.4;vector-effect:non-scaling-stroke;cursor:pointer}.school.closed{fill:#b8102b;stroke:#fff;stroke-width:.6}.school.special{fill:#9ca3b2}.school.receiver{fill:#187044}.school.related{stroke:#17245f;stroke-width:1.1}.school.selected{stroke:#151b34;stroke-width:2}.school.peer{fill:#9a5700}.flow{stroke:#b8102b;fill:none;stroke-width:1.6;vector-effect:non-scaling-stroke;opacity:.7}.flow.overview{stroke-width:.7;opacity:.16}.flow.primary{stroke-width:2.5;opacity:1}.flow.peer{stroke:#9a5700;stroke-width:2.2;opacity:.9}.flow-halo{fill:none;stroke:#fff;stroke-width:5;vector-effect:non-scaling-stroke;opacity:.9}.flow-traveller{pointer-events:none}.route-count{font-family:system-ui;fill:#b8102b;paint-order:stroke;stroke:#fff;pointer-events:none}.route-count.peer{fill:#9a5700}@media(prefers-reduced-motion:reduce){.flow-traveller{display:none}}.city{font-family:system-ui;fill:#535a72;paint-order:stroke;stroke:#fff;pointer-events:none}.city-dot{fill:#707b96}`;
  const mercator = lat => Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI;
  const north=mercator(51.12);
  const project = ([lat,lon]) => [(lon-12)*106+48,(north-mercator(lat))*106+50];
  const tileOrigin=project([85.0511287798066,-180]);
  function screenScale() {return Math.max(view[2]/(map.clientWidth||1000),view[3]/(map.clientHeight||650));}
  function visibleBounds() {const rect=map.getBoundingClientRect(),transform=map.getScreenCTM();if(!transform||!Number.isFinite(transform.a)||Math.abs(transform.a*transform.d-transform.b*transform.c)<1e-12)return view.slice();const matrix=transform.inverse();const a=new DOMPoint(rect.left,rect.top).matrixTransform(matrix),b=new DOMPoint(rect.right,rect.bottom).matrixTransform(matrix);return [a.x,a.y,b.x-a.x,b.y-a.y];}
  function updateBasemap() {
    clearTimeout(tileTimer);
    $('basemap-credit').hidden=!basemapEnabled();
    $('map-cities').setAttribute('visibility',basemapEnabled()?'hidden':'visible');
    if(!basemapEnabled()){tileNodes.clear();$('map-tiles').replaceChildren();$('basemap-status').hidden=true;return;}
    tileTimer=setTimeout(renderTiles,140);
  }
  function renderTiles() {
    if(!basemapEnabled()||!map.clientWidth||!map.clientHeight)return;
    const scale=screenScale(),z=Math.max(5,Math.min(18,Math.round(Math.log2(360*106/(256*scale))))),n=2**z,span=360*106/n;
    const [x,y,w,h]=visibleBounds(),wanted=new Set();
    const x0=Math.max(0,Math.floor((x-tileOrigin[0])/span)),x1=Math.min(n-1,Math.floor((x+w-tileOrigin[0])/span));
    const y0=Math.max(0,Math.floor((y-tileOrigin[1])/span)),y1=Math.min(n-1,Math.floor((y+h-tileOrigin[1])/span));
    tileZoom=z;
    for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++){
      const key=z+'/'+tx+'/'+ty;wanted.add(key);if(tileNodes.has(key))continue;
      const image=document.createElementNS(ns,'image');image.setAttribute('x',tileOrigin[0]+tx*span);image.setAttribute('y',tileOrigin[1]+ty*span);image.setAttribute('width',span*1.0001);image.setAttribute('height',span*1.0001);image.setAttribute('preserveAspectRatio','none');image.setAttribute('crossorigin','anonymous');
      image.addEventListener('load',()=>{image.dataset.loaded='true';if(tileNodes.get(key)===image&&[...tileNodes.values()].every(t=>t.dataset.loaded==='true'))$('basemap-status').hidden=true;});
      image.addEventListener('error',()=>{if(tileNodes.get(key)!==image)return;image.dataset.failed='true';$('basemap-status').hidden=false;$('basemap-status').textContent='Podklad se nenačetl. Vypněte „Silnice a obce“ pro přehled škol.';});
      image.setAttribute('href',tileTemplate.replace('{z}',z).replace('{x}',tx).replace('{y}',ty));tileNodes.set(key,image);$('map-tiles').appendChild(image);
    }
    for(const [key,node] of tileNodes)if(!wanted.has(key)){node.remove();tileNodes.delete(key);}
  }
  function pathGeometry(g) {
    const rings=g.type==='Polygon'?g.coordinates:g.coordinates.flat();
    return rings.map(r=>r.map(([x,y],i)=>{const [a,b]=project([y,x]);return `${i?'L':'M'}${a.toFixed(2)},${b.toFixed(2)}`;}).join('')+'Z').join('');
  }
  function pointSizes() {const scale=screenScale(),growth=Math.min(4,Math.max(1,(770/view[2])**.28));points.forEach((p,i)=>{if(p)p.setAttribute('r',(selected===i?4.8:isClosing(data.sites[i])?3.2:2.2)*growth*scale);});}
  function localLabels() {
    if(!data)return;const scale=screenScale(),[x,y,w,h]=visibleBounds(),towns=new Map();
    data.sites.forEach((s,i)=>{const p=positions[i];if(!p||p[0]<x||p[0]>x+w||p[1]<y||p[1]>y+h)return;const prev=towns.get(s.municipality);if(!prev||prev.s.pupils<s.pupils)towns.set(s.municipality,{s,p});});
    const boxes=[],labels=[];for(const {s,p} of [...towns.values()].sort((a,b)=>b.s.pupils-a.s.pupils)){const bx=(p[0]-x)/scale+9,by=(p[1]-y)/scale-11,bw=s.town.length*7+6,bh=17;if(boxes.some(b=>bx<b.x+b.w&&bx+bw>b.x&&by<b.y+b.h&&by+bh>b.y))continue;boxes.push({x:bx,y:by,w:bw,h:bh});labels.push(`<text class="city" x="${p[0]+9*scale}" y="${p[1]-11*scale}" font-size="${12*scale}" stroke-width="${3*scale}">${esc(s.town)}</text>`);}
    $('map-cities').innerHTML=labels.join('');
  }
  function highlightLabels() {
    const layer=$('map-highlight-labels');if(!layer)return;
    if(selected==null){layer.replaceChildren();return;}
    const scale=screenScale(),ids=[selected,...network.receivers,...network.peers],towns=new Set();
    layer.innerHTML=ids.filter(i=>{const s=data.sites[i];if(!positions[i]||towns.has(s.municipality))return false;towns.add(s.municipality);return true;}).map(i=>{const p=positions[i];return `<text class="city" x="${p[0]+10*scale}" y="${p[1]-22*scale}" font-size="${14*scale}" stroke-width="${4*scale}" font-weight="650">${esc(data.sites[i].town)}</text>`;}).join('');
  }
  function setView(v) {view=v;map.setAttribute('viewBox',v.join(' '));if(data){pointSizes();localLabels();highlightLabels();renderRoutes();updateBasemap();}}
  function fit(indices) {
    const p=indices.map(i=>positions[i]).filter(Boolean);
    if(!p.length){setView([0,0,1000,650]);return;}
    let x0=Math.min(...p.map(a=>a[0])),x1=Math.max(...p.map(a=>a[0])),y0=Math.min(...p.map(a=>a[1])),y1=Math.max(...p.map(a=>a[1]));
    const padding=indices.length<40?10:50;
    let w=Math.max(x1-x0+padding,20),h=Math.max(y1-y0+padding,16);
    const ratio=(map.clientWidth||1000)/(map.clientHeight||650);
    if(w/h<ratio)w=h*ratio;else h=w/ratio;
    setView([(x0+x1-w)/2,(y0+y1-h)/2,w,h]);
  }
  function zoom(factor) { const [x,y,w,h]=view,nw=Math.min(1600,Math.max(1.5,w*factor)),nh=h*nw/w;setView([x+(w-nw)/2,y+(h-nh)/2,nw,nh]); }
  const upperOnly=()=>$('scenario').value==='under15Upper';
  const movingPupils=s=>upperOnly()?s.upperPupils:s.pupils;
  function isClosing(s) { return s.regular && (assistantMode()?s.under15&&s.pupils:s[$('scenario').value]) && ($('scope').value==='all'||s.public); }
  function inRegion(s) { return $('region').value==='CZ'||s.region===$('region').value; }
  function key() {if(assistantMode())return `assistants-${$('scope').value}`;return `${$('scenario').value}-${$('scope').value}-${$('radius').value}-100`;}
  function selectedLabel() { if(assistantMode())return `Dopad novely na asistenty; ${$('scope').selectedOptions[0].text}; ${$('region').selectedOptions[0].text}; školní složka bez družiny`;return `${$('scenario').selectedOptions[0].text}; ${$('scope').selectedOptions[0].text}; ${$('region').selectedOptions[0].text}; do ${$('radius').value} km vzdušně`; }
  function updateUrl() {
    const q=new URLSearchParams();controls.filter(c=>!assistantMode()||c!=='radius').forEach(c=>q.set(c,$(c).value));if(selected!=null)q.set('school',data.sites[selected].id);q.set('motion',$('map-motion').checked?'1':'0');q.set('basemap',basemapEnabled()?'1':'0');q.set('view',view.map(v=>v.toFixed(5)).join(','));
    history.replaceState(null,'','?'+q);
  }
  function weightedMedian(rows) { const sorted=rows.slice().sort((a,b)=>a[4]-b[4]);let n=0,total=rows.reduce((a,e)=>a+e[3],0);for(const r of sorted){n+=r[3];if(n>=total/2)return r[4];}return null; }
  function aggregate() {
    if(assistantMode()){current={flows:[],unplaced:{}};flows=[];unplaced={};origins=data.sites.map((s,i)=>isClosing(s)&&inRegion(s)?i:null).filter(i=>i!=null);stats={...assistantData.totals[$('scope').value][$('region').value]};return;}
    current=data.scenarios[key()];origins=data.sites.map((s,i)=>isClosing(s)&&movingPupils(s)&&inRegion(s)?i:null).filter(i=>i!=null);
    const ids=new Set(origins);flows=current.flows.filter(e=>ids.has(e[0]));unplaced=Object.fromEntries(Object.entries(current.unplaced).filter(([id])=>ids.has(Number(id))));
    const total=origins.reduce((a,i)=>a+movingPupils(data.sites[i]),0),assigned=flows.reduce((a,e)=>a+e[3],0);
    stats={pupils:total,assigned,unplaced:total-assigned,median:weightedMedian(flows),schools:new Set(origins.map(i=>data.sites[i][$('scenario').value.startsWith('under15')?'red':'izo'])).size,
      missing:origins.filter(i=>!data.sites[i].gps).reduce((a,i)=>a+movingPupils(data.sites[i]),0),cross:flows.filter(e=>data.sites[e[0]].municipality!==data.sites[e[1]].municipality).reduce((a,e)=>a+e[3],0)};
  }
  function renderStats() {
    $('model-state').hidden=true;
    $('table-note').textContent=assistantMode()?'Každá škola je uvedena jednou za celé ředitelství. Počet dětí se 4./5. stupněm pod prahem 3 zůstává chráněný.':'Tabulka ukazuje pracoviště vybraná k přesunu v aktuálním kraji. Pracoviště se společným IZO sdílejí kapacitu.';
    $('map-attribution').textContent=assistantMode()?'Žáci a úvazky asistentů: MŠMT, M 3 a R 13, září 2026. Odhad školní složky podle RIA k tisku 354. Polohy: ČÚZK / RÚIAN. Podklad: OpenStreetMap.':'Žáci: MŠMT, 30. 9. 2026. Kapacity: rejstřík, 18. 12. 2026. Polohy a hranice: ČÚZK / RÚIAN. Podklad: OpenStreetMap. Červené spojnice jsou vzdušné, ne silniční trasy.';
    $('radius').disabled=assistantMode();$('radius').closest('label').hidden=assistantMode();
    $('map-motion').closest('label').hidden=assistantMode();
    $('distance-title').closest('.map-chart').hidden=assistantMode();
    document.querySelector('.class-model').hidden=assistantMode();
    $('map-section-title').textContent=assistantMode()?'Kde se mění podpora asistentů?':'Kam by děti mohly přejít?';
    $('map-section-intro').textContent=assistantMode()?'Všechny běžné školy pod průměrem 15, včetně malotřídek. Klepněte na školu pro odhad změny přímých hodin podpory.': 'Hypotetický scénář, ne plán rušení škol. Vzdálenosti jsou vzdušné, mezi školami.';
    $('map-legend').innerHTML=assistantMode()?'<span><i class="map-dot map-dot--red"></i>Školy pod 15 – omezení plošné podpory</span><span><i class="map-dot"></i>Ostatní běžné ZŠ</span><span><i class="map-dot map-dot--gray"></i>Speciální ZŠ</span>':originalLegend;
    if(assistantMode()){renderAssistantStats();return;}

    $('map-desc').textContent=upperOnly()?'Červené body jsou pracoviště, z nichž se přesouvá jen 6.–9. ročník. První stupně zůstávají. Pro výběr školy použijte vyhledávání nad mapou nebo tabulku pod mapou.':'Červené body jsou pracoviště vybraná k přesunu všech běžných ročníků. Pro výběr školy použijte vyhledávání nad mapou nebo tabulku pod mapou.';
    const metrics=[
      {label:upperOnly()?'Škol s přesunem 2. stupně':'Zavřených škol v modelu',value:fmt(stats.schools),note:`${fmt(origins.length)} pracovišť${upperOnly()?' · první stupně zůstávají':''}`},
      {label:'Žáků k přesunu',value:fmt(stats.pupils),note:''},
      {label:`Žáků bez místa do ${$('radius').value} km`,value:fmt(stats.unplaced),note:`Vzdušně${stats.missing?'; z toho '+fmt(stats.missing)+' žáků bez známé polohy školy':''}.`,className:'map-stat--red'},
      {label:'Medián vzdálenosti',value:stats.median==null?'—':decimal(stats.median)+' km',note:'U umístěných žáků, vzdušně.'}
    ];
    $('map-stats').innerHTML=metrics.map(m=>`<p class="map-stat ${m.className||''}"><strong>${m.value}</strong><span class="map-stat__label">${m.label}</span>${m.note?`<small class="map-stat__note">${m.note}</small>`:''}</p>`).join('');
    $('scenario-explanation').textContent=upperOnly()
      ? 'Přesouvají se jen žáci 6.–9. ročníku škol pod průměrem 15. Jejich 1.–5. ročník zůstává na místě. Přijímají ostatní školy s daným ročníkem; první stupně příjemců zůstávají započítané v obsazenosti.'
      : 'Model přesouvá všechny běžné ročníky vybraných škol. Výsledky níže odpovídají aktuálním filtrům.';
    const touched=new Set(flows.map(e=>data.sites[e[1]].izo)),incoming=new Map();
    for(const [,target,,n] of current.flows){const t=data.sites[target];incoming.set(t.izo,(incoming.get(t.izo)||0)+n);}
    const destinations=[...touched].map(izo=>data.sites.find(s=>s.izo===izo));
    stats.receivers=touched.size;stats.fullReceivers=destinations.filter(s=>s.capacity!=null&&s.enrolled+(incoming.get(s.izo)||0)===s.capacity).length;
    $('capacity-result').textContent=destinations.length?`Děti z tohoto výběru přijímá ${fmt(stats.receivers)} škol. Z nich se ${fmt(stats.fullReceivers)} dostává na povolenou kapacitu (za celou ZŠ včetně všech příchozích).`: 'V tomto výběru model nenašel žádnou přijímající školu.';
    const bins=[['Do 2 km',0,2],['2–5 km',2,5],['5–10 km',5,10],['10–20 km',10,20]];
    const entries=bins.filter(([,lo])=>lo<Number($('radius').value)).map(([label,lo,hi],i)=>[label,flows.filter(e=>(i===0?e[4]>=0:e[4]>lo)&&e[4]<=hi).reduce((a,e)=>a+e[3],0)]);
    entries.push(['Bez umístění',stats.unplaced]);
    $('distance-bars').innerHTML=entries.map(([label,n])=>`<div class="map-bar"><span>${label}</span><span class="map-bar__track"><span class="map-bar__fill" style="width:${stats.pupils?n/stats.pupils*100:0}%"></span></span><span class="map-bar__number">${fmt(n)}</span></div>`).join('');
    $('distance-note').textContent='Vzdušná vzdálenost mezi dnešní a novou školou. Cestu z domova model nepočítá.';
    $('distance-extra').textContent=`Do školy v jiné obci by přešlo ${fmt(stats.cross)} umístěných žáků. U ${fmt(stats.missing)} žáků chybí poloha školy; jsou zahrnuti mezi neumístěnými. Počet nově dojíždějících dětí neznáme. Z meziškolní vzdálenosti nelze určit ani zákonnou hranici 4 km od bydliště pro dopravu.`;
    $('coverage-note').textContent=`Polohu má ${fmt(data.sites.filter(s=>s.gps).length)} z ${fmt(data.sites.length)} pracovišť ve výkazu. V tomto výběru chybí poloha u ${fmt(stats.missing)} přesouvaných žáků. Jejich vzdálenost neodhadujeme. Kapacita nezjištěná v rejstříku se pro přijímání nepoužívá.`;
    $('school-table').innerHTML='<table><thead><tr><th>Škola / pracoviště</th><th>Dětí k přesunu</th><th>Bez umístění</th></tr></thead><tbody>'+origins.slice().sort((a,b)=>data.sites[a].town.localeCompare(data.sites[b].town,'cs')).map(i=>`<tr><td><button type="button" data-school="${i}">${esc(data.sites[i].name)} — ${esc(data.sites[i].town)}, ${esc(data.sites[i].address)}</button></td><td>${fmt(movingPupils(data.sites[i]))}</td><td>${fmt(unplaced[i]||0)}</td></tr>`).join('')+'</tbody></table>';
  }
  function renderAssistantStats() {
    $('map-desc').textContent='Červeně jsou všechna pracoviště běžných škol pod průměrem 15 žáků na třídu. Barva označuje omezení plošné složky podle návrhu, nikoli stejný pokles asistentů v každé škole. Vyhledejte školu pro bezpečně dostupný odhad.';
    const metrics=[
      [fmt(stats.schools),'Škol pod hranicí 15',`${fmt(origins.length)} pracovišť, včetně malotřídek`],
      [fmt(stats.pupils),'Žáků v těchto školách','Běžné třídy, září 2026'],
      [decimal(stats.nowHours),'Přímých hodin týdně v září 2026','Odhad z úvazků ve škole'],
      [decimal(stats.proposedHours),'Přímých hodin podle návrhu / týden','Školní složka bez družiny']
    ];
    $('map-stats').innerHTML=metrics.map(([value,label,note])=>`<p class="map-stat"><strong>${value}</strong><span class="map-stat__label">${label}</span><small class="map-stat__note">${note}</small></p>`).join('');
    const pct=stats.nowHours>0?(1-stats.proposedHours/stats.nowHours)*100:null;
    $('capacity-result').textContent=`${pct==null?'':`Souhrnný odhad: ${pct>=0?'pokles':'nárůst'} přímých hodin o ${decimal(Math.abs(pct))} %. `}Nejde o stejný dopad v každé škole. Součty zahrnují i chráněné hodnoty jednotlivých škol; družinu nepočítáme.`;
    $('scenario-explanation').textContent='Tento pohled děti nepřesouvá. Pod průměrem 15 se podle návrhu nulují plošné školní příspěvky; zůstává školní podpora za žáky se 4./5. stupněm. Údaje v detailu platí za celou školu, ne jednotlivé pracoviště.';
    $('coverage-note').textContent='Odhad školní podpory: M 3 a R 13 k září 2026, 36 hodin týdně na úvazek, model podle RIA. Souhrny počítají všechna ředitelství ve výběru jednou. Malé chráněné hodnoty se po školách nezveřejňují.';
    const representatives=new Map();for(const i of origins)if(!representatives.has(data.sites[i].red))representatives.set(data.sites[i].red,i);
    $('school-table').innerHTML='<table><thead><tr><th>Škola</th><th>Září 2026 (h/týden)</th><th>Návrh (h/týden)</th></tr></thead><tbody>'+[...representatives].map(([red,i])=>{const s=data.sites[i],r=assistantData.schools[red];return `<tr><td><button type="button" data-school="${i}">${esc(s.name)} — ${esc(s.town)}</button></td><td>${r.nowHours==null?'Nezveřejněno':decimal(r.nowHours)}</td><td>${r.proposedHours==null?'0–48 (rozmezí)':decimal(r.proposedHours)}</td></tr>`;}).join('')+'</tbody></table>';
  }
  function renderRoutes() {
    const layer=$('map-flows');if(!layer||!current)return;
    const scale=screenScale(),unique=new Map();
    const shown=selected==null?flows:network.connections;
    for(const e of shown){const key=e[0]+'-'+e[1];const previous=unique.get(key);if(previous)previous.pupils+=e[3];else unique.set(key,{from:e[0],to:e[1],pupils:e[3]});}
    for(const id of ['arrow-main','arrow-peer']){const marker=$(id);marker.setAttribute('markerWidth',9*scale);marker.setAttribute('markerHeight',9*scale);}
    const animated=selected!=null&&$('map-motion').checked&&!reducedMotion.matches;
    const paths=[];let sequence=0;
    for(const route of unique.values()){
      const a=positions[route.from],b=positions[route.to];if(!a||!b)continue;
      if(selected==null){paths.push(`<path class="flow overview" d="M${a[0]},${a[1]}L${b[0]},${b[1]}"/>`);continue;}
      const dx=b[0]-a[0],dy=b[1]-a[1],distance=Math.hypot(dx,dy),start=Number(points[route.from].getAttribute('r'))+2*scale,end=Number(points[route.to].getAttribute('r'))+6*scale;
      if(distance<start+end+2*scale)continue;
      const sx=a[0]+dx/distance*start,sy=a[1]+dy/distance*start,ex=b[0]-dx/distance*end,ey=b[1]-dy/distance*end;
      const bend=Math.min(distance*.08,14*scale),cx=(sx+ex)/2-dy/distance*bend,cy=(sy+ey)/2+dx/distance*bend;
      const d=`M${sx},${sy}Q${cx},${cy} ${ex},${ey}`;
      const peer=route.from!==selected,kind=peer?'peer':'primary',color=peer?'#9a5700':'#b8102b';
      paths.push(`<path class="flow-halo" d="${d}"/><path class="flow ${kind}" data-from="${route.from}" data-to="${route.to}" d="${d}" marker-end="url(#${peer?'arrow-peer':'arrow-main'})"><title>${esc(data.sites[route.from].town)} → ${esc(data.sites[route.to].town)}: ${fmt(route.pupils)} žáků</title></path>`);
      if(unique.size<=30)paths.push(`<text class="route-count ${peer?'peer':''}" x="${sx*.25+cx*.5+ex*.25}" y="${sy*.25+cy*.5+ey*.25-5*scale}" font-size="${12*scale}" stroke-width="${3*scale}" font-weight="650">${fmt(route.pupils)}</text>`);
      if(animated&&sequence<40)paths.push(`<g class="flow-traveller"><path d="M${-4*scale},${-3*scale}L${2*scale},0L${-4*scale},${3*scale}" fill="none" stroke="${color}" stroke-width="${2*scale}" stroke-linecap="round" stroke-linejoin="round"/><animateMotion dur="3.5s" begin="${-(sequence%5)*.4}s" repeatCount="indefinite" rotate="auto" path="${d}"/></g>`);
      sequence++;
    }
    layer.innerHTML=paths.join('');
  }
  function renderMap() {
    network=SchoolNetwork.build(data.sites,current.flows,selected);
    const receivers=new Set(network.receivers),peers=new Set(network.peers),nodes=new Set(network.nodes);
    for(let i=0;i<points.length;i++) {
      if(!points[i])continue;const s=data.sites[i],closing=isClosing(s);
      const peer=selected!=null&&peers.has(i);
      points[i].setAttribute('class','school'+(!s.regular?' special':'')+(closing?' closed':'')+(peer?' peer':'')+(receivers.has(i)?' receiver':'')+(nodes.has(i)?' related':'')+(selected===i?' selected':''));
      points[i].setAttribute('opacity','1');
      points[i].querySelector('title').textContent=`${s.name} — ${s.town}, ${s.address}${closing?(assistantMode()?' | Pod průměrem 15 – dopad novely':' | V modelu přesun'):''}${s.pupils?' | '+fmt(s.pupils)+' žáků běžných tříd':''}`;
    }
    pointSizes();highlightLabels();renderRoutes();
    for(const i of [...peers,...receivers,...(selected==null?[]:[selected])])if(points[i])$('map-points').appendChild(points[i]);
    const note=$('map-selection-note');note.hidden=selected==null||!network.groups.length;
    if(!note.hidden){const names=[...new Set(network.peers.map(i=>data.sites[i].town))];note.textContent=isClosing(data.sites[selected])?`Váš výběr: ${data.sites[selected].town}. ${names.length?'Do stejných přijímajících škol míří také '+names.join(', ')+'.':'Do stejných škol v tomto modelu nemíří děti z dalších škol.'}`:`Do této školy model umisťuje děti z obcí: ${names.join(', ')}.`;}
  }
  function shortSchoolName(name) {
    return name.replace(/základní škola/gi,'ZŠ').replace(/mateřská škola/gi,'MŠ')
      .replace(/,?\s*okres[^,]+/gi,'').replace(/,?\s*příspěvková organizace/gi,'')
      .replace(/,\s*/g,' ').replace(/\s+/g,' ').trim();
  }
  function schoolTree(target,index,added,sources=[]) {
    const baseline=target.enrolled,limit=target.capacity,after=baseline+added;
    const shared=data.sites.filter(s=>s.izo===target.izo).length;
    const row=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
    const widths=limit?[Math.min(100,baseline/limit*100),Math.max(0,Math.min(100,after/limit*100)-Math.min(100,baseline/limit*100))]:[0,0];
    const occupancy=limit==null?`${fmt(after)} / —`:`${fmt(after)} / ${fmt(limit)}${limit?' ('+decimal(after/limit*100)+' %)':''}`;
    const branches=sources.length?`<ul class="school-tree__branches" aria-label="Odkud přicházejí žáci">${sources.map(source=>{
      const origin=data.sites[source.index],distances=current.flows.filter(e=>e[0]===source.index&&data.sites[e[1]].izo===target.izo).map(e=>e[4]);
      const low=Math.min(...distances),high=Math.max(...distances),distance=decimal(low)+(decimal(low)!==decimal(high)?'–'+decimal(high):'')+' km vzdušně';
      return `<li class="${source.index===selected?'school-tree__selected':''}"><strong>${fmt(source.pupils)} žáků</strong> z <button type="button" data-school="${source.index}" title="${esc(origin.name)} · ${distance}" aria-label="${fmt(source.pupils)} žáků — ${esc(origin.town)}, ${distance}${source.index===selected?', váš výběr':''}"${source.index===selected?' aria-current="true"':''}>${esc(origin.town)}</button></li>`;
    }).join('')}</ul>`:'';
    return `<section class="school-tree" aria-label="Přijímající škola ${esc(target.town)}"><div class="school-tree__root"><h3><button type="button" data-school="${index}" title="${esc(target.name)}">${esc(shortSchoolName(target.name))}</button></h3><dl>${row('Povolená kapacita',limit==null?'—':fmt(limit))}${row('Počet žáků (2026)',fmt(baseline))}${row('Příchozích','+'+fmt(added))}</dl><p class="school-tree__total"><strong>${occupancy}</strong><span>${limit==null?'Kapacita nezjištěna':'zbývá '+fmt(Math.max(0,limit-after))+' míst'}</span></p><div class="capacity-track" role="img" aria-label="Výchozí počet ${fmt(baseline)}, příchozích ${fmt(added)}, povolená kapacita ${limit==null?'nezjištěna':fmt(limit)}"><span class="capacity-current" style="width:${widths[0]}%"></span><span class="capacity-added" style="width:${widths[1]}%"></span></div>${shared>1?`<small>Společná kapacita pro ${fmt(shared)} ${shared<5?'pracoviště':'pracovišť'}.</small>`:''}${limit!=null&&after>limit?'<small>Historický počet je vyšší než novější rejstříkový limit.</small>':''}</div>${branches}</section>`;
  }
  function capacityHelp() {
    return `<details class="capacity-help"><summary>Co znamená povolená kapacita?</summary><p>Je to <strong>maximální počet žáků celé ZŠ zapsaný v rejstříku</strong>, včetně jejích pracovišť. Má vazbu na schválené prostory, ale nepotvrzuje dnešní počet připravených míst, učitelů ani kapacitu družiny.</p><p>Není to automaticky počet dnešních tříd × 30. Běžný nejvyšší počet žáků ve třídě ZŠ je 30; podle podmínek se může snižovat a existují výjimky. Nové žáky je navíc potřeba rozdělit do správných ročníků.</p><p>Model počítá rozdíl mezi rejstříkovým maximem a výchozím počtem žáků jako teoretickou rezervu. Předpokládá přitom, že je celý tento rozdíl k dispozici. Jde o optimistický předpoklad, nikoli potvrzení provozní proveditelnosti. Žáci: 30. 9. 2026; kapacita: 18. 12. 2026.</p><p>Větve ukazují příchozí do stejné školy, ne nutně do stejné třídy. Vzdálenost mezi školami najdete v nápovědě jednotlivých větví a v údajích o vybrané škole.</p><p><a href="https://www.zakonyprolidi.cz/cs/2004-561#p144" target="_blank" rel="noopener">Školský zákon § 144</a> · <a href="https://www.zakonyprolidi.cz/cs/2005-48#p4" target="_blank" rel="noopener">Vyhláška § 4</a> · <a href="https://edu.gov.cz/metodicke_materialy/stanovisko-stavebniho-uradu-k-zapisu-do-rejstriku/" target="_blank" rel="noopener">MŠMT: kapacitní podklady</a></p></details>`;
  }
  function renderDetail() {
    if(selected==null)return;
    const s=data.sites[selected],closure=isClosing(s),missing=current.unplaced[selected]||0;
    if(assistantMode()){$('school-detail').innerHTML=AssistantImpact.detail(s,assistantData.schools[s.red],assistantDrafts.get(s.red));return;}
    let html=`<h2>${esc(s.town)}</h2>`;
    if(closure)html+=`<p class="school-choice"><strong>${fmt(movingPupils(s))} žáků${upperOnly()?' 6.–9. ročníku':''} k přesunu</strong></p>`;
    if(upperOnly()&&s.regular&&s.under15)html+=`<p>${s.lowerPupils?`${fmt(s.lowerPupils)} žáků 1.–5. ročníku tohoto pracoviště zůstává na místě.`:'Toto pracoviště nemá vykázané běžné žáky 1.–5. ročníku.'}</p>`;
    if(network.groups.length){
      html+=network.groups.map(group=>schoolTree(data.sites[group.representative],group.representative,group.total,group.sources)).join('');
    }else if(!closure&&s.regular){
      html+=schoolTree(s,selected,0);
    }
    if(missing)html+=`<p class="detail-note"><strong>${fmt(missing)} žáků bez umístění.</strong> ${s.gps?'V daném okruhu nestačí modelová kapacita.':'Poloha pracoviště není přiřazena.'}</p>`;
    if(s.regular){
      html+=capacityHelp();
      html+=`<details class="school-facts"><summary>Údaje o vybrané škole</summary><p>${esc(s.name)}<br>${esc(s.address)}</p><p>${s.public?'Veřejný':'Neveřejný'} zřizovatel. ${fmt(s.pupils)} žáků běžných tříd tohoto pracoviště. Průměr školy IZO: ${decimal(s.avg)}. Minimum vyhlášky: ${s.minimum??'neurčeno'}${s.underLegal?' — pod početním minimem':''}.</p>`;
      if(s.underLegal)html+='<p>Výjimka zřizovatele není v datech. Tento údaj neznamená nelegální provoz školy.</p>';
      if(closure){
        html+=`<p>Povolená kapacita celé školy: ${s.capacity==null?'nezjištěna':fmt(s.capacity)}. Výchozí počet všech žáků IZO: ${fmt(s.enrolled)}.</p>`;
        html+=network.groups.map(group=>{const distances=current.flows.filter(e=>e[0]===selected&&data.sites[e[1]].izo===group.izo).map(e=>e[4]);if(!distances.length)return '';const low=Math.min(...distances),high=Math.max(...distances);return `<p>${esc(data.sites[group.representative].town)}: ${fmt(group.selectedPupils)} žáků, ${decimal(low)}${decimal(low)!==decimal(high)?'–'+decimal(high):''} km vzdušně.</p>`;}).join('');
      }
      html+='</details>';
    }else html+='<p>Speciální ZŠ. Model ji nepoužívá jako obecnou náhradu běžných škol.</p>';
    html+='<p><button type="button" id="clear-selection">Zobrazit všechny přesuny</button></p>';
    $('school-detail').innerHTML=html;
  }
  function selectSchool(i,zoomTo=false) { if(!inRegion(data.sites[i])){$('region').value=data.sites[i].region;aggregate();renderStats();}selected=i;renderMap();renderDetail();if(zoomTo&&positions[i]){fit(network.nodes);}updateUrl();$('search-results').hidden=true; }
  function refresh(refit=false) {aggregate();renderStats();renderMap();renderDetail();if(refit)fit(data.sites.map((s,i)=>inRegion(s)?i:null).filter(i=>i!=null));updateUrl();}
  function download(blob,name) {const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
  function assistantExportSummary(chosen) {
    if(!chosen||!assistantData.schools[chosen.red])return `${fmt(stats.schools)} škol pod 15 · přímé hodiny týdně: ${decimal(stats.nowHours)} → ${decimal(stats.proposedHours)}`;
    const v=AssistantImpact.values(assistantData.schools[chosen.red],assistantDrafts.get(chosen.red));
    return `Školní podpora: ${v.now==null?'nezveřejněno':decimal(v.now)+' h/týden'} → ${v.proposed==null?(v.supplied?'nezadáno':'0–48 h/týden (rozmezí)'):decimal(v.proposed)+' h/týden'}${v.manual?' · vlastní údaje':''}`;
  }
  async function exportedSvg() {
    const clone=map.cloneNode(true);clone.querySelectorAll('.flow-traveller').forEach(e=>e.remove());if(basemapEnabled()){
      const tiles=[...clone.querySelectorAll('#map-tiles image')];
      await Promise.all(tiles.map(async tile=>{const response=await fetch(tile.getAttribute('href'),{cache:'force-cache'});if(!response.ok)throw new Error('Podklad není dostupný');const blob=await response.blob();const url=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob);});tile.setAttribute('href',url);}));
    }else clone.querySelector('#map-tiles')?.remove();clone.insertAdjacentHTML('afterbegin','<rect x="-50000" y="-50000" width="100000" height="100000" fill="#f4f6fa"/>');
    clone.querySelector('#map-cities').setAttribute('visibility',basemapEnabled()?'hidden':'visible');clone.setAttribute('x','20');clone.setAttribute('y','160');clone.setAttribute('width','1560');clone.setAttribute('height','820');clone.removeAttribute('class');
    const chosen=selected==null?null:data.sites[selected];
    const title=assistantMode()?(chosen?chosen.town+' – odhad podpory asistentů':'Podpora asistentů ve školách pod hranicí 15 žáků na třídu'):chosen?`${chosen.town}: ${isClosing(chosen)?'kam míří děti a s kým se potkají?':'odkud přicházejí další děti?'}`:'Kam by děti šly, kdyby jejich škola zavřela?';
    const incoming=network.connections.reduce((n,e)=>n+e[3],0),other=network.connections.filter(e=>e[0]!==selected).reduce((n,e)=>n+e[3],0);
    const summary=assistantMode()?assistantExportSummary(chosen):chosen?(isClosing(chosen)?`Vybraná škola: ${fmt(movingPupils(chosen))} dětí k přesunu · Bez umístění: ${fmt(current.unplaced[selected]||0)} · Cílové školy: ${network.groups.length} · Další příchozí: ${fmt(other)} dětí`:`Do přijímající školy míří ${fmt(incoming)} dětí z ${new Set(network.connections.map(e=>e[0])).size} pracovišť`):`${fmt(stats.pupils)} dětí k přesunu · ${fmt(stats.unplaced)} bez umístění · medián umístěných ${decimal(stats.median)} km`;
    const banner=`<rect width="1600" height="1080" fill="#f4f6fa"/><text x="38" y="46" font-family="Georgia" font-size="30" font-weight="bold" fill="#1f2d7a">${esc(title)}</text><text x="38" y="82" font-family="Arial" font-size="17" fill="#161a2c">${esc(selectedLabel())}</text><text x="38" y="120" font-family="Arial" font-size="23" fill="#1f2d7a">${esc(summary)}</text>`;
    const footer=`<text x="38" y="1005" font-family="Arial" font-size="18" fill="#b8102b">${assistantMode()?'Odhad podpory asistentů podle návrhu, školní složka bez družiny. Chráněné hodnoty nejsou zveřejněny.':'Model: vzdušná vzdálenost mezi školami. Není to skutečné dojíždění z bydliště.'}</text><text x="38" y="1034" font-family="Arial" font-size="16" fill="#535a72">${assistantMode()?'Červeně: školy pod průměrem 15, omezení plošné podpory. Nejde o stejný pokles v každé škole.':'Červeně: vybrané přesuny. Oranžově: další děti do stejné školy. Zeleně: přijímající školy.'}</text><text x="38" y="1060" font-family="Arial" font-size="15" fill="#535a72">Společně ve škole · Vlastní výpočet · ${assistantMode()?'MŠMT: M 3 a R 13, září 2026':'MŠMT: žáci 30. 9. 2026, kapacity 18. 12. 2026'} · ČÚZK / RÚIAN${basemapEnabled()?' · © OpenStreetMap contributors, openstreetmap.org/copyright':''}</text>`;
    return `<svg xmlns="${ns}" width="1600" height="1080" viewBox="0 0 1600 1080">${banner}${new XMLSerializer().serializeToString(clone)}${footer}</svg>`;
  }
  const openMethodology=()=>{if(location.hash==='#metodika')$('method-details').open=true;};
  openMethodology();window.addEventListener('hashchange',openMethodology);
  try {
    const [response,assistantResponse]=await Promise.all([fetch(modelDataUrl),fetch(assistantDataUrl)]);if(!response.ok||!assistantResponse.ok)throw new Error('Data se nepodařilo načíst.');[data,assistantData]=await Promise.all([response.json(),assistantResponse.json()]);
    originalLegend=$('map-legend').innerHTML;
    for(const [code,name] of Object.entries(data.regions))$('region').add(new Option(name,code));
    const q=new URLSearchParams(location.search);for(const c of controls)if([...$(c).options].some(o=>o.value===q.get(c)))$(c).value=q.get(c);
    $('basemap').checked=q.get('basemap')!=='0';
    $('map-motion').checked=q.get('motion')==='1'||(q.get('motion')!=='0'&&!reducedMotion.matches);
    const savedView=q.get('view')?.split(',').map(Number);
    const initialSchool=data.sites.findIndex(s=>s.id===q.get('school'));if(initialSchool>=0)selected=initialSchool;
    map.insertAdjacentHTML('beforeend',`<style>${svgStyle}</style><defs><marker id="arrow-main" viewBox="0 0 10 10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M1,1L9,5L1,9Z" fill="#b8102b"/></marker><marker id="arrow-peer" viewBox="0 0 10 10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M1,1L9,5L1,9Z" fill="#9a5700"/></marker></defs><g id="map-tiles" style="pointer-events:none"></g><g id="map-regions">${data.borders.features.map(f=>`<path class="region" d="${pathGeometry(f.geometry)}"><title>${esc(f.properties.nazev)}</title></path>`).join('')}</g><g id="map-flows"></g><g id="map-cities"></g><g id="map-points"></g><g id="map-highlight-labels"></g>`);
    const frag=document.createDocumentFragment();data.sites.forEach((s,i)=>{
      if(!s.gps){points.push(null);positions.push(null);return;}
      const p=project(s.gps);positions.push(p);const circle=document.createElementNS(ns,'circle');circle.setAttribute('cx',p[0]);circle.setAttribute('cy',p[1]);circle.setAttribute('data-school',i);circle.appendChild(document.createElementNS(ns,'title'));frag.append(circle);points.push(circle);
    });$('map-points').append(frag);refresh(true);if(selected!=null)selectSchool(selected,true);if(savedView?.length===4&&savedView.every(Number.isFinite)&&savedView[2]>=1.5&&savedView[2]<=1600&&savedView[3]>0&&savedView[3]<=1600){setView(savedView);updateUrl();}
    $('map-controls').addEventListener('change',()=>{selected=null;$('school-detail').innerHTML='<h2>Vyberte školu</h2><p>Klepněte na bod nebo použijte vyhledávání nad mapou.</p>';refresh(true);});
    $('basemap').onchange=()=>{updateBasemap();updateUrl();};
    $('map-motion').onchange=()=>{renderRoutes();updateUrl();};
    reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)$('map-motion').checked=false;renderRoutes();});
    $('zoom-in').onclick=()=>{zoom(.7);updateUrl();};$('zoom-out').onclick=()=>{zoom(1/.7);updateUrl();};$('zoom-reset').onclick=()=>{selected=null;$('school-detail').innerHTML='<h2>Vyberte školu</h2><p>Klepněte na bod nebo použijte vyhledávání nad mapou.</p>';refresh(true);};
    map.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?.85:1.18);updateUrl();}},{passive:false});
    map.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,view:view.slice()};moved=false;});
    map.addEventListener('pointermove',e=>{if(!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;if(moved){const rect=map.getBoundingClientRect(),scale=Math.max(pointer.view[2]/rect.width,pointer.view[3]/rect.height);setView([pointer.view[0]-dx*scale,pointer.view[1]-dy*scale,pointer.view[2],pointer.view[3]]);}});
    window.addEventListener('pointerup',()=>{if(pointer&&moved)updateUrl();pointer=null;});map.addEventListener('pointerleave',()=>{if(pointer&&moved)updateUrl();pointer=null;});
    map.addEventListener('click',e=>{
      if(moved)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse()),scale=screenScale(),hit=e.pointerType==='touch'?23:15;
      const candidates=[];positions.forEach((pos,i)=>{if(!pos)return;const distance=Math.hypot(pos[0]-p.x,pos[1]-p.y)/scale,radius=Number(points[i].getAttribute('r'))/scale;if(distance<=Math.max(hit,radius+4))candidates.push({i,distance});});
      candidates.sort((a,b)=>a.distance-b.distance);if(!candidates.length)return;
      const closest=positions[candidates[0].i],overlap=candidates.filter(c=>Math.hypot(positions[c.i][0]-closest[0],positions[c.i][1]-closest[1])/scale<4);
      if(overlap.length>1){$('school-detail').innerHTML='<h2>Školy na stejném místě</h2><p>Vyberte pracoviště:</p><ul>'+overlap.map(c=>`<li><button type="button" data-school="${c.i}">${esc(data.sites[c.i].name)} — ${esc(data.sites[c.i].address)}</button></li>`).join('')+'</ul>';}else selectSchool(candidates[0].i);
    });
    $('school-table').addEventListener('click',e=>{const b=e.target.closest('[data-school]');if(b){selectSchool(Number(b.dataset.school),true);map.scrollIntoView({block:'center',behavior:'smooth'});}});
    $('school-detail').addEventListener('input',e=>{
      if(!assistantMode()||selected==null||!e.target.matches('.assistant-input'))return;
      const red=data.sites[selected].red,draft=assistantDrafts.get(red)||{};
      draft[e.target.dataset.assistant]=e.target.value;assistantDrafts.set(red,draft);
      $('assistant-result').innerHTML=AssistantImpact.result(assistantData.schools[red],draft);
    });
    $('school-detail').addEventListener('click',e=>{const school=e.target.closest('[data-school]');if(school){selectSchool(Number(school.dataset.school));return;}if(e.target.id==='clear-selection'){selected=null;$('school-detail').innerHTML='<h2>Vyberte školu</h2><p>Klepněte na jiný bod nebo použijte vyhledávání.</p>';refresh();}});
    $('school-search').addEventListener('input',e=>{
      const query=fold(e.target.value.trim());if(query.length<2){$('search-results').hidden=true;return;}
      const exact=e.target.value.trim().toLocaleLowerCase('cs');
      const rank=s=>{const town=fold(s.town),name=fold(s.name);return s.town.toLocaleLowerCase('cs')===exact?-1:town===query?0:town.startsWith(query)?1:town.includes(query)?2:name.includes(query)?3:4;};
      const hits=data.sites.map((s,i)=>({s,i})).filter(({s})=>fold(s.name+' '+s.town+' '+s.address).includes(query)).sort((a,b)=>rank(a.s)-rank(b.s)||Number(isClosing(b.s))-Number(isClosing(a.s))||a.s.name.localeCompare(b.s.name,'cs')).slice(0,12);
      $('search-results').innerHTML=hits.length?hits.map(({s,i})=>`<li><button type="button" data-school="${i}">${esc(s.name)} — ${esc(s.town)}, ${esc(s.address)}${isClosing(s)?(assistantMode()?' · pod 15 – dopad novely':' · v modelu přesun'):''}</button></li>`).join(''):'<li>Školu jsme nenašli. Zkuste název obce.</li>';$('search-results').hidden=false;
    });
    $('search-results').addEventListener('click',e=>{const b=e.target.closest('[data-school]');if(b){selectSchool(Number(b.dataset.school),true);map.scrollIntoView({block:'center',behavior:'smooth'});}});
    $('export-svg').onclick=async()=>{const button=$('export-svg');button.disabled=true;try{download(new Blob([await exportedSvg()],{type:'image/svg+xml;charset=utf-8'}),'model-presunu-skol.svg');}catch(e){$('map-error').hidden=false;$('map-error').textContent='Podklad se nepodařilo vložit do obrázku. Vypněte „Silnice a obce“ a zkuste export znovu.';}finally{button.disabled=false;}};
    $('export-png').onclick=async()=>{
      const button=$('export-png');button.disabled=true;
      try{const source=URL.createObjectURL(new Blob([await exportedSvg()],{type:'image/svg+xml;charset=utf-8'}));const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=source;});const c=document.createElement('canvas');c.width=1600;c.height=1080;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(source);const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));download(blob,'model-presunu-skol.png');}
      catch(e){$('map-error').hidden=false;$('map-error').textContent='Obrázek se nepodařilo vytvořit. Vypněte „Silnice a obce“ a zkuste export znovu, nebo použijte tisk do PDF.';}finally{button.disabled=false;}
    };
    $('export-csv').onclick=()=>{
      const cells=r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(';');
      if(assistantMode()){
        const representatives=new Map();for(const i of origins)if(!representatives.has(data.sites[i].red))representatives.set(data.sites[i].red,i);
        const rows=[['Scénář',selectedLabel()],['Jednotka','Přímé hodiny týdně; školní složka bez družiny'],['Zdroj','M 3 a R 13, září 2026; model podle RIA'],[],['Škola','Obec','Září 2026 h/týden','Návrh h/týden','Poznámka']];
        for(const [red,i] of representatives){const s=data.sites[i],r=assistantData.schools[red];rows.push([s.name,s.town,r.nowHours??'Nezveřejněno',r.proposedHours??'0–48 (rozmezí)','Údaj za celou školu; počet dětí se 4./5. stupněm pod prahem 3 nezveřejňujeme.']);}
        download(new Blob(['\ufeff'+rows.map(cells).join('\r\n')],{type:'text/csv;charset=utf-8'}),'model-dopadu-asistenti.csv');return;
      }
      const rows=[['Scénář',selectedLabel()],['Vzdálenost','Vzdušně mezi školami; nikoli skutečné dojíždění'],['Žáci','30. 9. 2026'],['Kapacity','18. 12. 2026'],[],['Zdroj IZO','Zdroj pracoviště','Zdroj obec','Cíl IZO','Cíl pracoviště','Cíl obec','Ročník','Žáků','Km vzdušně','Stav']];
      for(const [a,b,g,n,km] of flows){const s=data.sites[a],t=data.sites[b];rows.push([s.izo,s.address,s.town,t.izo,t.address,t.town,g,n,String(km).replace('.',','),'umístěno v modelu']);}
      for(const [i,n] of Object.entries(unplaced)){const s=data.sites[i];rows.push([s.izo,s.address,s.town,'','','','',n,'',s.gps?'bez místa v okruhu':'chybí poloha']);}
      download(new Blob(['\ufeff'+rows.map(cells).join('\r\n')],{type:'text/csv;charset=utf-8'}),'model-presunu-skol.csv');
    };
    document.addEventListener('pointerdown',e=>{
      if(!e.target.closest('.map-search'))$('search-results').hidden=true;
      if(!e.target.closest('.map-actions'))$('map-actions').open=false;
    });
    document.addEventListener('keydown',e=>{
      if(e.key!=='Escape')return;
      $('search-results').hidden=true;
      if($('map-actions').open){$('map-actions').open=false;$('map-actions').querySelector('summary').focus();}
    });
    $('copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copy-link').textContent='Odkaz zkopírován';}catch(e){$('copy-link').textContent='Zkopírujte adresu z prohlížeče';}};
    $('print-map').onclick=()=>window.print();
    new ResizeObserver(()=>{pointSizes();localLabels();highlightLabels();renderRoutes();updateBasemap();}).observe(map);
    window.schoolMapModel={getState:()=>({key:key(),stats:{...stats},selected,origins:origins.length,view:view.slice(),basemap:basemapEnabled(),tileZoom,tiles:tileNodes.size,network:{nodes:network.nodes,peers:network.peers,receivers:network.receivers,groups:network.groups},motion:$('map-motion').checked}),selectSchool,exportedSvg};
  } catch(e) { $('map-error').hidden=false;$('map-error').textContent='Mapa se nenačetla. Obnovte stránku nebo si otevřete článek o malých školách.';console.error(e); }
})();
