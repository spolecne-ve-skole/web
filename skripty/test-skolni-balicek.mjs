import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../web/',import.meta.url),ctx=vm.createContext({window:{addEventListener(){}},Date,URLSearchParams});
vm.runInContext(fs.readFileSync(new URL('skolni-balicek.js',root),'utf8'),ctx);
const app=fs.readFileSync(new URL('app.js',root),'utf8'),model=vm.createContext({fmt:String});
vm.runInContext(app.slice(app.indexOf('  function coef(avg)'),app.indexOf('  /* ---------- Rozvrh')),model);
const base={c1:1,p1:25,c25:5,p25:91,c69:0,p69:0,c1big:1,s3:7,s45:0,sd45:0,hn:0,jaz:0,obecPct:null,now:154.8};
const state={schoolKey:'ZŠ a MŠ, Dobšice|Dobšice|Brněnská 52',dataYear:2026,nowIncludesClub:false,nowMode:'data',source:{kind:'school'},touched:[],assumedCounts:['s45']};
const prepare=(inputs,st=state)=>ctx.window.SkolniBalicek.prepare({inputs,state:st,calculate:model.phamax});
for(const s45 of [0,1,2]){
  const view=prepare({...base,s45},{...state,assumedCounts:[]});
  assert.equal(view.low,75.5);assert.equal(view.high,123.5);
  assert.equal('s45' in view,false);assert.equal('inputs' in view,false);
}
const three=prepare({...base,s45:3},{...state,assumedCounts:[]});assert.equal(three.low,147.5);assert.equal(three.high,147.5);
const ranges=[];
for(const hn of [0,1,2])for(const jaz of [0,1,2]){
  const v=prepare({...base,hn,jaz},{...state,touched:['hn','jaz']});ranges.push(JSON.stringify([v.low,v.high]));
}
assert.equal(new Set(ranges).size,1);
const edit=prepare({...base,now:200.5,hn:5,jaz:4},{...state,nowMode:'user',touched:['hn','jaz']});
assert.equal(edit.now,200.5);assert.equal(edit.low,89.5);assert.equal(edit.high,137.5);assert.ok(edit.unknown.some(x=>x.includes('obci')));
assert.throws(()=>prepare(base,{...state,schoolKey:null}));assert.throws(()=>prepare(base,{...state,nowMode:'reference'}));
assert.throws(()=>prepare({...base,c1:.5}));assert.throws(()=>prepare({...base,obecPct:0}));assert.equal(prepare({...base,s3:null}).low,null);
const small={...base,c1:0,p1:0,c25:1,p25:10,c1big:0,s3:null};
assert.equal(prepare(small).low,0);assert.equal(prepare(small).high,48);
const html=ctx.window.SkolniBalicek.posterHTML(prepare(base));assert.ok(html.includes('75,5–123,5'));assert.ok(html.includes('Jaká data nemáme k dispozici'));assert.ok(!html.includes('Počet dětí se 4.'));
const malicious=prepare(base,{...state,schoolKey:'<img src=x onerror=alert(1)>|obec|ulice'});
assert.ok(!ctx.window.SkolniBalicek.posterHTML(malicious).includes('<img src=x'));
assert.equal(prepare(base).callUrl,'https://portal.gov.cz/e-petice/2318-asistenti-pedagoga-tam-kde-je-deti-potrebuji');
console.log('OK: veřejná ochrana PO4/5 a malých HN/jazykových skupin, ruční změny, neznámé vstupy, rozsah ZŠ, validace a bezpečné HTML.');
