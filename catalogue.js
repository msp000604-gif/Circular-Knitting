'use strict';

const studio = byId('studio');
const catalogue = byId('parts');
const search = byId('partSearch');
const category = byId('category');
const printMode = byId('printMode');
const buyMode = byId('buyMode');
const results = byId('results');
const groups = [...new Set(purchases.map(part => part.category))];
let printing = false;

for (const name of groups) category.add(new Option(name, name));

function updatePage() {
  const legacy = {onderdelen:'parts', ontwerp:'design', instellingen:'settings'};
  const hash = location.hash.slice(1);
  const section = Object.hasOwn(legacy,hash) ? legacy[hash] : hash;
  if (hash !== section) {
    history.replaceState(null, '', '#' + section);
    byId(section)?.scrollIntoView();
  }
  const showingParts = section === 'parts';
  const pageChanged = studio.hidden !== showingParts;
  studio.hidden = showingParts;
  catalogue.hidden = !showingParts;
  document.title = showingParts ? 'StitchLab — Parts' : 'StitchLab — Knitting Pattern Studio';
  for (const link of document.querySelectorAll('.topnav a')) {
    const active = link.hash === '#' + (section || 'design');
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (pageChanged) {
    window.scrollTo({top: 0, behavior: 'instant'});
    if (showingParts) catalogue.querySelector('h1').focus({preventScroll:true});
    else if (['settings', 'export'].includes(section)) byId(section).scrollIntoView();
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

const stores = {
  'waveshare.com': 'Waveshare', 'arduino.cc': 'Arduino', 'opencircuit.be': 'Opencircuit',
  'opencircuit.shop': 'Opencircuit', 'hubo.be': 'Hubo', 'dhz-proshop.be': 'DHZ-Proshop',
  '3djake.be': '3DJake', 'fabory.com': 'Fabory', 'schroevengroothandel.nl': 'Schroevengroothandel',
  'intergard.eu': 'Intergard', 'inexal.be': 'Inexal', 'conrad.be': 'Conrad', 'veritas.be': 'Veritas'
};

function productLink(item) {
  if (!item.url) return element('span', item.id === 'EL-004' ? 'UAntwerpen' : 'Your machine', 'destination');
  const domain = new URL(item.url).hostname.split('.').slice(-2).join('.');
  const store = stores[domain] || domain;
  const link = element('a', store + ' ↗', 'destination');
  link.href = item.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', item.name + ' at ' + store + ' (opens in a new tab)');
  return link;
}

const repository = 'msp000604-gif/Circular-Knitting';
const treeURL = 'https://api.github.com/repos/' + repository + '/git/trees/main?recursive=1';
let files = [];
let loadState = 'idle';

function normalizeName(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function modelFromEntry(entry) {
  const filename = entry.path.split('/').pop();
  const base = filename.slice(0, -4);
  const number = base.match(/^PR-?([0-9]{3})(?:$|[ _.-])/i);
  const model = models.find(item => number
    ? item.id === 'PR-' + number[1]
    : [item.source, item.name].some(name => normalizeName(name) === normalizeName(base)));
  const name = model ? model.name : base.replace(/[_-]+/g, ' ').trim() || filename;
  const size = entry.size >= 1048576
    ? (entry.size / 1048576).toLocaleString('en-GB', {maximumFractionDigits: 1}) + ' MB'
    : Math.ceil(entry.size / 1024) + ' kB';
  return {name, file: filename, source: entry.path.replace(/^stl\//i, ''), path: entry.path, amount: size};
}

async function loadModels() {
  if (loadState === 'loading') return;
  loadState = 'loading';
  renderParts();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(treeURL, {signal: controller.signal, cache: 'no-cache'});
    if (!response.ok) throw new Error('GitHub ' + response.status);
    const data = await response.json();
    if (data.truncated || !Array.isArray(data.tree)) throw new Error('Incomplete file list');
    const folder = data.tree.find(item => item.type === 'tree' && /^stl$/i.test(item.path));
    byId('modelFolder').href = 'https://github.com/' + repository + (folder ? '/tree/main/' + folder.path : '');
    files = data.tree
      .filter(item => item.type === 'blob' && item.mode.startsWith('100') && item.size > 0
        && (!item.path.includes('/') || /^stl\//i.test(item.path)) && /\.stl$/i.test(item.path))
      .map(modelFromEntry)
      .sort((a, b) => a.source.localeCompare(b.source, 'en', {numeric: true}));
    loadState = 'ready';
  } catch {
    loadState = 'error';
  } finally {
    clearTimeout(timer);
    renderParts();
  }
}

function modelLink(item) {
  const link = element('a', 'Download STL ↓', 'destination');
  const path = item.path.split('/').map(encodeURIComponent).join('/');
  link.href = path;
  link.download = item.file;
  link.setAttribute('aria-label', 'Download ' + item.name + ' as an STL file');
  if (location.protocol === 'file:') {
    link.href = 'https://github.com/' + repository + '/raw/refs/heads/main/' + path;
  }
  return link;
}

function partRow(item) {
  const row = element('div', '', 'part');
  const info = element('div', '');
  const detail = printing ? item.source : item.note;
  const extra = printing || item.priority === 'Essential' ? '' : item.priority + ' · ';
  info.append(element('strong', item.name), element('small', extra + detail));
  row.append(info, element('span', item.amount || '1×', 'amount'),
    printing ? modelLink(item) : productLink(item));
  return row;
}

function renderParts() {
  const query = search.value.trim().toLowerCase();
  const items = (printing ? files : purchases).filter(item => {
    const text = [item.id, item.name, item.note, item.source, item.file, item.url, item.category].join(' ');
    return text.toLowerCase().includes(query) && (printing || !category.value || item.category === category.value);
  });
  const available = files.length;
  byId('modelControls').hidden = !printing;
  byId('refreshModels').disabled = loadState === 'loading';
  byId('modelCount').hidden = loadState !== 'ready';
  byId('modelCount').textContent = available;
  const note = byId('listNote');
  results.replaceChildren();
  if (printing) {
    if (loadState === 'loading') {
      note.textContent = 'Loading STL files…';
      return;
    }
    if (loadState === 'error') {
      note.textContent = 'Could not load the file list. Try again or open the folder on GitHub.';
      return;
    }
    note.textContent = available
      ? 'Download each model separately. We printed the original parts in black PLA.'
      : 'There are no STL files in the repository yet.';
    if (!available) return;
  } else {
    note.textContent = 'Quantities marked ± are estimates. Check dimensions before ordering. Some links lead to a product range.';
  }
  if (!items.length) {
    results.append(element('p', 'No matching parts. Try a different search or filter.', 'empty'));
    return;
  }
  if (printing) {
    results.append(...items.map(partRow));
    return;
  }
  for (const group of groups) {
    const matches = items.filter(item => item.category === group);
    if (matches.length) results.append(element('h2', group), ...matches.map(partRow));
  }
}

function setMode(showModels) {
  if (printing === showModels) return;
  printing = showModels;
  buyMode.setAttribute('aria-pressed', String(!printing));
  printMode.setAttribute('aria-pressed', String(printing));
  category.hidden = printing;
  search.value = '';
  if (printing) loadModels();
  renderParts();
}
buyMode.addEventListener('click', () => setMode(false));
printMode.addEventListener('click', () => setMode(true));
search.addEventListener('input', renderParts);
category.addEventListener('change', renderParts);
window.addEventListener('hashchange', updatePage);
byId('refreshModels').addEventListener('click', loadModels);
for (const model of models) {
  byId('printList').append(element('li', model.name));
}
renderParts();
updatePage();
