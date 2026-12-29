/* Příprava zprávy pouze v prohlížeči. Bez serverového zápisu a bez odesílání. */
(() => {
  'use strict';
  const VERSION='skoly-20261229-v1';
  const demands=[
    ['Potřebnou podporu každému dítěti.','Podpora musí odpovídat potřebám dítěte ve všech ročnících, ve výuce i v družině. Pokud běžný výpočet nestačí nebo se potřeby změní během školního roku, stát musí podle jasných pravidel financovat dodatečnou podporu.'],
    ['Spravedlivé financování malých škol a malotřídek.','Výpočet musí zohledňovat skutečné potřeby dětí i výuku spojených ročníků. Nízký počet žáků ani nízká průměrná naplněnost tříd nesmějí samy o sobě vyloučit financování potřebné podpory.'],
    ['Pravidla a dopady známé předem.','Před schválením změny zveřejnit pravidla a doložit, že podle nich školy dokážou potřebnou podporu zajistit. Rodiče musí znát podmínky před začátkem zápisů. Školy a zřizovatelé je musí znát včas, aby mohli plánovat. Sledovat dopady na děti i výuku a napravovat zjištěné nedostatky.'],
    ['Odklad a postupný přechod.','Změnu financování odložit, aby se školy i rodiče mohli včas připravit. Před jejím zavedením zajistit uvedené podmínky a peníze na zachování potřebné podpory bez přerušení. Samotný odklad neřeší nedostatky navrženého financování.']
  ];
  const box=document.getElementById('school-demands');
  demands.forEach(([title,text],i)=>{const d=document.createElement('div');d.className='demands-item';const h=document.createElement('h3');h.textContent=(i+1)+'. '+title;const p=document.createElement('p');p.textContent=text;d.append(h,p);box.append(d);});
  const form=document.getElementById('school-support-form');
  const key=new URLSearchParams(location.search).get('skola');
  if(key){const [school,town]=key.split('|');form.elements.school.value=school?.slice(0,250)||'';form.elements.town.value=town?.slice(0,120)||'';}
  let latest='';
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));
    const subject='Připojení školy k výzvě: '+data.school;
    latest=`Dobrý den,\n\nškola ${data.school}, IČO ${data.ico}, obec ${data.town}, se připojuje ke čtyřem požadavkům výzvy Asistenti pedagoga tam, kde je děti potřebují, v tomto znění (verze ${VERSION}):\n\n${demands.map(([title,text],i)=>(i+1)+'. '+title+'\n'+text).join('\n\n')}\n\nSouhlasíme se zveřejněním názvu školy, obce${data.website?' a webu '+data.website:''} mezi školami podporujícími tuto výzvu. Jde o stanovisko školy jako instituce. Osobní jméno a e-mail níže slouží k domluvě a nejsou souhlasem s jejich veřejným uvedením.\n\nZa školu jedná:\n${data.person}\nFunkce: ${data.role}\nŠkolní e-mail: ${data.email}\n\nDatum přípravy žádosti: ${new Date().toLocaleDateString('cs-CZ')}\nText požadavků: https://spolecneveskole.cz/navrh-epetice.html\nVerze institucionálního připojení: ${VERSION}\n\nDěkujeme.`;
    document.getElementById('school-request-text').value=latest;
    document.getElementById('school-request-subject').textContent='Předmět: '+subject;
    document.getElementById('school-request-mailto').href='mailto:info@spolecneveskole.cz?'+new URLSearchParams({subject,body:latest}).toString().replace(/\+/g,'%20');
    const out=document.getElementById('school-request');out.hidden=false;out.scrollIntoView({block:'start',behavior:'smooth'});
  });
  document.getElementById('school-request-copy').addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(latest);document.getElementById('school-request-status').textContent='Text je zkopírovaný. Nic nebylo odesláno.';}
    catch(_){document.getElementById('school-request-text').select();document.getElementById('school-request-status').textContent='Text můžete zkopírovat z označeného pole.';}
  });
  document.getElementById('school-request-download').addEventListener('click',()=>{
    if(!latest)return;const url=URL.createObjectURL(new Blob([latest],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='pripojeni-skoly-k-vyzve.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
})();
