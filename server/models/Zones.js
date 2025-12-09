
import { v4 as uuidv4 } from "uuid";
import db from "../db/db.js";

const Zone = {
  // 🔹 Ajouter une zone
  create: (data, callback) => {
    const id = uuidv4(); // ✅ Génère un UUID
    const sql = `INSERT INTO zones (id_zone, country, city) VALUES (?, ?, ?)`;
    db.query(sql, [id, data.country, data.city], (err, result) => {
      if (err) return callback(err);
      callback(null, { id_zone: id, ...data });
    });
  },

  // 🔹 Récupérer toutes les zones
  getAll: (callback) => {
    const sql = `SELECT * FROM zones`;
    db.query(sql, callback);
  },

  // 🔹 Récupérer une zone par ID
  getById: (id, callback) => {
    const sql = `SELECT * FROM zones WHERE id_zone = ?`;
    db.query(sql, [id], (err, results) => {
      if (err) return callback(err);
      callback(null, results[0] || null);
    });
  },

  // 🔹 Mettre à jour une zone
  update: (id, data, callback) => {
    const sql = `UPDATE zones SET country = ?, city = ? WHERE id_zone = ?`;
    db.query(sql, [data.country, data.city, id], callback);
  },

  // 🔹 Supprimer une zone
  delete: (id, callback) => {
    const sql = `DELETE FROM zones WHERE id_zone = ?`;
    db.query(sql, [id], callback);
  }
  ,
  // 🔹 Vérifier si une zone existe déjà par country + city
  findByCountryCity: (country, city, callback) => {
    const sql = `SELECT * FROM zones WHERE LOWER(country) = LOWER(?) AND LOWER(city) = LOWER(?) LIMIT 1`;
    db.query(sql, [country, city], (err, results) => {
      if (err) return callback(err);
      callback(null, results.length > 0 ? results[0] : null);
    });
  },
};

export default Zone;
