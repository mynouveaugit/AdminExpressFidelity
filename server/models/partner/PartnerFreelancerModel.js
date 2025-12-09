import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const PartnerFreelancer = {
  create: (data, callback) => {
    const id_freelancer = uuidv4();
    const sql = `
      INSERT INTO partner_freelancers 
      (id_freelancer, id_partner, cni, caution, niveau_fiabilite, adresse_structure, contact_structure)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      id_freelancer,
      data.id_partner,
      data.cni,
      data.caution,
      data.niveau_fiabilite,
      data.adresse_structure,
      data.contact_structure
    ], (err) => {
      if (err) return callback(err);
      callback(null, { id_freelancer, ...data });
    });
  },

  getByPartnerId: (id_partner, callback) => {
    db.query("SELECT * FROM partner_freelancers WHERE id_partner = ?", [id_partner], (err, results) => {
      if (err) return callback(err);
      callback(null, results[0] || null);
    });
  },

  update: (id_freelancer, data, callback) => {
    const sql = `
      UPDATE partner_freelancers
      SET cni = ?, caution = ?, niveau_fiabilite = ?, adresse_structure = ?, contact_structure = ?
      WHERE id_freelancer = ?
    `;
    db.query(sql, [
      data.cni,
      data.caution,
      data.niveau_fiabilite,
      data.adresse_structure,
      data.contact_structure,
      id_freelancer
    ], callback);
  },

  delete: (id_freelancer, callback) => {
    db.query("DELETE FROM partner_freelancers WHERE id_freelancer = ?", [id_freelancer], callback);
  }
};

export default PartnerFreelancer;
