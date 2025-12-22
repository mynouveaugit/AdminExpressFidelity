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
// ✅ Mettre à jour le statut d’une tâche
router.put("/:id/status", TaskController.updateStatus);

router.put("/respond/:idTask", TaskController.respondToTask);

/*
// (facultatif) ✅ Récupérer une tâche par ID
router.get("/:id", TaskController.getById);

// (facultatif) ✅ Mettre à jour le statut d’une tâche
router.put("/:id/status", TaskController.updateStatus);

// (facultatif) ✅ Lister toutes les tâches
router.get("/", TaskController.getAll);

*/




export default router;
