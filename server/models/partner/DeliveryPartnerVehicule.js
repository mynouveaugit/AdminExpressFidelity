import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const DeliveryPartnerVehicule = {
  add: (partnerId, vehiculeId, callback) => {
    const id = uuidv4(); // UUID pour la relation
    const sql = `INSERT INTO delivery_partner_vehicule (id, partner_id, vehicule_id) VALUES (?, ?, ?)`;
    db.query(sql, [id, partnerId, vehiculeId], callback);
  },

  remove: (partnerId, vehiculeId, callback) => {
    const sql = `DELETE FROM delivery_partner_vehicule WHERE partner_id = ? AND vehicule_id = ?`;
    db.query(sql, [partnerId, vehiculeId], callback);
  },

  getByPartner: (partnerId, callback) => {
    const sql = `
      SELECT v.*
      FROM delivery_partner_vehicule dpv
      JOIN type_vehicule v ON dpv.vehicule_id = v.IdVehicule
      WHERE dpv.partner_id = ?
    `;
    db.query(sql, [partnerId], callback);
  }
};

export default DeliveryPartnerVehicule;
