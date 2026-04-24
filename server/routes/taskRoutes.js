import express from "express";
import TaskController from "../controllers/taskController.js";

const router = express.Router();

/**
 * -----------------------------
 * ROUTES POUR LES TÂCHES DE LIVRAISON
 * -----------------------------
 */

// ✅ Récupérer toutes les tâches
router.get("/", TaskController.getAll);

router.get("/seller/:id", TaskController.getTasksBySellerId);
router.get('/delivery/:id', TaskController.getTasksByDeliveryId);
router.get("/:id", TaskController.getById);
// ✅ Créer une tâche de livraison (tout vient du body)
router.post("/", TaskController.createTask);
// ✅ Route pour scanner/entrer le code de récupération (Pick Up)
router.post("/pickup-by-code", TaskController.pickupByCode);
// ✅ Mettre à jour le statut d’une tâche
router.post("/delivery-success", TaskController.deliverySuccess);
router.put("/:id/status", TaskController.updateStatus);
router.put("/:id/fail", TaskController.failDelivery);
router.put("/respond/:idTask", TaskController.respondToTask);
router.put("/:id/cancel", TaskController.cancelTask);
// ✅ NOUVELLE ROUTE : Création d'une tâche par l'admin (avec verifyToken si dispo)
router.post("/admin-task", TaskController.createAdminTask);
router.delete("/:id", TaskController.deleteTask);
router.put("/:id", TaskController.updateTask);

/*
// (facultatif) ✅ Récupérer une tâche par ID
router.get("/:id", TaskController.getById);

// (facultatif) ✅ Mettre à jour le statut d’une tâche
router.put("/:id/status", TaskController.updateStatus);

// (facultatif) ✅ Lister toutes les tâches
router.get("/", TaskController.getAll);

*/




export default router;
