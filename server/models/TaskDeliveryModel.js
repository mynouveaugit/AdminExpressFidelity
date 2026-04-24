import db from '../db/db.js';
import { v4 as uuidv4 } from 'uuid';



const TaskDelivery = {
  // ✅ Create mis à jour avec idPickup et idDelivery
  create: (
    taskId,
    idPickup,    // Nouvel argument : ID du vendeur
    idDelivery,  // Nouvel argument : ID du livreur (souvent null à la création)
    nomClient,
    prenomClient,
    telephoneClient,
    adresseClient,
    adressePickup,
    contactPickup,
    adresseLivraison,
    poids,
    typeColis,
    montant,
    modePaiement,
    modeLivraison,
    nomPartner,
    idPartner,
    tarif,
    delai,
    cleTachePartner,
    typeDelivery,
    products,
    reference,
    hours,
    date
  ) => {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO task_delivery (
          id_task_delivery, id_pickup, id_delivery, nom_client, prenom_client, 
          telephone_client, adresse_client, adresse_pickup, contact_pickup, 
          adresse_livraison, poids, type_colis, montant, mode_paiement, 
          mode_livraison, statut, nom_partner, id_partner, tarif, delai, 
          cle_tache_partner, type_delivery, products, reference, hours, date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          taskId,
          idPickup || null,    // ID Vendeur
          idDelivery || null,  // ID Livreur
          nomClient,
          prenomClient,
          telephoneClient,
          adresseClient,
          adressePickup,
          contactPickup || null,
          adresseLivraison,
          poids || 0,
          typeColis || "standard",
          montant || 0,
          modePaiement || "home",
          modeLivraison || "home",
          nomPartner || null,
          idPartner || null,
          tarif || 0,
          delai || null,
          cleTachePartner || uuidv4(),
          typeDelivery || "application",
          JSON.stringify(products) || "[]",
          reference || uuidv4(),
          hours || null,
          date || null,
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve({
            id_task_delivery: taskId,
            statut: "pending",
            tarif: tarif,
            reference,
          });
        }
      );
    });
  },

  // ✅ Nouvelle méthode pour récupérer par ID Vendeur (Plus fiable que le téléphone)
  findBySellerId: (sellerId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM task_delivery 
        WHERE id_pickup = ?
        ORDER BY created_at DESC
      `;
      
      db.query(sql, [sellerId], (err, results) => {
        if (err) return reject(err);

        const formattedResults = results.map(task => {
          if (task.products) {
            try {
              task.products = typeof task.products === 'string' 
                ? JSON.parse(task.products) 
                : task.products;
            } catch (e) { task.products = []; }
          }
          return task;
        });
        resolve(formattedResults);
      });
    });
  },
  // ✅ Nouvelle méthode pour récupérer par ID Livreur (id_delivery)
// // ✅ Version corrigée pour voir les tâches assignées ET les nouvelles tâches (libres)
findByDeliveryId: (deliveryId) => {
  return new Promise((resolve, reject) => {
    // On récupère TOUTES les tâches liées à cet ID, point final.
    const sql = `
      SELECT * FROM task_delivery 
      WHERE id_delivery = ? 
      ORDER BY created_at DESC
    `;
    
    db.query(sql, [deliveryId], (err, results) => {
      if (err) return reject(err);
      
      const formattedResults = results.map(task => {
        if (task.products) {
          try {
            task.products = typeof task.products === 'string' 
              ? JSON.parse(task.products) 
              : task.products;
          } catch (e) { task.products = []; }
        }
        return task;
      });
      resolve(formattedResults);
    });
  });
},
// ✅ Nouvelle méthode pour récupérer par ID Livreur (Partner)
findByPartnerId: (partnerId) => {
  return new Promise((resolve, reject) => {
    // Note : On filtre ici par id_partner (le livreur assigné)
    const sql = `
      SELECT * FROM task_delivery 
      WHERE id_partner = ?
      ORDER BY created_at DESC
    `;
    
    db.query(sql, [partnerId], (err, results) => {
      if (err) return reject(err);

      const formattedResults = results.map(task => {
        if (task.products) {
          try {
            task.products = typeof task.products === 'string' 
              ? JSON.parse(task.products) 
              : task.products;
          } catch (e) { 
            task.products = []; 
          }
        }
        return task;
      });
      resolve(formattedResults);
    });
  });
},
// Dans TaskDeliveryModel.js
// ... à l'intérieur de l'objet TaskDelivery dans TaskDeliveryModel.js
deleteOthersByReference: (reference, idDeliveryWinner) => {
    return new Promise((resolve, reject) => {
      const sql = `
        DELETE FROM task_delivery 
        WHERE reference = ? 
        AND id_delivery != ?
      `;
      db.query(sql, [reference, idDeliveryWinner], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },
// ✅ Vérifie que le nom est exactement celui-ci
pickupTaskByReferenceCode: (idDelivery, code) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM task_delivery 
        WHERE id_delivery = ? 
        AND reference LIKE ?
        AND statut = 'accepted'
      `;
      
      // ✅ CHANGEMENT ICI : On met le % à la fin pour chercher le DEBUT de la chaine
      const searchTerm = `${code}%`; 

      db.query(sql, [idDelivery, searchTerm], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
},

// Dans TaskDeliveryModel.js

// ✅ Nouvelle méthode pour la livraison finale (Check code + Statut picked_up)
deliverTaskByReferenceCode: (idDelivery, code) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM task_delivery 
        WHERE id_delivery = ? 
        AND reference LIKE ?
        AND statut = 'picked_up'
      `;
      
      const searchTerm = `${code}%`; // Recherche par le début de la référence

      db.query(sql, [idDelivery, searchTerm], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
},
// ...
cancelTask: (taskId) => {
  return new Promise((resolve, reject) => {
    const sql = `UPDATE task_delivery SET statut = 'cancelled' WHERE id_task_delivery = ?`;
    db.query(sql, [taskId], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
},

  // ✅ Mise à jour effective du statut
  updateStatus: (id, statut) => {
    return new Promise((resolve, reject) => {
      const sql = "UPDATE task_delivery SET statut = ? WHERE id_task_delivery = ?";
      db.query(sql, [statut, id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  updateTaskStatusSecure: async (idTask, idDelivery, newStatus) => {
    return new Promise((resolve, reject) => {
      // On vérifie à la fois l'ID de la tâche ET que le id_delivery correspond
      const query = `
        UPDATE task_delivery 
        SET statut = ? 
        WHERE id_task_delivery = ? AND id_delivery = ?
      `;
      
      db.query(query, [newStatus, idTask, idDelivery], (err, result) => {
        if (err) return reject(err);
        
        // result.affectedRows sera 0 si la tâche n'existe pas OU si le livreur n'est pas le bon
        resolve(result.affectedRows > 0);
      });
    });
  
},
  updateStatus: (id_task_delivery, statut) => new Promise((resolve, reject) => {
    const sql = `UPDATE task_delivery SET statut = ? WHERE id_task_delivery = ?`;
    db.query(sql, [statut, id_task_delivery], (err, result) => err ? reject(err) : resolve(result));
  }),

  getById: (id_task_delivery) => new Promise((resolve, reject) => {
    const sql = `SELECT * FROM task_delivery WHERE id_task_delivery = ?`;
    db.query(sql, [id_task_delivery], (err, results) => {
      if (err) return reject(err);
      const result = results[0] || null;
      if (result && result.products) result.products = JSON.parse(result.products);
      resolve(result);
    });
  }),

  delete: (id_task_delivery) => new Promise((resolve, reject) => {
    const sql = `DELETE FROM task_delivery WHERE id_task_delivery = ?`;
    db.query(sql, [id_task_delivery], (err, result) => err ? reject(err) : resolve(result));
  }),

  getAll: () => new Promise((resolve, reject) => {
    const sql = `SELECT * FROM task_delivery ORDER BY created_at DESC`;
    db.query(sql, (err, results) => {
      if (err) return reject(err);
      results.forEach(r => { if (r.products) r.products = JSON.parse(r.products); });
      resolve(results);
    });
  }),

  findWaitingByPartnerId: (partnerId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM task_delivery
        WHERE id_partner = ? AND statut = 'picked_up'
        LIMIT 1
      `;
      db.query(sql, [partnerId], (err, results) => {
        if (err) return reject(err);
        resolve(results[0] || null);
      });
    });
  },

checkExistingTaskByReference: (reference) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT statut 
      FROM task_delivery 
      WHERE reference = ? 
        AND (statut = 'picked_up' OR statut = 'success')
      LIMIT 1
    `;
    db.query(sql, [reference], (err, results) => {
      if (err) return reject(err);
      resolve(results[0] || null);
    });
  });
},
// ... vos fonctions existantes (create, updateStatus, etc.)

  /**
   * ✅ Récupère les tâches associées à un numéro de téléphone (Vendeur ou Client)
   * @param {string} phoneNumber 
   */
// Dans models/TaskDeliveryModel.js

  findBySellerPhone: (phoneNumber) => {
    return new Promise((resolve, reject) => {
      // On cherche dans 'contact_pickup' car c'est là qu'est stocké le numéro du vendeur lors du pickup
      const sql = `
        SELECT * FROM task_delivery 
        WHERE contact_pickup = ?
        ORDER BY created_at DESC
      `;
      
      db.query(sql, [phoneNumber], (err, results) => {
        if (err) return reject(err);

        // Transformation des produits de JSON string vers objet
        const formattedResults = results.map(task => {
          if (task.products) {
            try {
              task.products = typeof task.products === 'string' 
                ? JSON.parse(task.products) 
                : task.products;
            } catch (e) {
              task.products = [];
            }
          }
          return task;
        });

        resolve(formattedResults);
      });
    });
  },

// Dans models/TaskDeliveryModel.js

  // ✅ NOUVELLE MÉTHODE : Mise à jour globale (Livreur, Statut, Finances)
  update: (id, data) => {
    return new Promise((resolve, reject) => {
      const fields = [];
      const values = [];

      // On vérifie dynamiquement quels champs ont été envoyés
      if (data.statut !== undefined) { 
        fields.push('statut = ?'); 
        values.push(data.statut); 
      }
      if (data.id_delivery !== undefined) { 
        fields.push('id_delivery = ?'); 
        values.push(data.id_delivery || null); // Si vide, on met NULL
      }
      if (data.tarif !== undefined) { 
        fields.push('tarif = ?'); 
        values.push(data.tarif); 
      }
      if (data.montant !== undefined) { 
        fields.push('montant = ?'); 
        values.push(data.montant); 
      }

      // S'il n'y a rien à mettre à jour, on s'arrête
      if (fields.length === 0) return resolve(null);

      const sql = `UPDATE task_delivery SET ${fields.join(', ')} WHERE id_task_delivery = ?`;
      
      // On ajoute l'ID à la fin du tableau des valeurs
      db.query(sql, [...values, id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

};

export default TaskDelivery;
