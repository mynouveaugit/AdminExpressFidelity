import express from "express";
import DashboardController from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/summary", DashboardController.getSummary);

export default router;