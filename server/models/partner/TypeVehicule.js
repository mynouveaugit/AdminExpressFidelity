import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const TypeVehicule = {
  create: (data, callback) => {
    // Vérifier si un véhicule du même nom existe déjà
    const checkSql = `SELECT * FROM type_vehicule WHERE NomVehicule = ?`;

    db.query(checkSql, [data.NomVehicule], (err, results) => {
      if (err) return callback(err);

      if (results.length > 0) {
        // Déjà un véhicule avec ce nom
        return callback(new Error("Un type de véhicule avec ce nom existe déjà."));
      }

      // Sinon on insère
      const idVehicule = uuidv4();
      const sql = `
        INSERT INTO type_vehicule 
        (IdVehicule, NomVehicule, min_capacity, capacity, min_volume, max_volume, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          idVehicule,
          data.NomVehicule,
          data.min_capacity,
          data.capacity,
          data.min_volume,
          data.max_volume,
          data.description,
        ],
        (err) => {
          if (err) return callback(err);
          callback(null, { IdVehicule: idVehicule, ...data });
        }
      );
    });
  },

  update: (id, data, callback) => {
    const sql = `
      UPDATE type_vehicule 
      SET NomVehicule = ?, min_capacity = ?, capacity = ?, min_volume = ?, max_volume = ?, description = ? 
      WHERE IdVehicule = ?
    `;
    db.query(
      sql,
      [
        data.NomVehicule,
        data.min_capacity,
        data.capacity,
        data.min_volume,
        data.max_volume,
        data.description,
        id,
      ],
      (err) => {
        if (err) return callback(err);
        callback(null, { IdVehicule: id, ...data });
      }
    );
  },

  delete: (id, callback) => {
    db.query(`DELETE FROM type_vehicule WHERE IdVehicule = ?`, [id], callback);
  },

  getAll: (callback) => {
    db.query(`SELECT * FROM type_vehicule`, callback);
  },

  getById: (id, callback) => {
    db.query(
      `SELECT * FROM type_vehicule WHERE IdVehicule = ?`,
      [id],
      (err, results) => {
        if (err) return callback(err);
        callback(null, results[0] || null);
      }
    );
  },

  findLinkedVehicules: (vehiculeIds, callback) => {
    if (!vehiculeIds || vehiculeIds.length === 0) return callback(null, []);

    const placeholders = vehiculeIds.map(() => "?").join(",");
    const sql = `
      SELECT vehicule_id, partner_id
      FROM delivery_partner_vehicule
      WHERE vehicule_id IN (${placeholders})
    `;

    db.query(sql, vehiculeIds, (err, rows) => {
      if (err) return callback(err);
      callback(null, rows);
    });
  },
  // 🔹 Récupérer un véhicule par son nom
  findByName: (nomVehicule, callback) => {
    const sql = `SELECT * FROM type_vehicule WHERE NomVehicule = ?`;
    db.query(sql, [nomVehicule], (err, results) => {
      if (err) return callback(err);
      callback(null, results); // retourne un tableau même si un seul élément
    });
  },
};

export default TypeVehicule;
