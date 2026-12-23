'use strict';



const NEEDLES = 46;
const MIN_ROWS = 1;
const MAX_ROWS = 200;
const CELL = 20;

let rowCount = 40;
const rowUnit = () => rowCount === 1 ? 'row' : 'rows';
let grid = newGrid(rowCount);
let paintColor = 2;
let pointerDown = false;
let sourceImage = null;
let sourceImageName = '';

const byId = id => document.getElementById(id);
const canvas = byId('patternCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: false });
const rowsInput = byId('rowsInput');

function newGrid(rows) {
  return Array.from({ length: rows }, () => Array(NEEDLES).fill(1));
}

function notify(message, kind = '') {
  const status = byId('statusMessage');
  status.textContent = message;
  status.className = 'status' + (kind ? ' ' + kind : '');
}

function updateLabels() {
  byId('gridDimensions').textContent = `${NEEDLES} × ${rowCount}`;
  byId('canvasLabel').textContent = `${NEEDLES} needles × ${rowCount} ${rowUnit()}`;
  byId('rowInfo').textContent = rowCount;
  byId('rowUnit').textContent = rowUnit();
  byId('codeRowsLabel').textContent = `${rowCount} ${rowUnit()}`;
  rowsInput.value = rowCount;
}

function renderGrid(rows) {
  canvas.width = NEEDLES * CELL;
  canvas.height = rowCount * CELL;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < rowCount; y++) {
    for (let x = 0; x < NEEDLES; x++) {
      ctx.fillStyle = rows[rowCount - 1 - y][NEEDLES - 1 - x] === 2 ? '#e8484d' : '#ffffff';
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
  }
  ctx.beginPath();
  ctx.strokeStyle = '#dce2e9';
  ctx.lineWidth = 0.65;
  for (let x = 0; x <= NEEDLES; x++) {
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, canvas.height);
  }
  for (let y = 0; y <= rowCount; y++) {
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(canvas.width, y * CELL + 0.5);
  }
  ctx.stroke();
}

function applyFloatControl(rows, maxRun = 6) {
  let previous = null;
  let run = 0;

  return rows.map(row => row.map(color => {
    if (color === previous) {
      run++;
    } else {
      run = 1;
    }

    if (run > maxRun) {
      color = color === 1 ? 2 : 1;
      run = 1;
    }

    previous = color;
    return color;
  }));
}

function getKnittingRows() {
  const orderedRows = grid.slice().reverse().map(row => row.slice().reverse());
  return applyFloatControl(orderedRows, 6);
}

function getCode(optimizedRows = getKnittingRows()) {
  const dataRows = optimizedRows.map(
    row => `  "${row.join('')}"`
  );

  return `const int PATTERN_ROWS = ${rowCount};\n\nconst char PATTERN[PATTERN_ROWS][NEEDLES_PER_REV + 1] PROGMEM =\n{\n${dataRows.join(',\n')}\n};`;
}

function updatePattern() {
  const rows = getKnittingRows();
  renderGrid(rows);
  byId('codeOutput').textContent = getCode(rows);
}

function refresh() {
  updateLabels();
  updatePattern();
}

function setRows(n) {
  if (!Number.isInteger(n) || n < MIN_ROWS || n > MAX_ROWS) {
    notify(`Enter a whole number between ${MIN_ROWS} and ${MAX_ROWS}.`, 'error');
    rowsInput.value = rowCount;
    return;
  }
  if (n === rowCount) return;
  if (sourceImage) {
    rowCount = n;
    grid = imageToGrid(sourceImage);
    notify(`Image resized to ${NEEDLES} × ${rowCount} stitches.`, 'success');
  } else {

    const old = grid;
    const oldCount = rowCount;
    grid = Array.from({ length: n }, (_, y) => {
      const oldY = y - (n - oldCount);
      return oldY >= 0 && oldY < oldCount ? old[oldY].slice() : Array(NEEDLES).fill(1);
    });
    rowCount = n;
    notify(`Your pattern now has ${rowCount} ${rowUnit()}. The bottom row stays in place.`, 'success');
  }
  refresh();
}

function selectColor(n) {
  paintColor = n;
  byId('whiteTool').classList.toggle('selected', n === 1);
  byId('redTool').classList.toggle('selected', n === 2);
  byId('whiteTool').setAttribute('aria-pressed', String(n === 1));
  byId('redTool').setAttribute('aria-pressed', String(n === 2));
}

function atPointer(e) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / rect.width * NEEDLES);
  const y = Math.floor((e.clientY - rect.top) / rect.height * rowCount);
  if (x < 0 || x >= NEEDLES || y < 0 || y >= rowCount) return null;
  return {x, y};
}

function paintAt(e) {
  const point = atPointer(e);
  if (!point) return;
  const {x, y} = point;
  byId('cursorStatus').textContent = `Needle ${NEEDLES - x} · Row ${rowCount - y} (knitting order)`;
  if (!pointerDown || grid[y][x] === paintColor) return;
  sourceImage = null;
  grid[y][x] = paintColor;
  updatePattern();
}

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  pointerDown = true;
  canvas.setPointerCapture(e.pointerId);
  paintAt(e);
});
canvas.addEventListener('pointermove', paintAt);
canvas.addEventListener('pointerup', () => { pointerDown = false; });
canvas.addEventListener('pointercancel', () => { pointerDown = false; });
canvas.addEventListener('lostpointercapture', () => { pointerDown = false; });

function imageToGrid(img) {
  const tmp = document.createElement('canvas');
  tmp.width = NEEDLES;
  tmp.height = rowCount;
  const c = tmp.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, NEEDLES, rowCount);

  const scale = Math.min(NEEDLES / img.naturalWidth, rowCount / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  c.drawImage(img, (NEEDLES - w) / 2, (rowCount - h) / 2, w, h);
  const pixels = c.getImageData(0, 0, NEEDLES, rowCount).data;
  const out = newGrid(rowCount);
  for (let y = 0; y < rowCount; y++) {
    for (let x = 0; x < NEEDLES; x++) {
      const i = (y * NEEDLES + x) * 4;
      const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
      const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;

      out[y][x] = brightness < 195 ? 2 : 1;
    }
  }
  return out;
}

async function uploadImage(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    notify('Choose an image file, such as a PNG or JPEG.', 'error');
    return;
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not open this image. Try another file.'));
      img.src = url;
    });
    sourceImage = img;
    sourceImageName = file.name;
    grid = imageToGrid(img);
    refresh();
    notify(`Converted “${sourceImageName}” to ${NEEDLES} × ${rowCount} stitches.`, 'success');
  } catch(err) { notify(err.message, 'error'); }
  finally { URL.revokeObjectURL(url); }
}

function importPattern(text, filename) {
  const match = text.match(/(?:const\s+)?(?:int|uint16_t)\s+PATTERN_ROWS\s*=\s*(\d+)\s*;/);
  const block = text.match(/\bPATTERN\s*\[[^\]]+\]\s*\[[^\]]+\]\s*PROGMEM\s*=\s*\{([\s\S]*?)\}\s*;/);
  if (!match || !block) throw new Error('Could not find a valid Arduino PATTERN block.');
  const n = Number(match[1]);
  const exportedRows = [...block[1].matchAll(/"([12]+)"/g)].map(m => m[1]);
  if (n < MIN_ROWS || n > MAX_ROWS || exportedRows.length !== n || exportedRows.some(r => r.length !== NEEDLES)) {
    throw new Error(`The number of rows must match PATTERN_ROWS. Each row must contain exactly ${NEEDLES} digits, using only 1 and 2.`);
  }
  sourceImage = null;
  rowCount = n;
  grid = exportedRows.reverse().map(row => row.split('').reverse().map(Number));
  refresh();
  notify(`Imported “${filename}” · ${NEEDLES} needles × ${rowCount} ${rowUnit()}.`, 'success');
}

function downloadFile(name, text) {
  const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

byId('whiteTool').addEventListener('click', () => selectColor(1));
byId('redTool').addEventListener('click', () => selectColor(2));
byId('minusRow').addEventListener('click', () => setRows(rowCount - 1));
byId('plusRow').addEventListener('click', () => setRows(rowCount + 1));
rowsInput.addEventListener('change', () => setRows(Number(rowsInput.value)));
rowsInput.addEventListener('keydown', e => { if (e.key === 'Enter') rowsInput.blur(); });
byId('clearButton').addEventListener('click', () => {
  if (!confirm('Clear the entire pattern?')) return;
  sourceImage = null;
  grid = newGrid(rowCount);
  refresh();
  notify('Pattern cleared.', 'success');
});
byId('uploadImageButton').addEventListener('click', () => byId('imageInput').click());
byId('uploadPatternButton').addEventListener('click', () => byId('patternInput').click());
byId('imageInput').addEventListener('change', async e => {
  await uploadImage(e.target.files[0]);
  e.target.value = '';
});
byId('patternInput').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try { importPattern(await file.text(), file.name); }
  catch(err) { notify(err.message, 'error'); }
  e.target.value = '';
});
byId('copyCodeButton').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(getCode());
    notify('Code copied. Replace the PATTERN_ROWS and PATTERN definitions in your Arduino sketch.', 'success');
  } catch(err) {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(byId('codeOutput'));
    selection.removeAllRanges(); selection.addRange(range);
    notify('Press Ctrl+C or Command+C to copy the highlighted code.', 'error');
  }
});
byId('downloadButton').addEventListener('click', () => {
  downloadFile(`StitchLab_${NEEDLES}x${rowCount}.h`, `// StitchLab pattern ${NEEDLES} needles x ${rowCount} ${rowUnit()}\n// Requires const int NEEDLES_PER_REV = ${NEEDLES}; and #include <avr/pgmspace.h>\n#pragma once\n\n${getCode()}\n`);
  notify(`Exported a .h file with ${rowCount} ${rowUnit()}.`, 'success');
});

refresh();
