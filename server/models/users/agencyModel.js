import db from '../../db/db.js';

const defaultOpeningHours = {
  monday: "08:00-16:00",
  tuesday: "08:00-16:00",
  wednesday: "08:00-16:00",
  thursday: "08:00-16:00",
  friday: "08:00-16:00",
  saturday: "08:00-16:00",
  sunday: "closed",
};

const Agency = {
  // ➕ Créer une agence
  async create(data) {
    return new Promise((resolve, reject) => {
      db.query(
        `INSERT INTO agencies (user_id, can_pickup, can_receive, opening_hours, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.user_id,
          data.can_pickup ?? true,
          data.can_receive ?? true,
          JSON.stringify(data.opening_hours ?? defaultOpeningHours),
          data.latitude ?? null,
          data.longitude ?? null
        ],
        (err, result) => {
          if (err) reject(err);
          else resolve(result);
        }
      );
    });
  },

  // 🔎 Trouver une agence par user_id
  findByUserId: (user_id, callback) => {
    db.query('SELECT * FROM agencies WHERE user_id = ?', [user_id], callback);
  },

  // ✏️ Mettre à jour une agence
  async updateByUserId(user_id, data) {
    return new Promise((resolve, reject) => {
      if (!data || typeof data !== "object") {
        return reject(new Error("Données invalides"));
      }

      const fields = [];
      const values = [];

      Object.keys(data).forEach((key) => {
        if (data[key] !== undefined && data[key] !== null) {
          if (key === "opening_hours") {
            fields.push(`${key} = ?`);
            values.push(JSON.stringify(data[key] ?? defaultOpeningHours));
          } else {
            fields.push(`${key} = ?`);
            values.push(data[key]);
          }
        }
      });

      if (fields.length === 0) return resolve(null);

      const sql = `UPDATE agencies SET ${fields.join(", ")} WHERE user_id = ?`;
      db.query(sql, [...values, user_id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },
};

export default Agency;
