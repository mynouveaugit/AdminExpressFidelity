import db from '../../db/db.js';

const Delivery = {

async create(data) {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO livreurs 
        (user_id, cni, caution, niveau_fiabilite, partner_id, statut, nom_entreprise, id_vehicule, id_zone_base, id_zone_couverte, latitude, longitude) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(sql, [
        data.user_id,
        data.cni,
        data.caution,
        data.niveau_fiabilite,
        data.partner_id,
        data.statut,
        data.nom_entreprise, // ✅ Vérifie que cette ligne existe bien ici !
        data.id_vehicule,
        data.id_zone_base,
        data.id_zone_couverte,
        data.latitude,
        data.longitude
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  },


  findByUserId: (user_id, callback) => {
    db.query('SELECT * FROM livreurs WHERE user_id = ?', [user_id], callback);
  },



// models/users/deliveryModel.js
updateByUserId: async (user_id, data) => {
    return new Promise((resolve, reject) => {
      const allowedFields = [
        'cni', 'caution', 'niveau_fiabilite', 'statut', 
        'nom_entreprise', 'id_vehicule', 'id_zone_base', 
        'id_zone_couverte', 'latitude', 'longitude'
      ];

      const fields = [];
      const values = [];

      Object.keys(data).forEach((key) => {
        if (allowedFields.includes(key)) {
          fields.push(`${key} = ?`);
          // Logique métier : si on passe en freelance, on vide le nom de l'entreprise
          if (key === 'statut' && data[key] === 'Freelance') {
             fields.push(`nom_entreprise = NULL`);
          }
          values.push(data[key]);
        }
      });

      if (fields.length === 0) return resolve(null);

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
