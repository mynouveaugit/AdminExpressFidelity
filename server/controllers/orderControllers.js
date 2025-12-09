import Order from "../models/OrderModel.js";
import Panier from "../models/PanierModel.js";
import db from "../db/db.js";

const OrderController = {
  // 🔹 Créer une commande avec paniers
  create: async (req, res) => {
    try {
      const { user_id, products } = req.body;
      console.log("Données reçues pour création de commande:");

      if (!user_id || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ message: "⚠️ user_id et products sont requis" });
      }

      // Vérification des produits
      const productIds = products.map(p => p.product_id);
      const [rows] = await db.promise().query(
        `SELECT id FROM products WHERE id IN (?)`,
        [productIds]
      );
      if (rows.length !== productIds.length) {
        return res.status(400).json({ message: "⚠️ Certains produits n'existent pas" });
      }

      for (const item of products) {
        if (!item.quantite || item.quantite <= 0) {
          return res.status(400).json({ message: "⚠️ Quantité invalide pour un produit" });
        }
      }

      // Créer l'order
      const orderData = { user_id };
      const order = await new Promise((resolve, reject) => {
        Order.create(orderData, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });

      const order_id = order.id_order;

      // Créer les paniers liés
      const panierItems = products.map(p => ({
        order_id,
        product_id: p.product_id,
        quantite: p.quantite
      }));

      await new Promise((resolve, reject) => {
        Panier.createMany(panierItems, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });

      res.status(201).json({
        message: "✅ Commande créée avec succès",
        order_id,
        products: panierItems
      });

    } catch (err) {
      console.error("Erreur lors de la création de commande:", err);

      // rollback si order créé mais panier échoué
      if (err && err.order_id) {
        try {
          await new Promise((resolve, reject) => {
            Order.deleteById(err.order_id, (delErr) => {
              if (delErr) return reject(delErr);
              resolve();
            });
          });
        } catch (rollbackErr) {
          console.error("Erreur rollback:", rollbackErr);
        }
      }

      res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
  },

  // 🔹 Récupérer une commande par ID
  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const order = await Order.getById(id);

      if (!order) {
        return res.status(404).json({ message: "Commande introuvable" });
      }

      res.json(order);
    } catch (err) {
      console.error("Erreur getById:", err);
      res.status(500).json({ message: "Erreur serveur", error: err });
    }
  },

  // 🔹 Récupérer toutes les commandes d’un utilisateur
  getByUserId: (req, res) => {
    const { user_id } = req.params;

    Order.findByUserId(user_id, (err, orders) => {
      if (err) {
        console.error("Erreur getByUserId:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      res.json(orders);
    });
  },

  // 🔹 Récupérer toutes les commandes (admin)
  getAll: (req, res) => {
      

    Order.getAll((err, orders) => {
      if (err) {
        console.error("Erreur getAll:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      res.json(orders);
    });
  },

  // 🔹 Mettre à jour statut
  updateStatus: (req, res) => {
    const { order_id } = req.params;
    const { status } = req.body;

    Order.updateStatus(order_id, status, (err, result) => {
      if (err) {
        console.error("Erreur updateStatus:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      res.json({ message: "✅ Statut mis à jour avec succès", result });
    });
  },

  // 🔹 Supprimer commande (+ paniers liés via ON DELETE CASCADE)
  delete: (req, res) => {
    const { id } = req.params;

    Order.deleteById(id, (err, result) => {
      if (err) {
        console.error("Erreur delete:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }
      res.json({ message: "🗑️ Commande supprimée avec succès", result });
    });
  },

  // 🔹 Récupérer commandes validées et payées
  getValidAndPayedOrders: async (req, res) => {
    try {
      const orders = await Order.getValidatedAndPayedOrdersWithDetails();
      res.status(200).json(orders);
    } catch (err) {
      console.error("Erreur getValidAndPayedOrders:", err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // 🔹 Récupérer vendeurs liés à une commande
  getSellersByOrderId: async (req, res) => {
    try {
      const { orderId } = req.params;

      if (!orderId) {
        return res.status(400).json({ message: "⚠️ orderId manquant" });
      }

      const sellers = await Order.getSellersByOrderId(orderId);

      if (!sellers || sellers.length === 0) {
        return res.status(404).json({ message: "Aucun vendeur trouvé pour cette commande" });
      }

      res.status(200).json({ sellers });
    } catch (err) {
      console.error("Erreur getSellersByOrderId:", err);
      res.status(500).json({ message: "Erreur serveur", error: err });
    }
  }
};

export default OrderController;
