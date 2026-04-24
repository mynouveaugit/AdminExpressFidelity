import express from 'express';

import {toggleUserStatus,getSellers,getDeliveries, deleteUser,createUser,updateUser, getAllUsers,getUserById ,countryController, getTasksForLivreur, updatePassword} from '../controllers/userControllers.js';
import multer from 'multer';

const router = express.Router();
router.get('/deliveries/all', getDeliveries); // 👈 Route pour les livreurs
router.get('/sellers/all', getSellers);
router.get("/country", countryController.getAll);
router.get('/:id',getUserById);
router.get('/', getAllUsers);
router.get("/country/:id", countryController.getOne);
router.delete("/:id", deleteUser);
// Config multer
const upload = multer({ storage: multer.memoryStorage() });

// Route pour ajout utilisateur
router.post(
  "/add",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "cni", maxCount: 1 }
  ]),
  createUser
);
router.put(
  "/update/:id",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "cni", maxCount: 1 }
  ]),
  updateUser
);

router.post("/createcountry", countryController.create);
router.put("/country/:id", countryController.update);
router.delete("/country/:id", countryController.delete);

router.get("/delivery/:id/tasks", getTasksForLivreur);

router.put("/update-password/:id", updatePassword);

router.put('/toggle-status/:id', toggleUserStatus);
export default router;





