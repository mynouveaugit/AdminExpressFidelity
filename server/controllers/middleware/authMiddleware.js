// middleware/authMiddleware.js (ou le nom de votre fichier de middleware JWT)

import jwt from 'jsonwebtoken';
import User from '../models/users/userModel.js'; // Adaptez le chemin vers votre modèle

export const verifyToken = (req, res, next) => {
  // 1. Récupération du token dans le header "Authorization: Bearer <token>"
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: "Accès refusé. Aucun token fourni." });
  }

  const token = authHeader.split(' ')[1];

  // 2. Vérification de la validité du token JWT
  jwt.verify(token, process.env.JWT_SECRET || 'secret_key_dev', (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, message: "Token invalide ou expiré." });
    }

    // =========================================================
    // 🚨 3. LA SÉCURITÉ ABSOLUE : VÉRIFICATION EN BASE DE DONNÉES
    // =========================================================
    // On cherche l'utilisateur dans la base avec l'ID contenu dans le token
    User.findById(decoded.id, (dbErr, results) => {
      if (dbErr) {
        return res.status(500).json({ success: false, message: "Erreur serveur." });
      }
      
      if (!results || results.length === 0) {
        return res.status(404).json({ success: false, message: "Utilisateur introuvable." });
      }

      const currentUser = results[0];

      // SI LE COMPTE EST INACTIF, ON BLOQUE TOUT, PEU IMPORTE LE TOKEN !
      if (currentUser.status === 'inactive') {
        return res.status(403).json({ 
          success: false, 
          message: "Accès refusé. Votre compte a été désactivé." 
        });
      }

      // Si tout est bon (token valide ET compte actif), on laisse passer
      req.user = decoded; // On attache les infos de l'utilisateur à la requête
      next(); // Passe à la fonction suivante (le contrôleur)
    });
  });
};