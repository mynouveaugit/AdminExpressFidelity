import jwt from 'jsonwebtoken';
import User from '../models/users/userModel.js';
import Admin from '../models/users/adminModel.js';
import Manager from '../models/users/managerModel.js';
import Seller from '../models/users/sellerModel.js';
import Client from '../models/users/customerModel.js';
import Delivery from '../models/users/deliveryModel.js';

const verify = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token manquant' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 1️⃣ Décoder et vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_dev');
    const userId = decoded.id;

    // 2️⃣ Récupérer l'utilisateur depuis la base
    const user = await new Promise((resolve, reject) => {
      User.findById(userId, (err, results) => {
        if (err) return reject(err);
        resolve(results.length > 0 ? results[0] : null);
      });
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    // 3️⃣ Récupérer l'enfant selon le rôle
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
    }

    // 4️⃣ Retirer le mot de passe avant de renvoyer au front
    const { password, ...userWithoutPassword } = user;

    return res.json({
      success: true,
      user: {
        ...userWithoutPassword,
        details: childData
      }
    });

  } catch (error) {
    console.error('❌ Erreur de vérification de token :', error);
    return res.status(401).json({ success: false, message: 'Token invalide ou expiré' });
  }
};

export default verify;
