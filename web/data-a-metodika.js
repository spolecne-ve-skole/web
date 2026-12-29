(() => {
  const byId = id => document.getElementById(id);
  const regions = Object.entries(SIZE_REGIONS);
  const select = byId('kraj');
  const summary = byId('souhrn');
  const columns = [
    ['schools', 'ředitelství s průměrem pod 15 žáků na třídu'],
    ['pupils', 'žáků v jejich běžných třídách'],
    ['s3', 'žáků z této skupiny se třetím stupněm podpory'],
    ['zeroWithApNow', 'ředitelství s asistentem, kterým by v modelu vyšlo pro výuku nula hodin']
  ];

  function showRegion() {
    const data = SIZE_REGIONS[select.value].under15_2026;
    summary.replaceChildren(...columns.map(([key, label]) => {
      const row = document.createElement('div');
      const count = document.createElement('dt');
      const description = document.createElement('dd');
      count.textContent = data[key].toLocaleString('cs-CZ');
      description.textContent = label;
      row.append(count, description);
      return row;
    }));
    const map = new URL(byId('mapa').href);
    map.searchParams.set('region', select.value);
    byId('mapa').href = map.href;
  }

  for (const [id, region] of regions) select.add(new Option(region.name, id));
  select.addEventListener('change', showRegion);
  byId('volba').hidden = false;
  showRegion();

  // Stejný výběr jako v souhrnu, bez jednotlivých škol a chráněných hodnot.
  const rows = [
    ['Oblast', 'Stav', 'Ředitelství pod 15', 'Žáci v běžných třídách',
      'Z toho žáci se třetím stupněm', 'Ředitelství s úvazkem AP a nulou ve školní části modelu'],
    ...regions.map(([, region]) => [
      region.name, '2026-09-30', ...columns.map(([key]) => region.under15_2026[key])
    ])
  ];
  const csv = rows.map(row => row.join(';')).join('\r\n');
  byId('csv').href = URL.createObjectURL(new Blob(['\ufeff', csv], {type: 'text/csv;charset=utf-8'}));
  byId('csv').hidden = false;

  for (const panel of document.querySelectorAll('.faq details')) {
    const link = document.createElement('a');
    link.href = '#' + panel.id;
    link.className = 'linkto';
    link.textContent = 'Odkaz na tuto odpověď';
    link.setAttribute('aria-label', 'Odkaz na odpověď – ' + panel.querySelector('summary').textContent);
    panel.append(link);
  }

  function expandAnswer() {
    const panel = byId(location.hash.slice(1));
    if (panel?.tagName !== 'DETAILS') return;
    panel.open = true;
    panel.scrollIntoView();
  }
  window.addEventListener('hashchange', expandAnswer);
  expandAnswer();
})();
