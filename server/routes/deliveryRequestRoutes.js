/*

// routes/deliveryRequestRoutes.js
import express from 'express';
import DeliveryRequestController from '../controllers/DeliveryRequestController.js';

const router = express.Router();


router.get('/', DeliveryRequestController.getAll);
// Créer une demande de livraison
router.post('/create', DeliveryRequestController.createRequest);

// Mettre à jour le statut d'une demande
router.put('/update_status/:id', DeliveryRequestController.updateStatus);

// Récupérer une demande de livraison par ID
router.get('/:id', DeliveryRequestController.getById);

router.get('/by-order/:orderId',DeliveryRequestController.getByOrderId);

router.get('/by-partner/:partnerId', DeliveryRequestController.getByPartnerId);

router.get('/partners/with-requests', DeliveryRequestController.getPartnersInRequests);


export default router;

*/
