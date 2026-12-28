// Agregace krajů musí sedět na ČR a na již ověřený jihomoravský pilot.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../web/kraje-data.js',import.meta.url),'utf8')+'\nglobalThis.data = SIZE_REGIONS;',context);
const data=context.data,regions=Object.entries(data).filter(([k])=>k!=='CZ');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
assert.equal(regions.length,14);
assert.equal(Object.keys(data).length,15);
const totals=JSON.parse(fs.readFileSync(new URL('../web/mapa-asistenti-data.json',import.meta.url))).totals.all;
for(const [key,r] of Object.entries(data)){
 assert.deepEqual(Object.keys(r).sort(),['bands','name','under15_2026']);
 assert.equal(r.bands.length,6);
 for(const b of r.bands){
  assert.ok(b.n>=0&&b.now>=0&&b.nov>=0);assert.ok(b.under15<=b.n);
  close(b.now,b.schoolNow+b.clubNow);close(b.nov,b.schoolNov+b.clubNov);
 }
 const current=r.under15_2026;
 assert.equal(current.schools,totals[key].schools);
 assert.equal(current.pupils,totals[key].pupils);
 close(current.apNow*36,totals[key].nowHours);
 close(current.apNov*32,totals[key].proposedHours);
}
for(let band=0;band<6;band++)for(const key of ['n','under15','now','nov','schoolNow','schoolNov','clubNow','clubNov'])close(regions.reduce((s,[,r])=>s+r.bands[band][key],0),data.CZ.bands[band][key]);
for(const key of Object.keys(data.CZ.under15_2026))close(regions.reduce((s,[,r])=>s+r.under15_2026[key],0),data.CZ.under15_2026[key]);
const jmk=data.CZ064;
assert.equal(jmk.bands.reduce((s,b)=>s+b.n,0),473);
// Nezávislý pilot ověřil původní složku ze školních výkazů, bez přidané družiny.
close(jmk.bands.reduce((s,b)=>s+b.schoolNow,0)*36,77142.4992);
close(jmk.bands.reduce((s,b)=>s+b.schoolNov,0)*32,57108.2);
assert.equal(jmk.bands.reduce((s,b)=>s+b.under15,0),137);
assert.equal(data.CZ.bands.reduce((s,b)=>s+b.under15,0),1174);
assert.equal(data.CZ.under15_2026.schools,1173);
assert.equal(data.CZ.under15_2026.s3,4281);
assert.equal(data.CZ.under15_2026.zeroWithApNow,693);
assert.equal(data.CZ.bands.reduce((s,b)=>s+b.n,0),3966);
close(data.CZ.bands.reduce((s,b)=>s+b.clubNow,0),19);
close(data.CZ.bands.reduce((s,b)=>s+b.clubNov,0)*32,1211*8);
console.log('OK: 14 krajů, šest pásem, shoda s ČR a jihomoravským pilotem.');
