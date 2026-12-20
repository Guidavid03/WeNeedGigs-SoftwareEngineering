// ContextoDados (database opening). Iteration 3, 6.3: opens the SQLite file and applies schema.sql; this helper is not a named architecture component.
import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

/** Pass ':memory:' for a throwaway database (used by the integration tests). */
export function openDatabase(file: string): Database.Database {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  migrateListingColumns(db);
  migrateApplicationColumns(db);
  return db;
}

/** Removes the negotiation column from databases created before counteroffers left the application flow. */
function migrateApplicationColumns(db: Database.Database): void {
  const columns = db.prepare('PRAGMA table_info(application)').all() as Array<{ name: string }>;
  if (columns.some((column) => column.name === 'counter_offer')) {
    db.exec('ALTER TABLE application DROP COLUMN counter_offer');
  }
}

/** Adds the Iteration 3 announcement attributes to existing local databases. */
function migrateListingColumns(db: Database.Database): void {
  const columns = db.prepare('PRAGMA table_info(listing)').all() as Array<{ name: string }>;
  const existing = new Set(columns.map((column) => column.name));
  const additions: Record<string, string> = {
    description: "TEXT NOT NULL DEFAULT ''",
    location: "TEXT NOT NULL DEFAULT ''",
    ends_at: "TEXT NOT NULL DEFAULT ''",
    number_elements: 'INTEGER',
    material: 'TEXT',
  };

  for (const [column, definition] of Object.entries(additions)) {
    if (!existing.has(column)) {
      db.exec(`ALTER TABLE listing ADD COLUMN ${column} ${definition}`);
    }
  }
}
