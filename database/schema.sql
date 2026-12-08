-- NetMon Datenbankschema (SQLite)
-- Wird beim Start vom Backend (backend/src/db.ts) automatisch ausgefuehrt.

CREATE TABLE IF NOT EXISTS checks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    device     TEXT    NOT NULL,   -- Name des Geraets (aus devices.json)
    status     TEXT    NOT NULL,   -- 'up' oder 'down'
    latency_ms INTEGER,            -- Antwortzeit in ms, NULL bei 'down'
    ts         TEXT    NOT NULL    -- Zeitstempel (ISO 8601, UTC)
);

CREATE INDEX IF NOT EXISTS idx_checks_device ON checks(device, id);

