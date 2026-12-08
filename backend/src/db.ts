import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { CheckResult, Status } from './types';

// Projekt-Root = zwei Ebenen ueber backend/src (bzw. backend/dist)
const DB_DIR = path.join(__dirname, '..', '..', 'database');
const db = new Database(path.join(DB_DIR, 'monitor.db'));

// Schema aus database/schema.sql laden
db.exec(fs.readFileSync(path.join(DB_DIR, 'schema.sql'), 'utf-8'));

const insertStmt = db.prepare(
  'INSERT INTO checks (device, status, latency_ms, ts) VALUES (?, ?, ?, ?)'
);

export function saveCheck(r: CheckResult): void {
  insertStmt.run(r.device, r.status, r.latencyMs, r.ts);
}

// Letzter Status pro Geraet (fuer das Dashboard)
export function latestStatus() {
  return db
    .prepare(
      `SELECT c.device, c.status, c.latency_ms AS latencyMs, c.ts
       FROM checks c
       JOIN (SELECT device, MAX(id) AS mid FROM checks GROUP BY device) m
         ON c.id = m.mid
       ORDER BY c.device`
    )
    .all();
}

export function lastStatusOf(device: string): Status | null {
  const row = db
    .prepare('SELECT status FROM checks WHERE device = ? ORDER BY id DESC LIMIT 1')
    .get(device) as { status: Status } | undefined;
  return row ? row.status : null;
}

export function history(device: string, limit = 50) {
  return db
    .prepare(
      `SELECT status, latency_ms AS latencyMs, ts
       FROM checks WHERE device = ? ORDER BY id DESC LIMIT ?`
    )
    .all(device, limit);
}

// Verfuegbarkeit in Prozent (Uptime) der letzten N Pruefungen
export function uptimePercent(device: string, limit = 200): number | null {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'up' THEN 1 ELSE 0 END) AS ups
       FROM (SELECT status FROM checks WHERE device = ? ORDER BY id DESC LIMIT ?)`
    )
    .get(device, limit) as { total: number; ups: number | null };
  return row.total ? Math.round(((row.ups ?? 0) / row.total) * 1000) / 10 : null;
}

// Alte Daten loeschen (Datenschutz / Speicherplatz)
export function cleanup(days = 30): void {
  db.prepare("DELETE FROM checks WHERE ts < datetime('now', ?)").run(`-${days} days`);
}
