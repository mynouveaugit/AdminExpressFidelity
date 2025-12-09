import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const DeliveryPartnerZone = {
  // 🔹 Ajouter une relation
  add: (partnerId, zoneId, callback) => {
    const id = uuidv4();

    // Vérifier si déjà existant
    const checkSql = `SELECT * FROM delivery_partner_zones WHERE partner_id = ? AND zone_id = ?`;
    db.query(checkSql, [partnerId, zoneId], (err, results) => {
      if (err) return callback(err);
      if (results.length > 0) {
        return callback(new Error("⚠️ Cette zone est déjà liée à ce partenaire"));
      }

      const insertSql = `INSERT INTO delivery_partner_zones (id_relation, partner_id, zone_id) VALUES (?, ?, ?)`;
      db.query(insertSql, [id, partnerId, zoneId], (err2) => {
        if (err2) return callback(err2);
        callback(null, { id_relation: id, partner_id: partnerId, zone_id: zoneId });
      });
    });
  },

  // 🔹 Supprimer une relation
  remove: (partnerId, zoneId, callback) => {
    const sql = `DELETE FROM delivery_partner_zones WHERE partner_id = ? AND zone_id = ?`;
    db.query(sql, [partnerId, zoneId], callback);
  },

  // 🔹 Récupérer les zones d’un partner
  getZonesByPartner: (partnerId, callback) => {
    const sql = `
      SELECT z.* 
      FROM zones z
      INNER JOIN delivery_partner_zones dpz ON z.id_zone = dpz.zone_id
      WHERE dpz.partner_id = ?
    `;
    db.query(sql, [partnerId], callback);
  },

  // 🔹 Récupérer les partners d’une zone
  getPartnersByZone: (zoneId, callback) => {
    const sql = `
      SELECT p.* 
      FROM delivery_partners p
      INNER JOIN delivery_partner_zones dpz ON p.id_partner = dpz.partner_id
      WHERE dpz.zone_id = ?
    `;
    db.query(sql, [zoneId], callback);
  }
};

export default DeliveryPartnerZone;
