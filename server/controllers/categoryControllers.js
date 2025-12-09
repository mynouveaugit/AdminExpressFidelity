import Category from "../models/CategoryModel.js";
import { v4 as uuidv4 } from "uuid";
import Product from "../models/productModel.js";

export const categoryController = {
  // ✅ Ajouter
  create: async (req, res) => {
    try {
      const { nom_categorie } = req.body;

      if (!nom_categorie) {
        return res.status(400).json({ success: false, error: "Nom de catégorie requis" });
      }

      // 🔍 Vérification si déjà existante
      const existing = await Category.findByName(nom_categorie);
      if (existing) {
        return res.status(400).json({ success: false, error: "Cette catégorie existe déjà" });
      }

      const newCategory = await Category.create({
        id: uuidv4(),
        nom_categorie
      });

      res.status(201).json({ success: true, category: newCategory });
    } catch (err) {
      console.error("Erreur création catégorie :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // ✅ Modifier
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nom_categorie } = req.body;

      if (!nom_categorie) {
        return res.status(400).json({ success: false, error: "Nom de catégorie requis" });
      }

      // 🔍 Vérifier si une autre catégorie avec ce nom existe déjà
      const existing = await Category.findByName(nom_categorie);
      if (existing && existing.id !== id) {
        return res.status(400).json({ success: false, error: "Une autre catégorie avec ce nom existe déjà" });
      }

      const updated = await Category.updateById(id, { nom_categorie });
      if (!updated) {
        return res.status(404).json({ success: false, error: "Catégorie non trouvée" });
      }

      res.json({ success: true, category: updated });
    } catch (err) {
      console.error("Erreur update catégorie :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // ✅ Supprimer
delete: async (req, res) => {
    try {
      const { id } = req.params;

      // 1️⃣ Vérifier si la catégorie existe
      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({ success: false, error: "Catégorie non trouvée" });
      }

      // 2️⃣ Vérifier si des produits utilisent cette catégorie
      const products = await new Promise((resolve, reject) => {
        Product.findByCategory(category.nom_categorie, (err, results) => {
          if (err) return reject(err);
          resolve(results);
        });
      });

      if (products.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Impossible de supprimer la catégorie "${category.nom_categorie}" car elle est utilisée par ${products.length} produit(s).`
        });
      }

      // 3️⃣ Supprimer si pas de produits liés
      await Category.deleteById(id);

      res.json({ success: true, message: "Catégorie supprimée avec succès" });
    } catch (err) {
      console.error("Erreur suppression catégorie :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },
  // ✅ Sélectionner une catégorie par ID
  getOne: async (req, res) => {
    try {
      const { id } = req.params;
      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({ success: false, error: "Catégorie non trouvée" });
      }

      res.json({ success: true, category });
    } catch (err) {
      console.error("Erreur getOne catégorie :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // ✅ Lister toutes les catégories
  getAll: async (req, res) => {
    try {
      const categories = await Category.findAll();
     
      res.json({ success: true, categories });
    } catch (err) {
      console.error("Erreur getAll catégories :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  }
};
