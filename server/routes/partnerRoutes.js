import express from "express";
import PartnerController, { addDeliveries, deleteDelivery, updatePartner } from "../controllers/partnerController.js";

import TypeVehiculeController from "../controllers/TypeVehiculeController.js";
import multer from "multer";
// Import des fonctions du contrôleur
import { 
  addPartnerVehicule, 
  removePartnerVehicule, 
  addPartnerZone, 
  removePartnerZone 
} from "../controllers/ResourceController.js";
import { updateDeliveryProfile } from "../controllers/userControllers.js";
const router = express.Router();

// ⚙️ Configuration de multer pour stocker temporairement les fichiers
const upload = multer({ storage: multer.memoryStorage() }); 

router.get("/vehicules", TypeVehiculeController.getAll);
router.get("/vehicules/:id", TypeVehiculeController.getById);
/**
 * -----------------------------
 * ROUTES POUR LES PARTENAIRES
 * -----------------------------
 */
// ✅ Créer un partenaire (supporte un fichier "cni")
router.post("/", upload.single("cni"), PartnerController.create);

// ✅ Récupérer tous les partenaires
router.get("/", PartnerController.getAll);

// ✅ Récupérer un partenaire par ID
router.get("/:id", PartnerController.getById);

// ✅ Mettre à jour un partenaire (supporte aussi un nouveau fichier "cni")
router.put("/:id", upload.single("cni"), PartnerController.update);

// ✅ Supprimer un partenaire
router.delete("/:id", PartnerController.delete);

// --- Routes TypeVehicule ---
router.post("/vehicules", TypeVehiculeController.create);
router.put("/vehicules/:id", TypeVehiculeController.update);
router.delete("/vehicules/:id", TypeVehiculeController.delete);

router.post("/:id/vehicules", PartnerController.addVehicules);
router.put("/:id/vehicules", PartnerController.updateVehicules);


router.delete("/manual/vehicules/:partnerId/:vehiculeId", PartnerController.unlinkVehicule);


// Ajouter des livreurs à un partenaire manuel
// 📌 Ajouter un livreur à un partenaire manuel
router.post(
  "/:id/deliveries",
  upload.fields([
    { name: "profile", maxCount: 1 }, // photo de profil
    { name: "cni", maxCount: 1 }      // CNI
  ]),
  addDeliveries
);
router.delete("/:partnerId/deliveries/:userId", deleteDelivery);

// Lier une zone
router.post("/:id/zones", PartnerController.addZone);

// Supprimer un lien
router.delete("/:id/zones", PartnerController.removeZone);



// ✅ Créer un tarif pour un partenaire
router.post("/:partnerId/rates", PartnerController.createRate);
// ✅ Récupérer un tarif par ID
router.get("/rates/:id", PartnerController.getRateById);

// ✅ Lister les tarifs d’un partenaire
router.get("/:partnerId/rates", PartnerController.listRates);

// ✅ Modifier un tarif
router.put("/rates/:id", PartnerController.updateRate);

// ✅ Supprimer un tarif
router.delete("/rates/:id", PartnerController.deleteRate);

// routes/partnerRoutes.js
router.put('/:id', updatePartner);
router.delete('/manual/vehicules/:partnerId/:vehiculeId', removePartnerVehicule);
router.post('/zones', addPartnerZone);
router.delete('/:partnerId/zones/:zoneId', removePartnerZone);

// routes/userRoutes.js
router.put('/delivery/:id', updateDeliveryProfile);


export default router;
