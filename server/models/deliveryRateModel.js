// models/DeliveryRate.js
import db from "../db/db.js";
import { v4 as uuidv4 } from "uuid";

const DeliveryRate = {
create: (data) => {
    return new Promise((resolve, reject) => {
      const id_tarif = uuidv4();
      const sql = `
        INSERT INTO delivery_rates (
          id_tarif, partner_id, 
          zone_depart, zone_arrivee, 
          country_depart, city_depart, quartier_depart,
          country_arrive, city_arrive, quartier_arrivee,
          min_poids, max_poids, 
          min_volume, max_volume, 
          min_valeur, max_valeur, 
          tarif, delai_estime, devise
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        id_tarif,
        data.partner_id,
        data.zone_depart,
        data.zone_arrivee,
        data.country_depart,
        data.city_depart,
        data.quartier_depart || null, // Gère le cas vide
        data.country_arrive,
        data.city_arrive,
        data.quartier_arrivee || null, // Gère le cas vide
        data.min_poids,
        data.max_poids,
        data.min_volume,
        data.max_volume,
        data.min_valeur,
        data.max_valeur,
        data.tarif,
        data.delai_estime,
        data.devise || 'XAF'
      ];

      db.query(sql, params, (err, result) => {
        if (err) {
          console.error("❌ Erreur SQL (Create Rate):", err);
          return reject(err);
        }
        resolve({ id: id_tarif, ...data });
      });
    });
  },

  update: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = `
        UPDATE delivery_rates 
        SET 
          zone_depart = ?, 
          zone_arrivee = ?, 
          country_depart = ?, 
          city_depart = ?, 
          quartier_depart = ?,
          country_arrive = ?, 
          city_arrive = ?, 
          quartier_arrivee = ?,
          min_poids = ?, 
          max_poids = ?, 
          min_volume = ?, 
          max_volume = ?, 
          min_valeur = ?, 
          max_valeur = ?, 
          tarif = ?, 
          delai_estime = ?, 
          devise = ?
        WHERE id_tarif = ?
      `;

      const params = [
        data.zone_depart,
        data.zone_arrivee,
        data.country_depart,
        data.city_depart,
        data.quartier_depart || null,
        data.country_arrive,
        data.city_arrive,
        data.quartier_arrivee || null,
        data.min_poids,
        data.max_poids,
        data.min_volume,
        data.max_volume,
        data.min_valeur,
        data.max_valeur,
        data.tarif,
        data.delai_estime,
        data.devise,
        id
      ];

      db.query(sql, params, (err, result) => {
        if (err) {
          console.error("❌ Erreur SQL (Update Rate):", err);
          return reject(err);
        }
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
