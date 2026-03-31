function createClientRepository({ db, nowIso }) {
  return {
    listAll() {
      return db.prepare('SELECT * FROM clients ORDER BY created_at DESC').all();
    },

    findById(id) {
      return db.prepare('SELECT * FROM clients WHERE id = ?').get(id);
    },

    findByEmail(email) {
      return db.prepare('SELECT * FROM clients WHERE email = ?').get(email);
    },

    findByPhone(phone) {
      return db.prepare('SELECT * FROM clients WHERE phone = ?').get(phone);
    },

    create({ name, email, phone, notes }) {
      const result = db
        .prepare(
          `INSERT INTO clients (name, email, phone, notes, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(name, email || null, phone || null, notes || null, nowIso(), nowIso());

      return result.lastInsertRowid;
    },

    update(id, { name, email, phone, notes }) {
      return db
        .prepare(
          `UPDATE clients
           SET name = ?, email = ?, phone = ?, notes = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(name, email || null, phone || null, notes || null, nowIso(), id);
    },

    deleteById(id) {
      return db.prepare('DELETE FROM clients WHERE id = ?').run(id);
    },

    countAll() {
      return db.prepare('SELECT COUNT(*) AS total FROM clients').get().total;
    },
  };
}

module.exports = {
  createClientRepository,
};
