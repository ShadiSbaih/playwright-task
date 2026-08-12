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

module.exports = { readCsv, resolveEnvironmentValues };
