import { parse } from 'csv-parse/sync';
import fs from 'fs';
import type Database from 'better-sqlite3';

export function parseFile(filepath: string, mimetype: string) {
  const content = fs.readFileSync(filepath, 'utf-8');

  if (mimetype === 'application/json' || filepath.endsWith('.json')) {
    return JSON.parse(content);
  }

  return parse(content, { columns: true, skip_empty_lines: true, trim: true });
}

export function previewFile(filepath: string, mimetype: string) {
  const rows = parseFile(filepath, mimetype);
  const allRows = Array.isArray(rows) ? rows : [rows];
  const headers = allRows.length > 0 ? Object.keys(allRows[0]) : [];
  return {
    headers,
    sampleRows: allRows.slice(0, 10),
    totalRows: allRows.length,
  };
}

export function executeImport(
  filepath: string,
  mimetype: string,
  columnMapping: Record<string, string>,
  targetTable: string,
  db: Database.Database
) {
  const rows = parseFile(filepath, mimetype);
  const allRows = Array.isArray(rows) ? rows : [rows];

  const dbColumns = Object.values(columnMapping);
  const placeholders = dbColumns.map(() => '?').join(', ');
  const stmt = db.prepare(
    `INSERT OR IGNORE INTO ${targetTable} (${dbColumns.join(', ')}) VALUES (${placeholders})`
  );

  let imported = 0;
  const insertAll = db.transaction(() => {
    for (const row of allRows) {
      const values = Object.entries(columnMapping).map(([srcCol]) => row[srcCol] ?? null);
      try {
        stmt.run(...values);
        imported++;
      } catch {
        // skip invalid rows
      }
    }
  });

  insertAll();
  return imported;
}
