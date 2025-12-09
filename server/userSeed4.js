import db from './db/db.js';
import Country from './models/users/Country.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const seedData = async () => {
  try {
    console.log('⏳ Insertion des pays...');
    const countries = [
      {nom:'Mali',code:'ML'}, {nom:'Côte d’Ivoire',code:'CI'}, {nom:'Senegal',code:'SN'}
    ];

 

    for (const c of countries) {
      const id = uuidv4();
      await Country.create({name: c.nom, code: c.code });
    }
    console.log('✅ Pays insérés avec succès');

    console.log('⏳ Insertion des utilisateurs...');
    const imageBase = 'https://i.ibb.co/bjTyLQP6/alexander-hipp-i-EEBWg-Y-6l-A-unsplash.jpg';
    const hashedPassword = await bcrypt.hash('123456789', 10);

    // ... ton code d’insertion des managers, sellers, admins, clients comme tu l’as déjà

    console.log('✅ Utilisateurs insérés avec succès');
  } catch (err) {
    console.error('❌ Erreur insertion seed :', err);
  } finally {
    db.end();
  }
};

seedData();
