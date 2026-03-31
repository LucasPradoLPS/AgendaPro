function createAppointmentRepository({ db, nowIso }) {
  return {
    create({ clientId, serviceId, scheduledAt, status, origin, notes }) {
      return db
        .prepare(
          `INSERT INTO appointments (client_id, service_id, scheduled_at, status, origin, notes, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(clientId, serviceId, scheduledAt, status, origin, notes || null, nowIso(), nowIso());
    },

    listByDate(date) {
      return db
        .prepare(
          `SELECT a.*, c.name AS client_name, c.email AS client_email, c.phone AS client_phone,
                  s.name AS service_name, s.price
           FROM appointments a
           JOIN clients c ON c.id = a.client_id
           JOIN services s ON s.id = a.service_id
           WHERE date(a.scheduled_at) = ?
           ORDER BY a.scheduled_at`
        )
        .all(date);
    },

    findById(id) {
      return db
        .prepare(
          `SELECT a.*, c.name AS client_name, s.name AS service_name
           FROM appointments a
           JOIN clients c ON c.id = a.client_id
           JOIN services s ON s.id = a.service_id
           WHERE a.id = ?`
        )
        .get(id);
    },

    listByClientContact({ email, phone }) {
      let query = `
        SELECT a.id, a.scheduled_at, a.status, a.origin, a.notes,
               c.name AS client_name, c.email AS client_email, c.phone AS client_phone,
               s.name AS service_name, s.price
        FROM appointments a
        JOIN clients c ON c.id = a.client_id
        JOIN services s ON s.id = a.service_id
        WHERE 1=1
      `;
      const params = [];

      if (email && phone) {
        query += ' AND (c.email = ? OR c.phone = ?)';
        params.push(email, phone);
      } else if (email) {
        query += ' AND c.email = ?';
        params.push(email);
      } else if (phone) {
        query += ' AND c.phone = ?';
        params.push(phone);
      }

      query += ' ORDER BY a.scheduled_at DESC';

      return db.prepare(query).all(...params);
    },

    listDashboardByDate(date) {
      return db
        .prepare(
          `SELECT a.id, a.scheduled_at, a.status, c.name AS client_name, s.name AS service_name
           FROM appointments a
           JOIN clients c ON c.id = a.client_id
           JOIN services s ON s.id = a.service_id
           WHERE date(a.scheduled_at) = ?
           ORDER BY a.scheduled_at`
        )
        .all(date);
    },

    countByDate(date) {
      return db
        .prepare('SELECT COUNT(*) AS total FROM appointments WHERE date(scheduled_at) = ?')
        .get(date).total;
    },

    updateStatus(id, status) {
      return db
        .prepare('UPDATE appointments SET status = ?, updated_at = ? WHERE id = ?')
        .run(status, nowIso(), id);
    },

    updateAppointment(id, { clientId, serviceId, scheduledAt, notes }) {
      return db
        .prepare(
          `UPDATE appointments
           SET client_id = ?, service_id = ?, scheduled_at = ?, notes = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(clientId, serviceId, scheduledAt, notes || null, nowIso(), id);
    },

    deleteById(id) {
      return db.prepare('DELETE FROM appointments WHERE id = ?').run(id);
    },

    listHistory({ from, to, status }) {
      let query = `
        SELECT a.*, c.name AS client_name, s.name AS service_name
        FROM appointments a
        JOIN clients c ON c.id = a.client_id
        JOIN services s ON s.id = a.service_id
        WHERE 1=1
      `;
      const params = [];

      if (from) {
        query += ' AND date(a.scheduled_at) >= ?';
        params.push(from);
      }
      if (to) {
        query += ' AND date(a.scheduled_at) <= ?';
        params.push(to);
      }
      if (status) {
        query += ' AND a.status = ?';
        params.push(status);
      }

      query += ' ORDER BY a.scheduled_at DESC';

      return db.prepare(query).all(...params);
    },

    listReminderCandidates(date) {
      return db
        .prepare(
          `SELECT a.id, a.scheduled_at, c.name AS client_name, c.email AS client_email, s.name AS service_name
           FROM appointments a
           JOIN clients c ON c.id = a.client_id
           JOIN services s ON s.id = a.service_id
           WHERE date(a.scheduled_at) = ?
             AND a.status IN ('pendente', 'confirmado')
             AND c.email IS NOT NULL
             AND a.reminder_sent_at IS NULL`
        )
        .all(date);
    },

    markReminderSent(id) {
      return db
        .prepare('UPDATE appointments SET reminder_sent_at = ?, updated_at = ? WHERE id = ?')
        .run(nowIso(), nowIso(), id);
    },
  };
}

module.exports = {
  createAppointmentRepository,
};
