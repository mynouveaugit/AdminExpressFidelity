import Product from "../models/productModel.js";
import User from "../models/users/userModel.js";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import FormData from "form-data";

const imgbbAPIKey = "371ffd79ffd8cbe53799be1df6fc59f4"; // ⚠️ stocke ta clé API dans .env

export const productController = {
  // ✅ Ajouter un produit
  create: async (req, res) => {
    try {
      const { nom_produit, category, price, description, poids, seller_id } = req.body;
console.log(nom_produit, category, price, description, poids, seller_id)
      if (!nom_produit || !category || !price || !seller_id) {
        return res.status(400).json({ success: false, error: "Champs obligatoires manquants" });
      }

      // Vérification vendeur existe
      const seller = await new Promise((resolve, reject) => {
        User.findById(seller_id, (err, result) => {
          if (err) reject(err);
          resolve(result.length > 0 ? result[0] : null);
        });
      });
      if (!seller || seller.role !== "seller") {
        return res.status(404).json({ success: false, error: "Vendeur introuvable" });
      }

      // ✅ Upload image produit
      const imageFile = req.files?.image?.[0];
      let productImageUrl = null;
      console.log(imageFile)
  
      if (imageFile) {
        console.log("Uploading product image to imgbb...");
        try {
          const fd = new FormData();
          fd.append("image", imageFile.buffer.toString("base64"));
          const uploadRes = await axios.post(
            `https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`,
            fd,
            { headers: fd.getHeaders(), timeout: 10000 }
          );
          productImageUrl = uploadRes.data.data.url;
        } catch (err) {
          return res.status(502).json({ success: false, error: "Échec upload image produit" });
        }
      }

   const newProduct = await new Promise((resolve, reject) => {
  Product.create({
    id: uuidv4(), 
    nom_produit,
    category,
    price,
    description,
    poids,
    seller_id,
    image: productImageUrl
  }, (err, result) => {
    if (err) return reject(err);
    resolve({ id: result.insertId });
  });
});

    console.log(newProduct)
      res.status(201).json({ success: true, product: newProduct });
    } catch (err) {
      console.error("Erreur création produit :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // ✅ Modifier un produit
// ✅ Modifier un produit
update: async (req, res) => {
  try {
    const { id } = req.params;
    const { nom_produit, category, price, description, poids, seller_id } = req.body;
console.log(nom_produit, category, price, description, poids, seller_id)
    // Vérifier que le produit existe
    const product = await new Promise((resolve, reject) => {
      Product.findById(id, (err, result) => {
        if (err) reject(err);
        resolve(result.length > 0 ? result[0] : null);
      });
    });

    if (!product) {
      return res.status(404).json({ success: false, error: "Produit introuvable" });
    }

    // Vérification vendeur existe si on envoie un nouveau seller_id
    if (seller_id) {
      const seller = await new Promise((resolve, reject) => {
        User.findById(seller_id, (err, result) => {
          if (err) reject(err);
          resolve(result.length > 0 ? result[0] : null);
        });
      });

      if (!seller || seller.role !== "seller") {
        return res.status(404).json({ success: false, error: "Vendeur introuvable" });
      }
    }

    // Gestion de l’image
    let productImageUrl = product.image;
    const imageFile = req.files?.image?.[0];

    if (imageFile) {
      console.log("Uploading updated product image to imgbb...");
      try {
        const fd = new FormData();
        fd.append("image", imageFile.buffer.toString("base64"));
        const uploadRes = await axios.post(
          `https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`,
          fd,
          { headers: fd.getHeaders(), timeout: 10000 }
        );
        productImageUrl = uploadRes.data.data.url;
      } catch (err) {
        return res.status(502).json({ success: false, error: "Échec upload image produit" });
      }
    }

    // Données à mettre à jour
    const updateData = {
      nom_produit: nom_produit || product.nom_produit,
      category: category || product.category,
      price: price || product.price,
      description: description || product.description,
      poids: poids || product.poids,
      seller_id: seller_id || product.seller_id,
      image: productImageUrl,
    };

    await new Promise((resolve, reject) => {
      Product.updateById(id, updateData, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

    res.json({ success: true, message: "Produit mis à jour avec succès" });

  } catch (err) {
    console.error("Erreur update produit :", err);
    res.status(500).json({ success: false, error: err.message });
  }
},


  // ✅ Supprimer un produit
 delete: (req, res) => {
  const { id } = req.params;

  Product.deleteById(id, (err, result) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (!result) return res.status(404).json({ success: false, error: "Produit non trouvé" });
    res.json({ success: true, message: "Produit supprimé" });
  });
},


  // ✅ Sélectionner un produit par ID
getOne: (req, res) => {
  const { id } = req.params;
  console.log("Fetching product with ID:");
  Product.findById(id, (err, product) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (!product) return res.status(404).json({ success: false, error: "Produit non trouvé" });
    res.json({ success: true, product });
  });
},


  // ✅ Lister tous les produits
getAll: (req, res) => {
  Product.findAll((err, results) => {
    if (err) return res.status(500).json({ success: false, error: "Erreur serveur" });
    res.json({ success: true, products: results });
  });
},

};
