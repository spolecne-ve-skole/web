/* Jednokrokové okolí společných přijímajících škol; bez změny modelových přesunů. */
const SchoolNetwork = (() => {
  function build(sites, flows, selected) {
    if(selected==null)return {connections:flows,nodes:[],receivers:[],peers:[],groups:[]};
    const chosen=sites[selected];
    const outgoing=flows.filter(e=>e[0]===selected);
    const izos=new Set(outgoing.map(e=>sites[e[1]].izo));
    if(!izos.size&&flows.some(e=>sites[e[1]].izo===chosen.izo))izos.add(chosen.izo);
    const connections=flows.filter(e=>izos.has(sites[e[1]].izo));
    const nodes=new Set([selected]),receivers=new Set(),peers=new Set(),groups=new Map();
    for(const edge of connections) {
      const [a,b,,n]=edge,izo=sites[b].izo;
      nodes.add(a);nodes.add(b);receivers.add(b);if(a!==selected)peers.add(a);
      if(!groups.has(izo))groups.set(izo,{izo,representative:b,targets:new Set(),sources:new Map(),total:0,selectedPupils:0});
      const group=groups.get(izo);group.targets.add(b);group.total+=n;
      group.sources.set(a,(group.sources.get(a)||0)+n);
      if(a===selected){group.selectedPupils+=n;group.representative=b;}
    }
    return {connections,nodes:[...nodes],receivers:[...receivers],peers:[...peers],groups:[...groups.values()].map(g=>({...g,targets:[...g.targets],sources:[...g.sources].map(([index,pupils])=>({index,pupils})).sort((a,b)=>Number(b.index===selected)-Number(a.index===selected)||sites[a.index].town.localeCompare(sites[b.index].town,'cs'))}))};
  }
  return {build};
})();
if(typeof module!=='undefined')module.exports=SchoolNetwork;
