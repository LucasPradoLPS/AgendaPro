const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'data.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

function nowIso() {
  return new Date().toISOString();
}

function ensureAdminColumns() {
  const columns = db.prepare('PRAGMA table_info(admins)').all();
  const existing = new Set(columns.map((col) => col.name));

  const requiredColumns = [
    ['business_phone', 'TEXT'],
    ['business_whatsapp', 'TEXT'],
    ['business_address', 'TEXT'],
    ['public_headline', 'TEXT'],
    ['public_description', 'TEXT'],
  ];

  requiredColumns.forEach(([name, type]) => {
    if (!existing.has(name)) {
      db.exec(`ALTER TABLE admins ADD COLUMN ${name} ${type}`);
    }
  });
}

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      duration_minutes INTEGER NOT NULL,
      price REAL NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      scheduled_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendente',
      origin TEXT NOT NULL DEFAULT 'admin',
      notes TEXT,
      reminder_sent_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(client_id) REFERENCES clients(id) ON DELETE CASCADE,
      FOREIGN KEY(service_id) REFERENCES services(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_at
      ON appointments(scheduled_at);

    CREATE INDEX IF NOT EXISTS idx_appointments_status
      ON appointments(status);
  `);

  ensureAdminColumns();

  const adminCount = db.prepare('SELECT COUNT(*) AS total FROM admins').get().total;
  if (!adminCount) {
    const passwordHash = bcrypt.hashSync('123456', 10);
    db.prepare(
      `INSERT INTO admins (name, email, password_hash, created_at)
       VALUES (?, ?, ?, ?)`
    ).run('Administrador', 'admin@agenda.com', passwordHash, nowIso());
  }

  const serviceCount = db.prepare('SELECT COUNT(*) AS total FROM services').get().total;
  if (!serviceCount) {
    const stmt = db.prepare(
      `INSERT INTO services (name, description, duration_minutes, price, active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 1, ?, ?)`
    );

    const ts = nowIso();
    stmt.run('Consulta Padrão', 'Atendimento principal com foco em resultados.', 60, 120, ts, ts);
    stmt.run('Retorno', 'Sessão de acompanhamento e ajustes.', 30, 70, ts, ts);
    stmt.run('Atendimento Premium', 'Sessão estendida com suporte extra.', 90, 220, ts, ts);
  }
}

module.exports = {
  db,
  initDb,
  nowIso,
};
