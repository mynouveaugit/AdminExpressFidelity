import db from '../../db/db.js';

const Delivery = {
async create(data) {
    return new Promise((resolve, reject) => {
      db.query(
        `INSERT INTO livreurs 
          (user_id, cni, caution, niveau_fiabilite, partner_id, nomVehicule) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [data.user_id, data.cni, data.caution, data.niveau_fiabilite, data.partner_id || null, data.nomVehicule || null],
        (err, result) => {
          if (err) reject(err);
          else resolve(result);
        }
      );
    });
  },

  findByUserId: (user_id, callback) => {
    db.query('SELECT * FROM livreurs WHERE user_id = ?', [user_id], callback);
  },



      // models/users/sellerModel.js
 updateByUserId: async (data) => {
    return new Promise((resolve, reject) => {
      if (!data || typeof data !== "object") {
        return reject(new Error("Les données à mettre à jour sont invalides"));
      }

      const { user_id, ...updates } = data;
      const fields = [];
      const values = [];

      Object.keys(updates).forEach((key) => {
        if (updates[key] !== undefined && updates[key] !== null && updates[key] !== "") {
          fields.push(`${key} = ?`);
          values.push(updates[key]);
        }
      });

      if (fields.length === 0) {
        return resolve(null);
      }

      const sql = `UPDATE livreurs SET ${fields.join(", ")} WHERE user_id = ?`;
      db.query(sql, [...values, user_id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },


   async getTasksByLivreurId(livreur_id) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          t.id AS task_id,
          t.reference,
          t.nomPartner,
          t.tarif,
          t.status,
          t.date,
          t.modeLivraison,
          t.modePaiement,
          m.id AS mission_id,
          m.status AS mission_status
        FROM missions m
        JOIN mission_tasks mt ON m.id = mt.mission_id
        JOIN tasks t ON mt.task_id = t.id
        WHERE m.livreur_id = ?
        ORDER BY t.date DESC
      `;
      db.query(sql, [livreur_id], (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    });
  },

   async getTasksByLivreurId(livreur_id) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          td.id_task_delivery AS task_id,
          td.reference,
          td.nom_partner,
          td.tarif,
          td.statut AS task_status,
          td.date,
          td.mode_livraison,
          td.mode_paiement,
          m.id_mission AS mission_id,
          m.instruction,
          m.date_creation AS mission_created_at
        FROM mission m
        JOIN task_delivery td ON m.id_task_delivery = td.id_task_delivery
        WHERE m.id_livreur = ?
        ORDER BY td.date DESC
      `;
      db.query(sql, [livreur_id], (err, results) => {
        if (err) {
          console.error("Erreur SQL getTasksByLivreurId :", err);
          return reject(err);
        }
        resolve(results || []);
      });
    });
  },

};

export default Delivery;
