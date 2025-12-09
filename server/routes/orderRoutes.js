import express from "express";
import OrderController from "../controllers/orderControllers.js";

const router = express.Router();

/**
 * -----------------------------
 * ROUTES POUR LES COMMANDES
 * -----------------------------
 */

// ✅ Créer une commande (avec ses produits/paniers)
router.post("/", OrderController.create);

// ✅ Récupérer toutes les commandes
router.get("/", OrderController.getAll);

// ✅ Récupérer toutes les commandes validées et payées
router.get("/valid-payed", OrderController.getValidAndPayedOrders);

// ✅ Récupérer une commande par son ID
router.get("/:id", OrderController.getById);

// ✅ Récupérer toutes les commandes d’un utilisateur
router.get("/user/:user_id", OrderController.getByUserId);

// ✅ Mettre à jour le statut d’une commande
router.put("/:order_id/status", OrderController.updateStatus);

// ✅ Supprimer une commande
router.delete("/:id", OrderController.delete);

// ✅ Récupérer les vendeurs impliqués dans une commande
router.get("/:orderId/sellers", OrderController.getSellersByOrderId);

export default router;
