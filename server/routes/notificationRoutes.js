import express from 'express';
import NotificationController from '../controllers/NotificationController.js';

const router = express.Router();

router.get('/', NotificationController.getAll);
router.get('/:id', NotificationController.getById);

export default router;
