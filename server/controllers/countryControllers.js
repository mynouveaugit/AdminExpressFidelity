import Country from "../models/users/Country.js";

export const countryController = {
  // Ajouter
   create: async (req, res) => {
    try {
      const { name, code } = req.body;
      if (!name || !code) {
        return res.status(400).json({ success: false, error: "Nom et code requis" });
      }

      const newCountry = await Country.create({ name, code });
      res.status(201).json({ success: true, country: newCountry });
    } catch (err) {
      console.error("Erreur création pays :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // Modifier
update: async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code } = req.body;
    const updated = await Country.update(id, { name, code });
    if (!updated) {
      return res.status(404).json({ success: false, error: "Pays non trouvé" });
    }
    res.json({ success: true, message: "Pays mis à jour" });
  } catch (err) {
    console.error("Erreur update pays :", err);
    res.status(500).json({ success: false, error: err.message });
  }
},

// Supprimer
  delete: async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si ce pays est utilisé par un user
    console.log("fjfjfjjfjf ffjfjjf fjfjjffj")
    const used = await Country.hasUsers(id);
    if (used) {
      return res.status(400).json({
        success: false,
        error: "Ce pays est utilisé par au moins un utilisateur, suppression impossible."
      });
    }

    const deleted = await Country.delete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Pays non trouvé" });
    }

    res.json({ success: true, message: "Pays supprimé" });
  } catch (err) {
    console.error("Erreur suppression pays :", err);
    res.status(500).json({ success: false, error: err.message });
  }
}
,

  // Récupérer un pays
getOne: async (req, res) => {
  try {
    const { id } = req.params;
    const country = await Country.findById(id);
    if (!country) {
      return res.status(404).json({ success: false, error: "Pays non trouvé" });
    }
    res.json({ success: true, country });
  } catch (err) {
    console.error("Erreur getOne pays :", err);
    res.status(500).json({ success: false, error: err.message });
  }
}
,

  // Lister tous
  getAll: (req, res) => {
    Country.findAll((err, countries) => {
      if (err) {
        console.error("Erreur getAll pays :", err);
        return res.status(500).json({ success: false, error: err.message });
      }
      res.json({ success: true, countries });
    });
  },

};
