const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'isrm.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rock_type TEXT DEFAULT '',
    lithology TEXT DEFAULT '',
    formation_code TEXT DEFAULT '',
    weathering_alteration TEXT DEFAULT '',
    project_name TEXT DEFAULT '',
    project_site TEXT DEFAULT '',
    orientation TEXT DEFAULT '',
    sampling_method TEXT DEFAULT '',
    sample_date TEXT DEFAULT '',
    tested_by TEXT DEFAULT '',
    checked_by TEXT DEFAULT '',
    lab_name TEXT DEFAULT '',
    email TEXT DEFAULT '',
    accrediting_body TEXT DEFAULT '',
    remarks TEXT DEFAULT '',
    geo_mode TEXT DEFAULT 'coordinate',
    x_coord TEXT DEFAULT '',
    y_coord TEXT DEFAULT '',
    z_coord TEXT DEFAULT '',
    drillhole_id TEXT DEFAULT '',
    down_hole_position TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS apparatus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    test_type TEXT NOT NULL,
    apparatus_name TEXT DEFAULT '',
    apparatus_type TEXT DEFAULT '',
    measuring_span TEXT DEFAULT '',
    calibration_info TEXT DEFAULT '',
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS specimens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    test_type TEXT NOT NULL,
    specimen_no TEXT DEFAULT '',
    fields_json TEXT DEFAULT '{}',
    results_json TEXT DEFAULT '{}',
    image_data TEXT DEFAULT '',
    image_type TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS raw_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    specimen_id INTEGER NOT NULL,
    row_index INTEGER DEFAULT 0,
    data_json TEXT DEFAULT '{}',
    FOREIGN KEY (specimen_id) REFERENCES specimens(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS calculation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    test_type TEXT NOT NULL,
    dimensions_json TEXT DEFAULT '{}',
    results_json TEXT DEFAULT '{}',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Ensure a default project exists
const defaultProject = db.prepare('SELECT id FROM projects LIMIT 1').get();
if (!defaultProject) {
  db.prepare('INSERT INTO projects DEFAULT VALUES').run();
}

module.exports = db;
