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
    const cniLink = 'https://i.ibb.co/Nn1RNKdV/Carte-identit-lectronique-fran-aise-2021-recto.png';
    const hashedPassword = await bcrypt.hash('123456789', 10);
// --- SELLERS ---
const sellers = [
  { 
    name: 'Konaté', 
    firstname: 'Oumar', 
    email: 'seller1@example.com', 
    store_name: 'Boutique Oumar', 
    country: 'Côte d’Ivoire', 
    city: 'Abidjan', 
    address: 'Yopougon, Abidjan, Côte d’Ivoire',
    phone_number:'+225070101010'
  },
  { 
    name: 'Sarr', 
    firstname: 'Mame', 
    email: 'seller2@example.com', 
    store_name: 'Chez Mame', 
    country: 'Senegal', 
    city: 'Dakar', 
    address: 'Médina, Dakar, Senegal',
    phone_number:'+221770202020'
  },
  { 
    name: 'Coulibaly', 
    firstname: 'Bakary', 
    email: 'seller3@example.com', 
    store_name: 'Alimentation Bakary', 
    country: 'Mali', 
    city: 'Bamako', 
    address: 'Lafiabougou, Bamako, Mali',
     phone_number: '+223650303030'
  }
];

// --- MANAGERS ---
const managers = [
  { 
    name: 'Diallo', 
    firstname: 'Boubacar', 
    email: 'manager144@example.com', 
    country: 'Mali', 
    city: 'Bamako', 
    address: 'Coura, Bamako, Mali',
    phone_number: '+223650404040'
  },
  { 
    name: 'Diop', 
    firstname: 'Khady', 
    email: 'manageree2@example.com', 
    country: 'Senegal', 
    city: 'Thiès', 
    address: 'Thiès-Nord, Thiès, Senegal',
    phone_number: '+221770505050'
  },
  { 
    name: 'N’Guessan', 
    firstname: 'Serge', 
    email: 'manager3eee@example.com', 
    country: 'Côte d’Ivoire', 
    city: 'Bouaké', 
    address: 'Bouaké-Centre, Bouaké, Côte d’Ivoire',
    phone_number: '+225070606060'
  }
];

// --- ADMINS ---
const admins = [
  { 
    name: 'Samake', 
    firstname: 'Gana', 
    email: 'admin1@example.com', 
    country: 'Senegal', 
    city: 'Dakar', 
    address: 'Plateau, Dakar, Senegal',
     phone_number: '+221770707070'
  },
  { 
    name: 'Ouattara', 
    firstname: 'Adama', 
    email: 'admin2@example.com', 
    country: 'Côte d’Ivoire', 
    city: 'Abidjan', 
    address: 'Cocody, Abidjan, Côte d’Ivoire',
     phone_number:'+225070808080'
  },
  { 
    name: 'Sidibé', 
    firstname: 'Fatoumata', 
    email: 'admin3@example.com', 
    country: 'Mali', 
    city: 'Bamako', 
    address: 'Hippodrome, Bamako, Mali',
    phone_number:'+223650909090'
  }
];


  
    for (const mgr of managers) {
      const id = uuidv4();
      await User.create({
        id,
        name: mgr.name,
        firstname: mgr.firstname,
        email: mgr.email,
         phone_number: mgr.phone_number,
        address: mgr.address,
        country: mgr.country,
        city: mgr.city,
        password: '123456789',
        image: imageBase,
        role: 'manager'
      });
      await Manager.create({ user_id: id });
    }

  

    for (const sel of sellers) {
      const id = uuidv4();
      await User.create({
        id,
        name: sel.name,
        firstname: sel.firstname,
        email: sel.email,
        phone_number: sel.phone_number,
        address: sel.address,
        country: sel.country,
        city: sel.city,
        password: '123456789',
        image: imageBase,
        role: 'seller'
      });
      await Seller.create({ user_id: id, store_name: sel.store_name });
    }

    // --- CLIENTS ---
 const clients = [
  { 
    name: 'Kone', 
    firstname: 'Seidou', 
    email: 'clienwqwwqwet1@example.com', 
    country: 'Senegal', 
    city: 'Dakar', 
    address: 'Dakar-Plateau, Dakar, Senegal',
   phone_number: '+221770001111' // Sénégal
  },
  { 
    name: 'Traoré', 
    firstname: 'Mariame', 
    email: 'clientdddsds2@example.com', 
    country: 'Mali', 
    city: 'Bamako', 
    address: 'Bamako-Koulouba, Bamako, Mali',
   phone_number:'+223650002222' // Mali
  },
  { 
    name: 'Yao', 
    firstname: 'Jean', 
    email: 'clienddcddcdt3@example.com', 
    country: 'Côte d’Ivoire', 
    city: 'Abidjan', 
    address: 'Abidjan-Treichville, Abidjan, Côte d’Ivoire',
    phone_number: '+225050003333' // Côte d’Ivoire
  },
  { 
    name: 'Ndiaye', 
    firstname: 'Cheikh', 
    email: 'clientddcdcdcd4@example.com', 
    country: 'Senegal', 
    city: 'Saint-Louis', 
    address: 'Saint-Louis-Nord, Saint-Louis, Senegal',
    phone_number: '+221770004444' // Sénégal
  }
];

    for (const cli of clients) {
      const id = uuidv4();
      await User.create({
        id,
        name: cli.name,
        firstname: cli.firstname,
        email: cli.email,
       phone_number: cli.phone_number,
        address: cli.address,
        country: cli.country,
        city: cli.city,
        password: '123456789',
        image: imageBase,
        role: 'customer'
      });
      await Client.create({ user_id: id });
    }


    console.log('✅ Utilisateurs insérés avec succès');
  } catch (err) {
    console.error('❌ Erreur insertion utilisateurs :', err);
  } finally {
    db.end();
  }
};

seedUsers();
