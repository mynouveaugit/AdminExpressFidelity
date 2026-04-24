import express from 'express';
import login from '../controllers/loginControllers.js';
import verify from '../controllers/verifyControllers.js';
import { updateProfile } from '../controllers/authController.js'; // Nouveau

const router = express.Router();

router.post('/login', login);
router.get('/me', verify); // Utilise ton contrôleur verify existant
router.put('/update', updateProfile); // Route pour les paramètres

export default router;