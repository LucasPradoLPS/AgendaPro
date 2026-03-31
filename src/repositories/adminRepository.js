function createAdminRepository({ db, nowIso }) {
  return {
    findByEmail(email) {
      return db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
    },

    findById(id) {
      return db.prepare('SELECT * FROM admins WHERE id = ?').get(id);
    },

    listAll() {
      return db
        .prepare(
          `SELECT id, name, email, created_at,
                  business_phone, business_whatsapp, business_address,
                  public_headline, public_description
           FROM admins
           ORDER BY id`
        )
        .all();
    },

    create({
      name,
      email,
      passwordHash,
      businessPhone,
      businessWhatsapp,
      businessAddress,
      publicHeadline,
      publicDescription,
    }) {
      const result = db
        .prepare(
          `INSERT INTO admins (
            name,
            email,
            password_hash,
            created_at,
            business_phone,
            business_whatsapp,
            business_address,
            public_headline,
            public_description
           )
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          name,
          email,
          passwordHash,
          nowIso(),
          businessPhone || null,
          businessWhatsapp || null,
          businessAddress || null,
          publicHeadline || null,
          publicDescription || null
        );

      return result.lastInsertRowid;
    },

    updateProfile(id, payload) {
      return db
        .prepare(
          `UPDATE admins
           SET name = ?,
               email = ?,
               business_phone = ?,
               business_whatsapp = ?,
               business_address = ?,
               public_headline = ?,
               public_description = ?
           WHERE id = ?`
        )
        .run(
          payload.name,
          payload.email,
          payload.businessPhone,
          payload.businessWhatsapp,
          payload.businessAddress,
          payload.publicHeadline,
          payload.publicDescription,
          id
        );
    },
  };
}

module.exports = {
  createAdminRepository,
};
