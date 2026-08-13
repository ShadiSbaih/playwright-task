const fs = require('node:fs');
const path = require('node:path');

function parseCsvLine(line) {
  const cells = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const nextCharacter = line[index + 1];

    if (character === '"' && quoted && nextCharacter === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
  }

  cells.push(cell.trim());
  return cells;
}

function readCsv(filePath) {
  const absolutePath = path.resolve(filePath);
  const lines = fs.readFileSync(absolutePath, 'utf8')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter(line => line.trim() && !line.trim().startsWith('#'));

  if (!lines.length) return [];

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line, rowIndex) => {
    const values = parseCsvLine(line);
    return headers.reduce((record, header, index) => {
      record[header] = values[index] ?? '';
      record.rowNumber = rowIndex + 2;
      return record;
    }, {});
  });
}

function resolveEnvironmentValues(record, defaults = {}) {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [
    key,
    typeof value === 'string'
      ? value.replace(/\$\{([A-Z0-9_]+)\}/g, (_, variable) => process.env[variable] || defaults[variable] || '')
      : value
  ]));
}

function escapeCsvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function updateCsvStatus(filePath, key, status, keyColumn = 'test_case') {
  const absolutePath = path.resolve(filePath);
  const lockPath = `${absolutePath}.lock`;
  const startedAt = Date.now();
  let lockHandle;

  // Tests may run in more than one browser project. A small lock prevents
  // concurrent status updates from overwriting each other.
  while (!lockHandle) {
    try {
      lockHandle = fs.openSync(lockPath, 'wx');
    } catch (error) {
      if (error.code !== 'EEXIST' || Date.now() - startedAt > 10_000) throw error;
    }
  }

  try {
    const lines = fs.readFileSync(absolutePath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
    const headers = parseCsvLine(lines[0]);
    const keyIndex = headers.indexOf(keyColumn);
    const statusIndex = headers.indexOf('status');
    if (keyIndex < 0 || statusIndex < 0) {
      throw new Error(`CSV must contain '${keyColumn}' and 'status' columns: ${absolutePath}`);
    }

    const updatedLines = lines.map((line, index) => {
      if (index === 0 || !line.trim() || line.trim().startsWith('#')) return line;
      const cells = parseCsvLine(line);
      if (cells[keyIndex] !== key) return line;
      cells[statusIndex] = status;
      return cells.map(escapeCsvCell).join(',');
    });
    fs.writeFileSync(absolutePath, updatedLines.join('\n'), 'utf8');
  } finally {
    fs.closeSync(lockHandle);
    fs.unlinkSync(lockPath);
  }
}

module.exports = { readCsv, resolveEnvironmentValues, updateCsvStatus };
