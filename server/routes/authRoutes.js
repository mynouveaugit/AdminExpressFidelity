// routes/authRoutes.js

import express from 'express';
import login from '../controllers/loginControllers.js';
import verify from '../controllers/verifyControllers.js'; // à créer

const router = express.Router();

router.post('/login', login);
router.get('/verify', verify); // ajouter ceci

export default router;



