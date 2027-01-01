'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'masarak.db');
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tracks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_ar TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'compass',
      color TEXT NOT NULL DEFAULT '#8B5CF6',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_en TEXT NOT NULL DEFAULT '',
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      headline_ar TEXT NOT NULL DEFAULT '',
      headline_en TEXT NOT NULL DEFAULT '',
      bio_ar TEXT NOT NULL DEFAULT '',
      bio_en TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      linkedin_url TEXT NOT NULL DEFAULT '',
      website_url TEXT NOT NULL DEFAULT '',
      active_track_id INTEGER,
      streak_count INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      theme_preference TEXT NOT NULL DEFAULT 'dark',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (active_track_id) REFERENCES tracks(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      track_id INTEGER NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      level TEXT NOT NULL DEFAULT 'beginner',
      title_ar TEXT NOT NULL,
      title_en TEXT NOT NULL,
      summary_ar TEXT NOT NULL DEFAULT '',
      summary_en TEXT NOT NULL DEFAULT '',
      goal_ar TEXT NOT NULL DEFAULT '',
      goal_en TEXT NOT NULL DEFAULT '',
      estimated_hours INTEGER NOT NULL DEFAULT 8,
      suggested_tech TEXT NOT NULL DEFAULT '[]',
      deliverable_type TEXT NOT NULL DEFAULT 'GitHub Repo + Live Demo',
      FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_template_id INTEGER NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      title_ar TEXT NOT NULL,
      title_en TEXT NOT NULL DEFAULT '',
      hint_ar TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (project_template_id) REFERENCES project_templates(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      project_template_id INTEGER,
      track_id INTEGER,
      status TEXT NOT NULL DEFAULT 'in_progress',
      custom_title_ar TEXT NOT NULL DEFAULT '',
      custom_title_en TEXT NOT NULL DEFAULT '',
      raw_notes TEXT NOT NULL DEFAULT '',
      case_study_ar TEXT NOT NULL DEFAULT '',
      case_study_en TEXT NOT NULL DEFAULT '',
      cv_bullets_ar TEXT NOT NULL DEFAULT '[]',
      cv_bullets_en TEXT NOT NULL DEFAULT '[]',
      github_url TEXT NOT NULL DEFAULT '',
      demo_url TEXT NOT NULL DEFAULT '',
      tech_stack TEXT NOT NULL DEFAULT '[]',
      cover_image TEXT NOT NULL DEFAULT '',
      is_public INTEGER NOT NULL DEFAULT 1,
      verified_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_template_id) REFERENCES project_templates(id) ON DELETE SET NULL,
      FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE SET NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_user_projects_user_template
      ON user_projects(user_id, project_template_id)
      WHERE project_template_id IS NOT NULL;

    CREATE TABLE IF NOT EXISTS user_task_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      project_task_id INTEGER NOT NULL,
      is_done INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      UNIQUE(user_id, project_task_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_task_id) REFERENCES project_tasks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function getSetting(key) {
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get(String(key));
  return row ? row.value : '';
}

function setSetting(key, value) {
  db.prepare(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  ).run(String(key), String(value ?? ''));
}

function safeJsonParse(value, fallback = []) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'string') return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

initSchema();

module.exports = {
  db,
  dbPath,
  dataDir,
  getSetting,
  setSetting,
  safeJsonParse,
};
