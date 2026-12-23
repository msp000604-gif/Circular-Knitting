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
  'waveshare.com':'Waveshare', 'arduino.cc':'Arduino', 'opencircuit.shop':'Opencircuit',
  'cotubex.be':'Cotubex', 'sossolutions.nl':'SOS Solutions', 'buttinette.com':'buttinette'
};

function productLink(item) {
  if (!item.url) return element('span', '—', 'destination');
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
  const file = entry.path.split('/').pop();
  const base = file.slice(0,-4);
  const number = base.match(/^PR-?(\d{3})(?:$|[ _.-])/i);
  const code = base.match(/^(2\.[12]\.\d+)(?=$|[ _.-])/);
  const model = code ? models.find(m => m.id === code[1])
    : number ? models[Number(number[1])-1]
    : models.find(m => [m.name,m.source,m.alias].some(n => n && normalizeName(n) === normalizeName(base)));
  return model ? {id:model.id, path:entry.path, file} : null;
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
      .filter(Boolean);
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

function quantity(item) {
  return item.quantity === 'depends' ? 'As needed' : item.quantity + '×';
}
function partRow(item) {
  const row = element('div', '', 'part');
  const info = element('div', '');
  info.append(element('strong', item.name), element('small', 'Part ' + item.id));
  const file = files.find(f => f.id === item.id);
  const action = !printing ? productLink(item)
    : file ? modelLink({...item,...file})
    : element('span', loadState === 'loading' ? 'Checking…' : loadState === 'error' ? 'Offline' : 'STL not linked', 'destination');
  row.append(info, element('span', quantity(item), 'amount'), action);
  return row;
}

function renderParts() {
  const query = search.value.trim().toLowerCase();
  const items = (printing ? models : purchases).filter(item =>
    [item.id,item.name,item.category,item.source].join(' ').toLowerCase().includes(query)
    && (printing || !category.value || item.category === category.value));
  byId('modelControls').hidden = !printing;
  byId('refreshModels').disabled = loadState === 'loading';
  byId('listNote').textContent = printing
    ? 'Print all parts in black PLA. ' + (loadState === 'error' ? 'Could not load STL links. Try again or check GitHub.' :
      loadState === 'loading' ? 'Checking GitHub for STL files…' : 'Quantities are per machine.')
    : 'Quantities are per machine. A dash means the bill of materials lists no supplier.';
  results.replaceChildren();
  if (!items.length) results.append(element('p', 'No matching parts. Try a different search or filter.', 'empty'));
  for (const group of new Set(items.map(item => item.category))) {
    results.append(element('h2', group), ...items.filter(item => item.category === group).map(partRow));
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
  byId('printList').append(element('li', model.id + ' · ' + model.name + ' · ' + quantity(model)));
}
renderParts();
updatePage();
