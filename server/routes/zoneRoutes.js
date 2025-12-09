import express from "express";
import ZoneController from "../controllers/zoneController.js";

const router = express.Router();

router.post("/", ZoneController.addZone);
router.get("/", ZoneController.getAllZones);
router.get("/:id", ZoneController.getZoneById);
router.put("/:id", ZoneController.updateZone);
router.delete("/:id", ZoneController.deleteZone);

export default router;
