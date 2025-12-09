import db from './db/db.js';
import User from './models/users/userModel.js';
import Admin from './models/users/adminModel.js';
import Seller from './models/users/sellerModel.js';
import Client from './models/users/customerModel.js';
import Manager from './models/users/managerModel.js';
import Delivery from './models/users/deliveryModel.js';
import Pickup from './models/users/pickupModel.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const seedUsers = async () => {
  try {
    console.log('⏳ Insertion des utilisateurs...');

    const imageBase = 'https://i.ibb.co/bjTyLQP6/alexander-hipp-i-EEBWg-Y-6l-A-unsplash.jpg';

    // --- ADMIN ---
    const adminId = uuidv4();
    await User.create({
      id: adminId,
      name: 'Samake',
      firstname: 'Gana',
      email: 'aly@56example.com',
      phone_number: '+221878093080',
      address: 'Dakar-Plateau',
      country: 'Senegal',
      city: 'Dakar',
      password: '123456789',
      image: imageBase,
      role: 'admin'
    });
    await Admin.create({ user_id: adminId });

    // --- MANAGER ---
    const managerId = uuidv4();
    await User.create({
      id: managerId,
      name: 'Diallo',
      firstname: 'Boubacar',
      email: 'manager1@example.com',
     phone_number: '+22377889900',
      address: 'Bamako-Coura',
      country: 'Mali',
      city: 'Bamako',
      password: '123456789',
      image: imageBase,
      role: 'manager'
    });
    await Manager.create({ user_id: managerId });

    // --- SELLER ---
    const sellerId = uuidv4();
    await User.create({
      id: sellerId,
      name: 'Konaté',
      firstname: 'Oumar',
      email: 'vendeur1@example.com',
    phone_number: '+22505050505',
      address: 'Abidjan-Yopougon,Abidjan,Côte d’Ivoire',
      country: 'Côte d’Ivoire',
      city: 'Abidjan',
      password: '123456789',
      image: imageBase,
      role: 'seller'
    });
    await Seller.create({ user_id: sellerId, store_name: 'Boutique Oumar' });

    // --- CLIENT ---
    const clientId = uuidv4();
    await User.create({
      id: clientId,
      name: 'Kone',
      firstname: 'Seidou',
      email: 'seidou@example.com',
     phone_number:'+221770000000',
      address: 'Dakar-Plateau,Dakar,Senegal',
      country: 'Senegal',
      city: 'Dakar',
      password: '123456789',
      image: imageBase,
      role: 'customer'
    });
    await Client.create({ user_id: clientId });
    console.log('✅ Utilisateurs insérés avec succès');
  } catch (err) {
    console.error('❌ Erreur insertion utilisateurs :', err);
  } finally {
    db.end();
  }
};

seedUsers();
