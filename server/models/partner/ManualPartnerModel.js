// models/partners/ManualPartnerModel.js
import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const ManualPartner = {
  create: (data, callback) => {
    const id_manual = uuidv4();
    const sql = `
      INSERT INTO manual_partners 
      (id_manual, id_partner, nom_structure, adresse_structure, contact_structure, numero_immatricule, manager_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      id_manual,
      data.id_partner,
      data.nom_structure,
      data.adresse_structure,
      data.contact_structure,
      data.numero_immatricule,
      data.user_id || null  // si un user est fourni, on le stocke
    ], (err) => {
      if (err) return callback(err);
      callback(null, { id_manual, ...data });
    });
  },

  // 🔹 Lier un user manager à un manual_partner
  linkUserToManual: (id_manual, user_id, callback) => {
    const sql = `UPDATE manual_partners SET manager_id = ? WHERE id_manual = ?`;
    db.query(sql, [user_id, id_manual], (err) => {
      if (err) return callback(err);
      // Puis mettre à jour la table managers
      const sqlManager = `UPDATE managers SET manual_partner_id = ? WHERE user_id = ?`;
      db.query(sqlManager, [id_manual, user_id], (err2) => {
        if (err2) return callback(err2);
        callback(null, { id_manual, user_id });
      });
    });
  },

  getByPartnerId: (id_partner, callback) => {
    db.query("SELECT * FROM manual_partners WHERE id_partner = ?", [id_partner], (err, results) => {
      if (err) return callback(err);
      callback(null, results[0] || null);
    });
  },

  update: (id_manual, data, callback) => {
    const sql = `
      UPDATE manual_partners
      SET nom_structure = ?, adresse_structure = ?, contact_structure = ?, numero_immatricule = ?
      WHERE id_manual = ?
    `;
    db.query(sql, [
      data.nom_structure,
      data.adresse_structure,
      data.contact_structure,
      data.numero_immatricule,
      id_manual
    ], callback);
  },

  delete: (id_manual, callback) => {
    db.query("DELETE FROM manual_partners WHERE id_manual = ?", [id_manual], callback);
  }
};

export default ManualPartner;
