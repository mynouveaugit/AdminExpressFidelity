// models/DeliveryRate.js
import db from "../db/db.js";
import { v4 as uuidv4 } from "uuid";

const DeliveryRate = {
  // 🔹 Créer un tarif
// 🔹 Créer un tarif
  create: async (data) => {
    return new Promise((resolve, reject) => {
      const id_tarif = uuidv4();

      const sql = `
        INSERT INTO delivery_rates (
          id_tarif, min_poids, max_poids, min_volume, max_volume,
          min_valeur, max_valeur, tarif, delai_estime, devise,
          partner_id, zone_depart, zone_arrivee,
          country_depart, city_depart, country_arrive, city_arrive
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        id_tarif,
        data.min_poids || null,
        data.max_poids || null,
        data.min_volume || null,
        data.max_volume || null,
        data.min_valeur || null,
        data.max_valeur || null,
        data.tarif,
        data.delai_estime || null,
        data.devise || "XAF",
        data.partner_id,
        data.zone_depart,
        data.zone_arrivee,
        data.country_depart,
        data.city_depart,
        data.country_arrive,
        data.city_arrive,
      ];

      db.query(sql, values, (err, result) => {
        if (err) return reject(err);
        resolve({ id_tarif, ...data });
      });
    });
  },

  // 🔹 Modifier un tarif
  update: async (id_tarif, data) => {
    return new Promise((resolve, reject) => {
      const fields = [];
      const values = [];

      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          fields.push(`${key} = ?`);
          values.push(val);
        }
      });

      if (fields.length === 0) {
        return reject(new Error("Aucune donnée à mettre à jour"));
      }

      const sql = `UPDATE delivery_rates SET ${fields.join(", ")} WHERE id_tarif = ?`;
      db.query(sql, [...values, id_tarif], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  // 🔹 Supprimer un tarif
  delete: (id_tarif, callback) => {
    db.query(`DELETE FROM delivery_rates WHERE id_tarif = ?`, [id_tarif], callback);
  },

  // 🔹 Récupérer tous les tarifs d’un partenaire
  getByPartner: (partner_id, callback) => {
    db.query(`SELECT * FROM delivery_rates WHERE partner_id = ?`, [partner_id], callback);
  },

  // 🔹 Récupérer un tarif par ID
getById: async (id_tarif) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM delivery_rates WHERE id_tarif = ?";
    db.query(sql, [id_tarif], (err, rows) => {
      if (err) return reject(err);
      resolve(rows && rows.length ? rows[0] : null);
    });
  });
},

};

export default DeliveryRate;
