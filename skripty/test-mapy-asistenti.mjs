import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const Impact=createRequire(import.meta.url)('../web/mapa-asistenti.js');
const map=JSON.parse(readFileSync(new URL('../web/mapa-skol-data.json',import.meta.url)));
const impact=JSON.parse(readFileSync(new URL('../web/mapa-asistenti-data.json',import.meta.url)));
assert.equal(impact.pupilsDate,map.pupilsDate);
const reds=new Set(map.sites.filter(s=>s.regular&&s.under15&&s.pupils).map(s=>s.red));
assert.equal(reds.size,1173);assert.deepEqual(new Set(Object.keys(impact.schools)),reds);
for(const r of Object.values(impact.schools)){
  assert.deepEqual(Object.keys(r).sort(),['nowHours','proposedHours']);
  assert(r.nowHours===null||r.nowHours>=0);
  assert(r.proposedHours===null||(r.proposedHours>=72&&r.proposedHours%24===0));
}
// Porovnáme i veřejné profily kalkulačky včetně ochrany malých počtů.
const profiles=vm.runInNewContext(readFileSync(new URL('../web/skoly.js',import.meta.url),'utf8')+';SKOLY');
const schools=profiles.filter(s=>s[4]+s[6]+s[8]<15*(s[3]+s[5]+s[7]));
assert.equal(schools.length,reds.size);
const calcHours=Array.from(schools,s=>JSON.stringify([s[12],s[11]==null?null:24*s[11]])).sort();
assert.deepEqual(calcHours,Object.values(impact.schools).map(s=>JSON.stringify([s.nowHours,s.proposedHours])).sort());
const hidden={nowHours:null,proposedHours:null};
assert.equal(Impact.values(hidden).now,null);assert.equal(Impact.values(hidden).proposed,null);
assert.equal(Impact.calculate(null,0),null);assert.equal(Impact.calculate(0,null),null);
assert.equal(Impact.values(hidden,{now:'',count:''}).proposed,null);
assert.equal(Impact.values(hidden,{now:72,count:1.5}).proposed,null);
assert.equal(Impact.values(hidden,{now:72,count:-1}).proposed,null);
assert.equal(Impact.values(hidden,{now:72,count:0}).proposed,0);
assert.equal(Impact.calculate(72,24).difference,-48);
assert(Math.abs(Impact.calculate(72,24).percent+66.6666667)<1e-6);
assert.equal(Impact.calculate(0,24).percent,null);
assert(Impact.result({nowHours:180,proposedHours:null}).includes('132–180'));
assert(!Impact.result(hidden).includes('Pokles o'));
for(const scope of ['all','public'])for(const [region,total] of Object.entries(impact.totals[scope])){
  const sites=map.sites.filter(s=>s.regular&&s.under15&&s.pupils&&(scope==='all'||s.public)&&(region==='CZ'||s.region===region));
  assert.equal(total.schools,new Set(sites.map(s=>s.red)).size);
  assert.equal(total.pupils,sites.reduce((n,s)=>n+s.pupils,0));
}
assert.equal(impact.totals.all.CZ.nowHours,76719.6);
assert.equal(impact.totals.all.CZ.proposedHours,10680);
console.log('Dopady na asistenty: 1 173 škol včetně prvních stupňů, agregace bez duplicit, skryté hodnoty nejsou nuly, ruční výpočet a rozmezí ověřeny.');
