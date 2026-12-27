// Regrese po revizi: neznámé údaje, hranice, jednotky a shoda scénářů JS/Python.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const app = fs.readFileSync(new URL('../web/app.js', import.meta.url), 'utf8');
const ctx = vm.createContext({fmt: String});
vm.runInContext(app.slice(app.indexOf('  function coef(avg)'), app.indexOf('  /* ---------- Rozvrh')), ctx);
const base = {c1:0,p1:0,c25:1,p25:20,c69:0,p69:0,c1big:0,s3:5,s45:0,sd45:0,hn:0,jaz:0};
assert.equal(ctx.phamax(base).total,29.5);
assert.equal(ctx.phamax({...base,s45:1}).total,53.5);
assert.equal(ctx.phamax({...base,s45:null}).total,null);
assert.equal(ctx.phamax({...base,s3:null}).total,null);
assert.equal(ctx.phamax({...base,p25:14,s3:null}).total,0); // PO3 se pod 15 neuplatňuje
assert.equal(ctx.phamax({...base,p25:14,s45:null}).total,null);
assert.equal(ctx.phamax({...base,p25:14,s45:1,sd45:1}).total,32);
for (const [avg,k] of [[14.99,0],[15,.8],[18,.8],[18.01,1],[24,1],[24.01,1.1],[27,1.1],[27.01,1.2]]) assert.equal(ctx.coef(avg),k);
const hn=ctx.phamax({...base,c25:5,p25:100,s3:10,hn:12,jaz:10});
assert.equal(hn.rows[3].h,45);assert.equal(hn.rows[6].h,22);assert.equal(hn.rows[7].h,9);
// Volitelná obec: stejný výchozí výpočet, koncentrační krácení a meze zadání.
const social={...base,c25:5,p25:100,s3:10,s45:1,sd45:1,hn:8,jaz:10};
assert.equal(ctx.phamax(social).total,130.5);
assert.equal(ctx.phamax({...social,obecPct:null}).total,130.5);
const concentrated=ctx.phamax({...social,obecPct:2});
assert.equal(concentrated.total,96);
assert.equal(concentrated.reduction.kind,'concentration');
assert.equal(concentrated.rows[3].h,25); // PO3 nejvýše na polovinu
assert.equal(concentrated.rows[4].h,24); // PO4/5 beze změny
assert.equal(concentrated.rows[5].h,8);
assert.equal(concentrated.rows[6].h,11.5);
assert.equal(concentrated.rows[7].h,5);
assert.equal(ctx.phamax({...social,hn:12,obecPct:20}).total,130.5); // přísnější nominální
assert.equal(ctx.phamax({...social,hn:12,obecPct:2}).total,100); // oba mechanismy aktivní, bez sčítání
assert.equal(ctx.phamax({...social,hn:0,obecPct:2}).total,114.5);
assert.equal(ctx.phamax({...social,hn:3.5,obecPct:2}).total,121.5); // přesně na hranici 3,5 %
assert.equal(ctx.phamax({...social,hn:4,obecPct:2,s3:null}).total,null);
const small=ctx.phamax({...social,c25:1,p25:14,obecPct:2,s3:null});
assert.equal(small.total,32); // koncentrace nekrátí výjimku PO4/5
for(const obecPct of [0,-1,100.1,NaN,Infinity]) assert.equal(ctx.phamax({...social,obecPct}).total,null);
assert.equal(ctx.phamax({...social,obecPct:100}).total,130.5);
assert.ok(Number.isFinite(ctx.phamax({...social,obecPct:0.0001}).total));
const first={...base,c1:1,p1:10,c25:0,p25:0,s3:0};
assert.equal(ctx.phamax({...first,p1:40,c1:2,c1big:null}).total,null);
assert.equal(ctx.phamax(first,{liftTo15:true}).total,0); // žádní domyšlení prvňáci
assert.equal(ctx.phamax({...first,p1:15,c1big:1},{liftTo15:true}).total,18);
assert.equal(ctx.phamax({...base,s3:null,p25:14},{liftTo15:true}).total,null);
// Stejné skutečné třídy a PO do obou implementací, včetně původně rozdílných prvních tříd.
const schools=[];
for (const n of [10,14,15,18,19,24,25,27,28]) for (const grade of [1,2,6]) {
 schools.push({classes:[{g:grade,p:n,g1:grade===1?n:0}],po:[0,0,0,5,1,0]});
}
const py=spawnSync('python3',['-c', `import ast,json,sys
source=open(sys.argv[1]).read()
module=ast.parse(source)
functions=ast.Module(body=[n for n in module.body if isinstance(n,ast.FunctionDef) and n.name in ('coef','phamax')],type_ignores=[])
ns={};exec(compile(functions,'skoly.py','exec'),ns)
print(json.dumps([[ns['phamax'](s,lift)[0] for lift in [False,True]] for s in json.load(sys.stdin)]))
`,new URL('skoly.py',import.meta.url).pathname],{input:JSON.stringify(schools),encoding:'utf8'});
assert.equal(py.status,0,py.stderr);
const expected=JSON.parse(py.stdout);
schools.forEach((s,n)=>{
 const cl=s.classes[0], i={...base,c25:0,p25:0,s45:1};
 const suffix=cl.g===1?'1':cl.g<=5?'25':'69';i['c'+suffix]=1;i['p'+suffix]=cl.p;i.c1big=cl.g===1&&cl.p>=15?1:0;
 for(const [ix,liftTo15] of [false,true].entries()) assert.equal(ctx.phamax(i,{liftTo15}).total,expected[n][ix]);
});
console.log('OK: neznámé hodnoty, explicitní nula, hranice, HN včetně koncentrace obce a 54 shod scénářů JS/Python.');
// Hranice: celé školy, neznámé PO a jednotlivé koeficienty.
assert.match(ctx.thresholdNotices({...base,p25:14})[0],/chybí 1 žák/);
assert.match(ctx.thresholdNotices({...base,p25:15})[0],/úbytku 1 žáka/);
assert.match(ctx.thresholdNotices({...base,p25:15,s3:null})[0],/neznámý počet hodin/);
assert.equal(ctx.thresholdNotices({...base,c25:0,p25:0}).length,0);
assert.ok(ctx.thresholdNotices({...base,p25:18}).some(s=>s.includes('o +1')));
assert.ok(ctx.thresholdNotices({...base,p25:25}).some(s=>s.includes('o −1')));
// Soubor musí zachovat neznámé hodnoty i značky předpokladů, nepřijmout jinou verzi/model.
const saved={format:'spolecneveskole-kalkulacka',version:1,model:'RIA-354-20261221',inputs:Object.fromEntries(['c1','p1','c25','p25','c69','p69','s3','s45','sd45','hn','jaz','obecPct','now','c1big'].map(id=>[id,''])),state:{source:{kind:'school',name:'Zkušební škola'},schoolKey:'škola|obec|ulice',estimate:'',c1big:null,typeNow:null,schoolNow:null,nowMode:'unknown',typeAdjusted:false,clubHidden:true,nowIncludesClub:true,hasClub:true,assumedCounts:['s45'],touched:['sd45']}};
const roundtrip=ctx.parseSavedCalculation(JSON.stringify(saved));
assert.equal(JSON.stringify(roundtrip),JSON.stringify(saved));
for(const bad of [{...saved,version:2},{...saved,model:'jiný'},{...saved,inputs:{...saved.inputs,c1:'<script>'}},{...saved,state:{...saved.state,source:{kind:'type',name:'Chybná',id:'neexistuje'}}},{...saved,state:{...saved.state,touched:'bad'}}]) assert.throws(()=>ctx.parseSavedCalculation(JSON.stringify(bad)));
console.log('OK: hranice naplněnosti a validace souboru včetně zachování neznámých údajů.');
assert.equal(ctx.fteToHours('4,75'),171);
assert.equal(ctx.fteToHours('4.75'),171);
assert.equal(ctx.fteToHours('0'),0);
assert.equal(ctx.fteToHours(''),null);
for(const value of ['-1','abc','4,5,6']) assert.ok(Number.isNaN(ctx.fteToHours(value)));
assert.equal(ctx.parseSavedCalculation(JSON.stringify({...saved,state:{...saved.state,nowUnit:'fte'}})).state.nowUnit,'fte');
assert.throws(()=>ctx.parseSavedCalculation(JSON.stringify({...saved,state:{...saved.state,nowUnit:'invalid'}})));
console.log('OK: vstup úvazků, desetinná čárka a zpětná kompatibilita uložených souborů.');

// Všechna ředitelství musí mít stejný rozsah školních hodin bez ohledu na údaj o družině.
const dataset = vm.runInNewContext(fs.readFileSync(new URL('../web/skoly.js', import.meta.url), 'utf8') + '\nSKOLY');
const children = vm.runInNewContext(fs.readFileSync(new URL('../web/deti-data.js', import.meta.url), 'utf8') + '\nDETI');
assert.equal(new Set(dataset.map(s=>[s[14],s[0],s[1]].join('|'))).size,dataset.length);
assert.equal(dataset.reduce((n,s)=>n+s[4]+s[6]+s[8],0),children.bezne.zaci);
assert.equal(dataset.reduce((n,s)=>n+s[3]+s[5]+s[7],0),children.bezne.tridy);
assert.equal(dataset.reduce((n,s)=>n+s[10],0),children.bezne.po[2]);
for (const s of dataset) {
  assert.ok(s[12]>=0 && Number.isFinite(s[12]));
  for(const n of [s[11],s[15]]) assert.ok(n===null || (Number.isInteger(n) && n>=3));
  assert.equal(typeof s[16],'boolean');
  if(!s[16]) assert.equal(s[15],null);
  const input={...base,c1:s[3],p1:s[4],c25:s[5],p25:s[6],c69:s[7],p69:s[8],c1big:s[9],s3:s[10],s45:s[11]??0,sd45:s[15]??0};
  const low=ctx.phamax(input), high=ctx.phamax({...input,s45:s[11]??2,sd45:s[15]??(s[16]?2:0)});
  assert.ok(Number.isFinite(low.total));
  assert.ok(Math.abs((high.total-high.sdHours)-(low.total-low.sdHours)-(s[11]===null?48:0))<1e-8);
  assert.equal(high.sdHours-low.sdHours,s[16] && s[15]===null?16:0);
}
const current={...saved,state:{...saved.state,dataYear:2026,clubSource:"2025",nowIncludesClub:false}};
assert.equal(ctx.parseSavedCalculation(JSON.stringify(current)).state.clubSource,"2025");
for(const change of [{dataYear:2024},{nowIncludesClub:true},{clubSource:"2026"}]) {
  assert.throws(()=>ctx.parseSavedCalculation(JSON.stringify({...current,state:{...current.state,...change}})));
}
console.log('OK: počty tříd, žáků a PO3, školní a družinová rozmezí pro',dataset.length,'ředitelství.');
