"""Statický obrázek: python mapa-obrazek.py mapa-skol-data.json obrazek.png"""
import json,sys
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
from matplotlib.collections import LineCollection
x=json.loads(Path(sys.argv[1]).read_text());s=x['sites'];model=x['scenarios']['under15-public-10-100'];st=model['stats']
fmt=lambda n:f'{n:,}'.replace(',',' ')
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'axes.spines.top':False,'axes.spines.right':False})
fig=plt.figure(figsize=(16,10),facecolor='#f4f6fa');blue='#1f2d7a';red='#b8102b';muted='#535a72'
fig.text(.045,.94,'Kam by děti šly, kdyby jejich škola zavřela?',fontsize=25,fontweight='bold',color=blue)
fig.text(.045,.902,'Jak by vypadal přesun žáků z veřejných ZŠ s průměrem pod 15 žáků na třídu? Model pro září 2026.',fontsize=13,color=muted)
for left,n,label,c in [(.045,fmt(st['pupils']),'dětí k přesunu',blue),(.31,fmt(st['schools']),'škol v tomto scénáři',blue),(.57,fmt(st['unplaced']),'bez místa do 10 km vzdušně',red)]:
 fig.text(left,.826,n,fontsize=33,fontweight='bold',color=c);fig.text(left,.792,label,fontsize=12,color=muted)
ax=fig.add_axes([.035,.255,.68,.49]);ax.set_facecolor('#f4f6fa')
for feature in x['borders']['features']:
 g=feature['geometry'];parts=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
 for polygon in parts:ax.add_patch(Polygon(polygon[0],facecolor='white',edgecolor='#aab5cd',linewidth=.65))
lines=[]
for a,b,_,_,_ in model['flows']:
 if s[a]['gps'] and s[b]['gps']:lines.append([s[a]['gps'][::-1],s[b]['gps'][::-1]])
ax.add_collection(LineCollection(lines,colors=red,linewidths=.2,alpha=.09,zorder=2))
for regular,closing,c,size,label in [(False,False,'#a4aab7',5,'Speciální ZŠ'),(True,False,blue,4,'Ostatní běžné ZŠ'),(True,True,red,12,'Školy vybrané k přesunu')]:
 pts=[p for p in s if p['gps'] and p['regular']==regular and (p['under15'] and p['public'])==closing]
 if pts:ax.scatter([p['gps'][1] for p in pts],[p['gps'][0] for p in pts],s=size,c=c,edgecolors='white',linewidths=.25,zorder=3 if not closing else 4,label=label)
ax.set_aspect(1/.65);ax.set_xlim(11.9,18.95);ax.set_ylim(48.45,51.15);ax.axis('off');ax.legend(loc='lower left',bbox_to_anchor=(0,-.12),frameon=False,ncol=3,fontsize=10)
b=fig.add_axes([.755,.34,.21,.33]);radii=[5,10,20];vals=[x['scenarios'][f'under15-public-{r}-100']['stats']['unplaced'] for r in radii]
b.barh(['Do 5 km','Do 10 km','Do 20 km'],vals,color=red,height=.48);b.invert_yaxis();b.set_xlim(0,max(vals)*1.3);b.set_xticks([])
for k,v in enumerate(vals):b.text(v+max(vals)*.03,k,fmt(v),va='center',color=red,fontweight='bold',fontsize=12)
b.set_title('Kolik dětí model\nneumístí v okruhu?',loc='left',color=blue,fontweight='bold',fontsize=14,pad=20)
for spine in b.spines.values():spine.set_visible(False)
b.set_facecolor('#f4f6fa');b.tick_params(left=False)
fig.text(.755,.275,f"Plná rejstříková rezerva.\nU {fmt(st['missingGpsPupils'])} dětí chybí poloha školy.\nPatří mezi neumístěné.",fontsize=10,color=muted,linespacing=1.5)
fig.text(.045,.16,'Vzdálenost mezi školami je vzdušná. Není to skutečné dojíždění z bydliště.',fontsize=13,fontweight='bold',color=red)
fig.text(.045,.115,'Kapacita se čerpá společně, každé místo jen jednou. Model zohledňuje vyučované ročníky.\nNeověřuje aktuální volná místa, učitele, podporu, družinu ani autobusové spoje.',fontsize=11,color=muted,linespacing=1.5)
fig.text(.045,.047,'Společně ve škole · Vlastní model · MŠMT: žáci 30. 9. 2026, kapacity 18. 12. 2026 · ČÚZK / RÚIAN\nInteraktivní mapa: spolecneveskole.cz/fakta/male-skoly.html',fontsize=10,color=muted,linespacing=1.5)
fig.savefig(sys.argv[2],dpi=150,facecolor=fig.get_facecolor());print(sys.argv[2])
