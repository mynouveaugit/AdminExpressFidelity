import db from "../db/db.js";
import TypeVehicule from "../models/partner/TypeVehicule.js";

const TypeVehiculeController = {
  create: async (req, res) => {
    try {
      const data = req.body;

      if (!data.NomVehicule || !data.capacity || !data.max_volume) {
        return res
          .status(400)
          .json({ success: false, message: "⚠️ Nom, capacité et volume max sont requis" });
      }
// Dans TypeVehiculeController.create
TypeVehicule.create(data, (err, result) => {
  if (err) {
    // Si le message contient "existe déjà", on renvoie 400
    if (err.message.includes("existe déjà")) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Erreur création type véhicule",
      error: err,
    });
  }

  res.status(201).json({
    success: true,
    message: "✅ Type véhicule créé avec succès",
    vehicule: result,
  });
});

    } catch (err) {
      res.status(500).json({ success: false, message: "Erreur serveur", error: err.message });
    }
  },

  update: async (req, res) => {
    try {
      const id = req.params.id;
      const data = req.body;

      TypeVehicule.update(id, data, (err, result) => {
        if (err)
          return res.status(500).json({
            success: false,
            message: "Erreur mise à jour type véhicule",
            error: err,
          });

        res.json({
          success: true,
          message: "✅ Type véhicule mis à jour avec succès",
          vehicule: result,
        });
      });
    } catch (err) {
      res.status(500).json({ success: false, message: "Erreur serveur", error: err.message });
    }
  },

 delete: async (req, res) => {
  try {
    const id = req.params.id;

    // 1️⃣ Vérifier si ce type de véhicule est lié à un partenaire
    const linked = await new Promise((resolve, reject) => {
      const sql = "SELECT * FROM delivery_partner_vehicule WHERE vehicule_id = ?";
      db.query(sql, [id], (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });

    if (linked.length > 0) {
      return res.status(400).json({
        success: false,
        message: "⚠️ Impossible de supprimer ce type de véhicule : il est lié à un partenaire",
      });
    }

    // 2️⃣ Supprimer le type de véhicule
    TypeVehicule.delete(id, (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Erreur suppression type véhicule",
          error: err,
        });
      }

      res.json({ success: true, message: "🗑️ Type véhicule supprimé avec succès" });
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Erreur serveur", error: err.message });
  }
},


  getAll: async (req, res) => {
    try {
      TypeVehicule.getAll((err, results) => {
        if (err)
          return res.status(500).json({
            success: false,
            message: "Erreur récupération types véhicules",
            error: err,
          });

        res.json({ success: true, vehicules: results });
      });
    } catch (err) {
      res.status(500).json({ success: false, message: "Erreur serveur", error: err.message });
    }
  },

  getById: async (req, res) => {
    try {
      const id = req.params.id;
      TypeVehicule.getById(id, (err, vehicule) => {
        if (err)
          return res.status(500).json({
            success: false,
            message: "Erreur récupération type véhicule",
            error: err,
          });

        if (!vehicule)
          return res.status(404).json({ success: false, message: "Type véhicule introuvable" });

        res.json({ success: true, vehicule });
      });
    } catch (err) {
      res.status(500).json({ success: false, message: "Erreur serveur", error: err.message });
    }
  },
};

export default TypeVehiculeController;
