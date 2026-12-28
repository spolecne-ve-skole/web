// Kontrola fyzických omezení všech scénářů: místa, ročníky, počty dětí a vzdálenosti.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const data=JSON.parse(readFileSync(new URL('../web/mapa-skol-data.json',import.meta.url)));
const {sites,scenarios}=data;
for(const s of sites) {
  assert(Number.isInteger(s.enrolled)&&s.enrolled>=0);
  assert(s.capacity===null||Number.isInteger(s.capacity));
  assert.equal(s.reserve,s.capacity===null?null:Math.max(0,s.capacity-s.enrolled));
}
assert.equal(data.pupilsDate,'2026-09-30');
assert.equal(Object.keys(scenarios).length,36);
assert.equal(scenarios['under15-all-10-100'].stats.pupils,62688);
let flowCount=0;
for(const [key,model] of Object.entries(scenarios)) {
  const [scenario,scope,radius,fraction]=key.split('-');
  const upperOnly=scenario==='under15Upper';
  const moving=s=>upperOnly?Object.entries(s.grades).filter(([g])=>Number(g)>=6&&Number(g)<=9).reduce((n,[,pupils])=>n+pupils,0):s.pupils;
  const closing=s=>s.regular&&s[scenario]&&(scope==='all'||s.public);
  const sources=sites.map((s,i)=>closing(s)&&s.pupils?i:null).filter(i=>i!=null);
  const byOrigin=new Map(),byDestination=new Map();let total=0;
  for(const [a,b,g,n,km] of model.flows) {
    const s=sites[a],t=sites[b];
    assert(closing(s),`${key}: zdroj není ve scénáři`);
    assert(!closing(t),`${key}: příjemce se také zavírá`);
    assert(t.regular&&(scope==='all'||t.public));
    assert(s.gps&&t.gps);
    if(upperOnly)assert(g>=6&&g<=9,`${key}: přesouvá se první stupeň nebo neurčený ročník`);
    assert(s.grades[g]&&t.grades[g],`${key}: nevyučovaný ročník`);
    assert(Number.isInteger(n)&&n>0);
    assert(km>=0&&km<=Number(radius)+0.0001);
    const rad=x=>x*Math.PI/180;
    const dlat=rad(t.gps[0]-s.gps[0]),dlon=rad(t.gps[1]-s.gps[1]);
    const actual=6371.0088*2*Math.asin(Math.sqrt(Math.sin(dlat/2)**2+Math.cos(rad(s.gps[0]))*Math.cos(rad(t.gps[0]))*Math.sin(dlon/2)**2));
    assert(Math.abs(actual-km)<0.0001);
    const origin=a+'-'+g;byOrigin.set(origin,(byOrigin.get(origin)||0)+n);
    byDestination.set(t.izo,(byDestination.get(t.izo)||0)+n);total+=n;flowCount++;
  }
  for(const [izo,n] of byDestination) {
    const destination=sites.find(s=>s.izo===izo);
    assert(destination.reserve!==null);
    assert(n<=Math.floor(destination.reserve*Number(fraction)/100),`${key}: přečerpaná kapacita IZO ${izo}`);
    assert(destination.enrolled+n<=destination.capacity,`${key}: výsledná obsazenost překračuje kapacitu IZO ${izo}`);
  }
  for(const i of sources) {
    const s=sites[i];let assigned=0;
    for(const [g,n] of Object.entries(s.grades)) {
      const a=byOrigin.get(i+'-'+g)||0;assert(a<=n);assigned+=a;
    }
    assert.equal(assigned+(model.unplaced[i]||0),moving(s),`${key}: ztracení žáci`);
  }
  assert.equal(total,model.stats.assigned);
  assert.equal(sources.reduce((sum,i)=>sum+moving(sites[i]),0),model.stats.pupils);
  assert.equal(total+Object.values(model.unplaced).reduce((a,b)=>a+b,0),model.stats.pupils);
  if(Number(radius)>5)assert(total>=scenarios[`${scenario}-${scope}-${Number(radius)===10?5:10}-${fraction}`].stats.assigned);
  if(fraction==='100')assert(total>=scenarios[`${scenario}-${scope}-${radius}-50`].stats.assigned);
}
assert.equal(scenarios['under15Upper-public-10-100'].stats.pupils,8579);
assert.equal(scenarios['under15Upper-all-10-100'].stats.pupils,13683);
assert(sites.filter(s=>s.under15&&s.upperPupils===0).every(s=>!s.under15Upper));
assert.equal(scenarios['under15-public-10-100'].stats.pupils,47573);
assert.equal(scenarios['under15-public-10-100'].stats.schools,945);
console.log(`Ověřeno ${Object.keys(scenarios).length} scénářů a ${flowCount} přesunů po ročnících. Kapacity, bilance, ročníky a vzdálenosti v pořádku.`);
