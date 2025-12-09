import db from './db/db.js';
import Order from './models/orderModel.js';
import OrderItem from './models/orderItemModel.js';
import { v4 as uuidv4 } from 'uuid';

const userId = 'f25d589f-388b-4e0c-bcbe-91147cf5d766';
const products = [
  { id: '853a5923-8600-4256-bde7-04d36add47ec', quantity: 3 },
  { id: 'd3708402-078e-4733-bf5a-7516b279eb0d', quantity: 5 },
  { id: '6ea1546d-0d65-4d4f-9946-47f19f8de13b', quantity: 5 }
];

const seedOrder = async () => {
  const orderId = uuidv4();
  const status = 'valide';
  const payed = true;

  try {
    console.log('⏳ Création de la commande...');
    await Order.create(orderId, userId, status, payed);

    for (const product of products) {
      const itemId = uuidv4();
      await OrderItem.create(itemId, orderId, product.id, product.quantity);
    }

    console.log('✅ Commande et produits ajoutés avec succès');
  } catch (err) {
    console.error('❌ Erreur :', err);
  } finally {
    db.end();
  }
};

seedOrder();
