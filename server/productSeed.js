import db from './db/db.js';
import Product from './models/productModel.js';
import { v4 as uuidv4 } from 'uuid';

/**
 



 */
//
// Remplace ceci par un ID d'utilisateur valide déjà existant en BDD
const userId = 'b96a1318-568f-4af8-8a50-9d9f1dd0089d'; 
  const weight= 1.5 ; // Ajout du poids
const seedProduct = async () => {
  const id = uuidv4();
  const name = 'Soulier sur Mesure Homme'; // Nom 
  const category = 'chaussure'; // Catégorie
  const price = 400.00;
  const image = 'https://i.ibb.co/Y47JhxwQ/3-4.jpg'; // URL image
  const description = 'Soulier sur Mesure Homme'; // Description du produit
  const user_id = userId;

  try {
    console.log('⏳ Connexion MySQL en cours...');

    await Product.create(id, name, category, price, image, description,weight, user_id);

    console.log('✅ Produit inséré avec succès');
  } catch (err) {
    console.error('❌ Échec de création du produit :', err);
  } finally {
    db.end(); // Ferme proprement la connexion à la BDD
  }
};

seedProduct();


