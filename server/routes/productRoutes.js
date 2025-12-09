import express from "express";
import multer from "multer";
import { productController } from "../controllers/productControllers.js";  // ⚡ avec "s"
import { categoryController } from "../controllers/categoryControllers.js"; // ⚡ avec "s"

const router = express.Router();
router.get("/categories", categoryController.getAll);
router.get("/:id", productController.getOne);
router.get("/", productController.getAll);
router.get("/categories/:id", categoryController.getOne);
// Config multer
const upload = multer({ storage: multer.memoryStorage() });

// Routes CRUD produit
router.post(
  "/add",
  upload.fields([{ name: "image", maxCount: 1 }]),
  productController.create
);

router.put(
  "/:id",
  upload.fields([{ name: "image", maxCount: 1 }]),
  productController.update
);

router.delete("/:id", productController.delete);
// Routes CRUD catégorie
router.post("/categories", categoryController.create);
router.put("/categories/:id", categoryController.update);
router.delete("/categories/:id", categoryController.delete);

export default router;
