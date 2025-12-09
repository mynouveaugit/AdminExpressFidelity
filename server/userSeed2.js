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
    const imageBase = 'https://i.ibb.co/bjTyLQP6/alexander-hipp-i-EEBWg-Y-6l-A-unsplash.jpg';
    const cniLink = 'https://i.ibb.co/Nn1RNKdV/Carte-identit-lectronique-fran-aise-2021-recto.png';
  const livreurs = [
      { name: 'Traoré', firstname: 'Moussa', email: 'livreur1@example.com', country: 'Mali', city: 'Bamako', caution: 50000 , address: 'Bamako-Coura,Bamako,Mali'},
      { name: 'Kouyaté', firstname: 'Ibrahima', email: 'livreur2@example.com', country: 'Mali', city: 'Bamako', caution: 40000,address: 'Bamako-Coura,Bamako,Mali' },
      { name: 'Koné', firstname: 'Daouda', email: 'livreur3@example.com', country: 'Senegal', city: 'Dakar',address: 'Dakar-Plateau, Dakar, Sénégal', caution: 30000 },
      { name: 'Dieng', firstname: 'Mamadou', email: 'livreur4@example.com', country: 'Senegal', city: 'Dakar', caution: 45000 ,address: 'Dakar-Plateau, Dakar, Sénégal'},
      { name: 'Sow', firstname: 'Amadou', email: 'livreur5@example.com', country: 'Senegal', city: 'Dakar', caution: 35000 ,address: 'Dakar-Plateau, Dakar, Sénégal'},
      { name: 'Coulibaly', firstname: 'Issa', email: 'livreur6@example.com', country: 'Côte d’Ivoire', city: 'Abidjan', caution: 60000,address: 'Abidjan-Cocody, Abidjan, Côte d’Ivoire' },
      { name: 'Fofana', firstname: 'Lassina', email: 'livreur7@example.com', country: 'Côte d’Ivoire', city: 'Abidjan', caution: 55000,address: 'Abidjan-Cocody, Abidjan, Côte d’Ivoire' },
      { name: 'Bamba', firstname: 'Siaka', email: 'livreur8@example.com', country: 'Côte d’Ivoire', city: 'Abidjan', caution: 50000,address: 'Abidjan-Cocody, Abidjan, Côte d’Ivoire' },
      { name: 'Keita', firstname: 'Aboubacar', email: 'livreur9@example.com', country: 'Mali', city: 'Bamako', caution: 40000 , address: 'Bamako-Coura,Bamako,Mali'},
      { name: 'Diakité', firstname: 'Yaya', email: 'livreur10@example.com', country: 'Senegal', city: 'Dakar', caution: 42000 ,address: 'Dakar-Plateau, Dakar, Sénégal'}
    ];

for (const liv of livreurs) {
  const livId = uuidv4();
  
  // Générer une probabilité de fiabilité entre 0.0 et 1.0
  const fiabilite = parseFloat(Math.random().toFixed(2)); // ex: 0.83

  await User.create({
    id: livId,
    name: liv.name,
    firstname: liv.firstname,
    email: liv.email,
    phone_number: '+22370000000',
    address: `${liv.city}-`,
    country: liv.country,
    city: liv.city,
    password: '123456789',
    image: imageBase,
    role: 'delivery'
  });

  await Delivery.create({
    user_id: livId,
    cni: cniLink,
    caution: liv.caution,
    niveau_fiabilite: fiabilite
  });

  console.log(`🚚 Livreur ${liv.firstname} ${liv.name} → fiabilité: ${(fiabilite * 100).toFixed(1)}%`);
}











