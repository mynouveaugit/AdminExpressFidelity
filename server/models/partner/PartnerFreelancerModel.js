import db from "../../db/db.js";

const PartnerFreelancer = {
  /**
   * 📌 Créer un lien partenaire pour un livreur freelance
   * Inclut désormais l'ID du véhicule associé.
   */
  create: (data, callback) => {
    const sql = `
      INSERT INTO partner_freelancers 
      (id_freelancer, id_partner, id_vehicule, adresse_structure, contact_structure)
      VALUES (?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      data.id_freelancer, // ID de l'utilisateur (livreur)
      data.id_partner,    // ID du partenaire créé
      data.id_vehicule,   // ✅ Ajout de l'ID véhicule
      data.adresse_structure,
      data.contact_structure
    ], (err) => {
      if (err) return callback(err);
      callback(null, data);
    });
  },

  /**
   * 📌 Récupérer les détails freelance par l'ID du partenaire
   */
  getByPartnerId: (id_partner, callback) => {
    db.query("SELECT * FROM partner_freelancers WHERE id_partner = ?", [id_partner], (err, results) => {
      if (err) return callback(err);
      callback(null, results[0] || null);
    });
  },

  /**
   * 📌 Mettre à jour les informations du freelance
   * Permet de modifier le véhicule, l'adresse ou le contact.
   */
  update: (id_freelancer, data, callback) => {
    const sql = `
      UPDATE partner_freelancers
      SET id_vehicule = ?, adresse_structure = ?, contact_structure = ?
      WHERE id_freelancer = ?
    `;
    db.query(sql, [
      data.id_vehicule, // ✅ Mise à jour du véhicule possible
      data.adresse_structure,
      data.contact_structure,
      id_freelancer
    ], callback);
  },

  /**
   * 📌 Supprimer l'entrée freelance
   */
  delete: (id_freelancer, callback) => {
    db.query("DELETE FROM partner_freelancers WHERE id_freelancer = ?", [id_freelancer], callback);
  }
};

export default PartnerFreelancer;