import * as fs from 'fs';
import * as path from 'path';

/**
 * Lightweight, robust CSV parser for data-driven testing.
 * Reads a CSV file and converts records into array of typed objects.
 */
export function parseCsv<T extends Record<string, string>>(filePath: string): T[] {
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`CSV file not found at path: ${absolutePath}`);
  }

  const content = fs.readFileSync(absolutePath, 'utf-8');
  const lines = content
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (lines.length === 0) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  const records: T[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const record: Record<string, string> = {};

    headers.forEach((header, index) => {
      record[header] = values[index] !== undefined ? values[index] : '';
    });

    records.push(record as T);
  }

  return records;
}
