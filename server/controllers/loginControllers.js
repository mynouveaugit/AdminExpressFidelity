import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/users/userModel.js';
import Admin from '../models/users/adminModel.js';
import Manager from '../models/users/managerModel.js';
import Seller from '../models/users/sellerModel.js';
import Client from '../models/users/customerModel.js';
import Delivery from '../models/users/deliveryModel.js';

const login = async (req, res) => {
  try {
    const { identifier, password } = req.body;
   
    console.log('Données reçues pour login:', req.body);
    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Email/Numéro et mot de passe requis' });
    }

    // 1️⃣ Recherche centralisée de l'utilisateur (email ou numéro)
    const user = await new Promise((resolve, reject) => {
      User.findByEmailOrNumber(identifier, (err, results) => {
        if (err) return reject(err);
        resolve(results.length > 0 ? results[0] : null);
      });
    });
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' });
    }

    // 2️⃣ Vérification du mot de passe
    console.log('Password envoyé par le front:', JSON.stringify(password));
    console.log('Hash stocké en BDD:', user.password);
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Résultat bcrypt.compare:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' });
    }

    // =========================================================
    // 🚨 2.5 VÉRIFICATION DU STATUT (LE BLOCAGE EST ICI) 🚨
    // =========================================================
    if (user.status === 'inactive') {
      console.log(`❌ Tentative de connexion bloquée (Compte inactif) : ${user.email}`);
      return res.status(403).json({ 
        success: false, 
        message: "Accès refusé. Votre compte a été désactivé par l'administration." 
      });
    }

    console.log(`✅ Utilisateur connecté: ${user.email}`);

    // 3️⃣ Génération du token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret_key_dev', // 🔑 à stocker en .env
      { expiresIn: '2h' }
    );

    // 4️⃣ Récupération des infos enfant selon le rôle
    let childData = null;

    switch (user.role) {
      case 'admin':
        childData = await new Promise((resolve, reject) => {
          Admin.findByUserId(user.id, (err, results) => {
            if (err) return reject(err);
            resolve(results[0] || null);
          });
        });
        break;
      case 'manager':
        childData = await new Promise((resolve, reject) => {
          Manager.findByUserId(user.id, (err, results) => {
            if (err) return reject(err);
            resolve(results[0] || null);
          });
        });
        break;
      case 'seller':
        childData = await new Promise((resolve, reject) => {
          Seller.findByUserId(user.id, (err, results) => {
            if (err) return reject(err);
            resolve(results[0] || null);
          });
        });
        break;
      case 'customer':
        childData = await new Promise((resolve, reject) => {
          Client.findByUserId(user.id, (err, results) => {
            if (err) return reject(err);
            resolve(results[0] || null);
          });
        });
        break;
      case 'delivery':
        childData = await new Promise((resolve, reject) => {
          Delivery.findByUserId(user.id, (err, results) => {
            if (err) return reject(err);
            resolve(results[0] || null);
          });
        });
        break;
      default:
        console.warn(`⚠️ Aucun modèle enfant pour le rôle "${user.role}"`);
    }

    // 5️⃣ On retire le password avant d’envoyer au front
    const { password: _, ...userWithoutPassword } = user;

    return res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        ...userWithoutPassword,
        details: childData
      }
    });

  } catch (err) {
    console.error('❌ Erreur login :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

export default login;