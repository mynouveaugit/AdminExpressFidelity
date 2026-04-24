import db from '../../db/db.js';
import bcrypt from 'bcryptjs';

const saltRounds = 10;

const User = {
  /**
   * Crée un nouvel utilisateur
   * @param {Object} data
   */
  create: async (data) => {
     // ✅ On s'assure que le mot de passe est une string et on enlève les espaces
    const passwordToHash = String(data.password).trim();
    const hashedPassword = await bcrypt.hash(passwordToHash, saltRounds);

    
   return new Promise((resolve, reject) => {
     
   const sql = `
        INSERT INTO users 
        (id, name, firstname, email, phone_number, address, country, city, quartier, password, image, role)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(sql, [
        data.id,
        data.name,
        data.firstname,
        data.email,
        data.phone_number,
        data.address,
        data.country,
        data.city,
        data.quartier, // ✅ Nouveau champ quartier
        hashedPassword,
        data.image,
        data.role
      ], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  findAll: (callback) => {
    db.query('SELECT * FROM users', callback);
  },

 findById: (id, callback) => {
    const sql = `SELECT * FROM users WHERE id = ? LIMIT 1`;
    db.query(sql, [id], async (err, results) => {
      if (err) return callback(err, null);
      if (results.length === 0) return callback(null, []);

      const user = results[0];

      try {
        let childTable = null;
        switch (user.role) {
          case 'admin':
            childTable = 'admins';
            break;
          case 'manager':
            childTable = 'managers';
            break;
          case 'seller':
            childTable = 'sellers';
            break;
          case 'customer':
            childTable = 'clients';
            break;
          case 'delivery':
            childTable = 'livreurs';
            break;
          case 'agency':
            childTable = 'agencies';
            break;
          default:
            childTable = null;
        }

        if (childTable) {
          const childSql = `SELECT * FROM ${childTable} WHERE user_id = ? LIMIT 1`;
          db.query(childSql, [user.id], (childErr, childResults) => {
            if (childErr) return callback(childErr, null);
            user.details = childResults.length > 0 ? childResults[0] : null;
            callback(null, [user]);
          });
        } else {
          user.details = null;
          callback(null, [user]);
        }
      } catch (childError) {
        console.error("Erreur lors de la récupération des données enfant :", childError);
        callback(null, [user]); // retourne au moins l'utilisateur même si erreur
      }
    });
  },

deleteById: (id) => { // Suppression de l'argument callback ici
    return new Promise((resolve, reject) => {
      const getUserSql = `SELECT role FROM users WHERE id = ? LIMIT 1`;
      
      db.query(getUserSql, [id], (err, results) => {
        if (err) return reject(err);
        if (results.length === 0) return resolve({ message: "Utilisateur non trouvé" });

        const role = results[0].role;
        const roleTableMap = {
          'admin': 'admins', 'manager': 'managers', 'seller': 'sellers',
          'customer': 'clients', 'delivery': 'livreurs', 'agency': 'agencies'
        };
        
        const childTable = roleTableMap[role];

        // Supprimer l’enfant d’abord
        if (childTable) {
          const childSql = `DELETE FROM ${childTable} WHERE user_id = ?`;
          db.query(childSql, [id], (childErr) => {
            if (childErr) return reject(childErr);

            // Puis supprimer le user
            const deleteUserSql = `DELETE FROM users WHERE id = ?`;
            db.query(deleteUserSql, [id], (userErr, result) => {
              if (userErr) return reject(userErr);
              resolve(result);
            });
          });
        } else {
          // S’il n’a pas de table enfant
          const deleteUserSql = `DELETE FROM users WHERE id = ?`;
          db.query(deleteUserSql, [id], (userErr, result) => {
            if (userErr) return reject(userErr);
            resolve(result);
          });
        }
      });
    });
  },


 findByEmailOrNumber: (identifier, callback) => {
  const sql = `
    SELECT * FROM users 
    WHERE email = ? OR phone_number = ?
    LIMIT 1
  `;

  db.query(sql, [identifier, identifier], (err, results) => {
    if (err) {
      console.error('❌ Erreur SQL:', err);
      return callback(err, null);
    }
    callback(null, results);
  });
},

// models/users/userModel.js
// models/users/userModel.js
// models/users/userModel.js

// models/users/userModel.js
// models/users/userModel.js
// models/users/userModel.js
updateById: async (id, data) => {
  return new Promise((resolve, reject) => {
    const fields = [];
    const values = [];

    // 🛡️ LISTE BLANCHE : On définit les colonnes qui existent vraiment en base
    const allowedColumns = [
      'name', 'firstname', 'email', 'phone_number', 
      'address', 'country', 'city', 'quartier', 'image', 'role'
    ];

    Object.keys(data).forEach((key) => {
      if (allowedColumns.includes(key) && data[key] !== undefined && data[key] !== null) {
        fields.push(`${key} = ?`); 
        
        // 🚨 LA CORRECTION EST ICI 🚨
        // Si la donnée arrive sous forme de tableau (ex: ['badalabougou', 'badalabougou'])
        // On récupère uniquement le premier élément pour éviter que mysql2 ne casse la requête.
        let finalValue = data[key];
        if (Array.isArray(finalValue)) {
            finalValue = finalValue[0];
        }
        
        values.push(finalValue); // On stocke la valeur propre
      }
    });

    // Si aucun champ n'est envoyé, on s'arrête proprement
    if (fields.length === 0) return resolve(null);

    // Construction de la requête finale
    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    
    // On ajoute l'ID à la fin du tableau des valeurs (pour le dernier ?)
    db.query(sql, [...values, id], (err, result) => {
      if (err) {
        console.error("❌ Erreur d'exécution SQL :", err);
        return reject(err);
      }
      resolve(result);
    });
  });
},
 validateDeliveryUsers: (userIds, callback) => {
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return callback(null, { valid: false, invalidUsers: [], message: "⚠️ userIds doit contenir au moins un id" });
    }

    const sql = `SELECT id, role FROM users WHERE id IN (?)`;
    db.query(sql, [userIds], (err, results) => {
      if (err) return callback(err, null);

      // Vérifie que tous existent
      if (results.length !== userIds.length) {
        const foundIds = results.map((u) => u.id);
        const notFound = userIds.filter((id) => !foundIds.includes(id));
        return callback(null, {
          valid: false,
          invalidUsers: notFound,
          message: `⚠️ Certains utilisateurs n'existent pas: ${notFound.join(", ")}`
        });
      }

      // Vérifie que tous ont le rôle delivery
      const invalidUsers = results.filter((u) => u.role !== "delivery").map((u) => u.id);
      if (invalidUsers.length > 0) {
        return callback(null, {
          valid: false,
          invalidUsers,
          message: "❌ Seuls les utilisateurs de rôle 'delivery' peuvent être assignés"
        });
      }

      // ✅ Tous sont valides
      callback(null, { valid: true, invalidUsers: [] });
    });
  },

  // Dans models/users/userModel.js

  // ✅ Basculer le statut (Activer / Désactiver)
  toggleStatus: (id, callback) => {
    // On récupère le statut actuel
    const getSql = `SELECT status FROM users WHERE id = ? LIMIT 1`;
    db.query(getSql, [id], (err, results) => {
      if (err) return callback(err, null);
      if (results.length === 0) return callback({ message: "Utilisateur non trouvé" }, null);

      const currentStatus = results[0].status || 'active';
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';

      // On met à jour avec le nouveau statut
      const updateSql = `UPDATE users SET status = ? WHERE id = ?`;
      db.query(updateSql, [newStatus, id], (updateErr, updateResult) => {
        if (updateErr) return callback(updateErr, null);
        callback(null, { status: newStatus });
      });
    });
  },
};

export default User;
