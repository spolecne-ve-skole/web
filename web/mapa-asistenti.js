/* Školní složka podpory pod průměrem 15; výpočet v hodinách přímé práce týdně. */
const AssistantImpact = (() => {
  const fmt=n=>new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:1}).format(n);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=v=>v==null||String(v).trim()===''?null:Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
  function values(record,draft={}) {
    const now=Object.hasOwn(draft,'now')?number(draft.now):record.nowHours;
    const supplied=Object.hasOwn(draft,'count');
    const count=supplied?number(draft.count):null;
    const proposed=supplied?(count!=null&&Number.isInteger(count)?count*24:null):record.proposedHours;
    return {now,proposed,supplied,manual:Object.keys(draft).length>0};
  }
  function calculate(now,proposed) {
    if(now==null||proposed==null)return null;
    return {difference:proposed-now,percent:now>0?(proposed-now)/now*100:null};
  }
  function result(record,draft={}) {
    const v=values(record,draft),delta=calculate(v.now,v.proposed);
    const row=(name,value)=>`<div><dt>${name}</dt><dd>${value}</dd></div>`;
    let html=`<dl class="assistant-values">${row(Object.hasOwn(draft,'now')?'Zadaná výchozí podpora':'Odhad za září 2026',v.now==null?'Nezveřejněno':fmt(v.now)+' h/týden')}${row('Podle návrhu',v.proposed==null?(v.supplied?'Doplňte počet':'0–48 h/týden · rozmezí'):fmt(v.proposed)+' h/týden')}</dl>`;
    if(delta){
      const verb=delta.difference<0?'Pokles o':delta.difference>0?'Nárůst o':'Změna';
      html+=`<p class="assistant-change${delta.difference<0?' assistant-change--loss':''}"><strong>${verb} ${fmt(Math.abs(delta.difference))} h týdně${delta.percent==null?'':' ('+fmt(Math.abs(delta.percent))+' %)'}</strong></p>`;
    }else if(v.now!=null&&v.proposed==null&&!v.supplied){
      const lo=-v.now,hi=48-v.now,sign=n=>(n<0?'−':'+')+fmt(Math.abs(n));
      html+=`<p class="assistant-change"><strong>${hi<=0?'Pokles o '+fmt(-hi)+'–'+fmt(-lo):'Změna od '+sign(lo)+' do '+sign(hi)} h týdně</strong></p><p>Rozmezí vychází z chráněného údaje, ne z dosazení nuly. Zpřesněte ho údaji ze školy.</p>`;
    }else html+='<p>Pro odhad změny doplňte údaje ze školy. Nezveřejněná hodnota neznamená nulu.</p>';
    if(v.manual)html+='<p class="assistant-note">Výpočet používá vámi doplněné hodnoty.</p>';
    return html;
  }
  function detail(site,record,draft={}) {
    const name=site.name.replace(/základní škola/gi,'ZŠ').replace(/mateřská škola/gi,'MŠ').replace(/,?\s*okres[^,]+/gi,'').replace(/,?\s*příspěvková organizace/gi,'').replace(/,\s*/g,' ').replace(/\s+/g,' ').trim();
    if(!record)return `<h2>${esc(site.town)}</h2><p>${esc(site.name)}</p><p>Tento pohled počítá podporu pouze pro běžné školy pod průměrem 15 žáků na třídu. Vybraná škola do této skupiny nepatří.</p>`;
    const now=Object.hasOwn(draft,'now')?draft.now:record.nowHours??'';
    const count=Object.hasOwn(draft,'count')?draft.count:record.proposedHours==null?'':record.proposedHours/24;
    return `<h2>${esc(site.town)}</h2><p>${esc(name)}</p><h3>Odhad podpory asistentů</h3><p>Přímé hodiny týdně za celou školu, bez samostatné družiny.</p><div id="assistant-result" aria-live="polite">${result(record,draft)}</div><details class="assistant-inputs"><summary>Zpřesnit odhad údaji ze školy</summary><label>Dnešní přímá podpora (hodin týdně)<input class="assistant-input" data-assistant="now" type="number" min="0" step="0.01" value="${esc(now)}" inputmode="decimal" aria-controls="assistant-result"></label><label>Žáci se 4. nebo 5. stupněm podpory v běžných třídách<input class="assistant-input" data-assistant="count" type="number" min="0" step="1" value="${esc(count)}" inputmode="numeric" aria-controls="assistant-result"></label><p>Počítejte celou školu, ne pouze toto pracoviště. Zadání se nikam neodesílá a nevkládá do sdíleného odkazu.</p></details><details class="assistant-inputs"><summary>Zdroje a meze odhadu</summary><p class="assistant-note">Počet žáků se 4./5. stupněm pod prahem 3 nezveřejňujeme ani při skutečné nule. U skrytého počtu připadá v úvahu 0–48 hodin. Přesný odhad se zobrazí jen při dostupných nebo vámi zadaných hodnotách.</p><p class="assistant-note">Návrh pod hranicí 15 ponechává školní příspěvek 24 přímých hodin za žáka se 4./5. stupněm podpory. Jde o výpočet podle návrhu, nikoli schválenou personální změnu. Vycházíme z výkazů M 3 a R 13 za září 2026. Na jeden úvazek počítáme 36 hodin přímé práce týdně. <a href="#metodika">Metodika a zdroje</a>.</p></details>`;
  }
  return {calculate,values,result,detail};
})();
if(typeof module!=='undefined')module.exports=AssistantImpact;
