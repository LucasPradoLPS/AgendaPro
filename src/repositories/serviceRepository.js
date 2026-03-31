function createServiceRepository({ db, nowIso }) {
  return {
    listActive() {
      return db.prepare('SELECT * FROM services WHERE active = 1 ORDER BY name').all();
    },

    listAll() {
      return db.prepare('SELECT * FROM services ORDER BY created_at DESC').all();
    },

    findById(id) {
      return db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    },

    findActiveById(id) {
      return db.prepare('SELECT * FROM services WHERE id = ? AND active = 1').get(id);
    },

    create({ name, description, durationMinutes, price, active }) {
      return db
        .prepare(
          `INSERT INTO services (name, description, duration_minutes, price, active, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          name,
          description || null,
          durationMinutes,
          price,
          active,
          nowIso(),
          nowIso()
        );
    },

    update(id, { name, description, durationMinutes, price, active }) {
      return db
        .prepare(
          `UPDATE services
           SET name = ?, description = ?, duration_minutes = ?, price = ?, active = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(name, description || null, durationMinutes, price, active, nowIso(), id);
    },

    deleteById(id) {
      return db.prepare('DELETE FROM services WHERE id = ?').run(id);
    },

    findMostRequested(limit) {
      return db
        .prepare(
          `SELECT s.name, COUNT(a.id) AS total
           FROM appointments a
           JOIN services s ON s.id = a.service_id
           GROUP BY s.id, s.name
           ORDER BY total DESC
           LIMIT ?`
        )
        .all(limit);
    },
  };
}

module.exports = {
  createServiceRepository,
};
