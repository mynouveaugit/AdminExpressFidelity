import { v4 as uuidv4 } from "uuid";
import Order from "../models/OrderModel.js";
import User from "../models/users/userModel.js";
import TypeVehicule from "../models/partner/TypeVehicule.js";
import Agency from "../models/users/agencyModel.js";
import TaskDelivery from "../models/TaskDeliveryModel.js";
// utils/partnerSelector.js
import DeliveryPartner from "../models/partner/DeliveryPartnerModel.js";
import DeliveryRate from "../models/deliveryRateModel.js";
import axios from "axios";
import Mission from "../models/Mission.js";
// En haut du fichier taskController.js
import { io } from '../index.js'; // Ajustez le chemin vers votre fichier principal
// Importez la fonction utilitaire si nécessaire (non fournie, mais utilisée dans l'original)
// import { getPartnerOptionsWithTarif, findBestPartner, createTaskDeliveryFromBestPartner } from "../utils/deliveryUtils.js";

const TaskController = {

  createTask: async (req, res) => {
    try {
      // 1. Déstructuration des champs du body
      const {
        reference,
        nomPartner,
        tarif,
        delai,
        cleTachePartner,
        typeDelivery,
        montant,
        modePaiement,
        modeLivraison,
        pickupId,
        date, 
        fragile,
        receptorId,
        receiver,   
        pickup,     
        products,   
      } = req.body;

      console.log("Données reçues pour la création de tâche :", req.body);

      // --- LOGIQUE UNIFIÉE POUR LE CLIENT ET LE PICKUP ---
      let client;
      let pickupUser;
      let totalWeightKg = 0;
      let itemsToDeliver = [];
      let currentReference = reference; // La référence unique pour LA COMMANDE
      let currentPickupId = null;

      // VÉRIFICATION MINIMALE
      if (!modeLivraison || !modePaiement) {
        return res.status(400).json({ message: "Les modes de livraison et de paiement sont requis." });
      }

      if (modeLivraison === "home" && modePaiement !== "mobilemoney") {
        return res.status(400).json({
          message: "Non-conformité : pour une livraison à domicile (home), le mode de paiement doit être 'mobilemoney'."
        });
      }

      // --- LOGIQUE FLUTTER (Nouveau format) ---
      if (receiver && pickup && products && products.length > 0) {
        currentPickupId = pickup.id;
       
        client = {
            name: receiver.name,
            firstname: receiver.firstname,
            email: receiver.email,
            phone_number: receiver.phoneNumber, 
            address: receiver.address,
            country: receiver.country,
            city: receiver.city,
            image: receiver.image,
            role: receiver.role || "customer",
        };

        pickupUser = {
            name: pickup.name,
            firstname: pickup.firstname,
            email: pickup.email,
            phone_number: pickup.phoneNumber,
            address: pickup.address,
            country: pickup.country,
            city: pickup.city,
            image: pickup.image,
            role: pickup.role || "seller",
        };
        
        itemsToDeliver = products;
        totalWeightKg = itemsToDeliver.reduce((sum, p) => sum + (p.total_weight || p.product_weight || 0), 0);
        
        if (totalWeightKg === 0) {
            return res.status(400).json({ message: "Le poids total des produits ne peut être zéro." });
        }

      } 
      // --- LOGIQUE WEB (Ancien format) ---
      else if (reference && pickupId) {
         currentPickupId = pickupId;

        const existingTask = await TaskDelivery.checkExistingTaskByReference(reference);
        if (existingTask) {
          let message = existingTask.statut === "picked_up" 
            ? "Cette commande est déjà en cours de traitement." 
            : "Cette commande a déjà été livrée.";
          return res.status(409).json({ success: false, message, code: existingTask.statut });
        }

        const orderData = await Order.getById(reference);
        if (!orderData || orderData.length === 0) {
          return res.status(404).json({ message: "Commande introuvable avec cette référence." });
        }
        const order = orderData[0];
        
        itemsToDeliver = await Order.getProductsByOrderId(reference);
        totalWeightKg = itemsToDeliver.reduce((sum, p) => sum + (p.total_weight || 0), 0);

        const userId = order.client_id;
        client = await new Promise((resolve, reject) => {
          User.findById(userId, (err, result) => {
            if (err) reject(err);
            else resolve(result[0]);
          });
        });
        if (!client) {
          return res.status(404).json({ message: "Client introuvable pour cette commande." });
        }

        pickupUser = await new Promise((resolve, reject) => {
          User.findById(pickupId, (err, result) => {
            if (err) reject(err);
            else resolve(result[0]);
          });
        });
        if (!pickupUser) {
          return res.status(404).json({ message: "Utilisateur pickup introuvable." });
        }
        
      } else {
          return res.status(400).json({ 
              message: "Données requises manquantes." 
          });
      }

      // --- LOGIQUE COMMUNE (Récepteur, Véhicule) ---
      let receptorUser = null;
      if (receptorId) {
        receptorUser = await new Promise((resolve, reject) => {
          User.findById(receptorId, (err, result) => {
            if (err) reject(result[0]);
            else resolve(result[0]);
          });
        });
      }

      const allVehicules = await new Promise((resolve, reject) => {
        TypeVehicule.getAll((err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });

      const vehiculeAdapte = allVehicules.find(
        v => totalWeightKg >= v.min_capacity && totalWeightKg <= v.capacity
      );

      if (!vehiculeAdapte) {
        return res.status(400).json({
          message: `Aucun véhicule adapté pour un poids total de ${totalWeightKg} kg.`,
        });
      }

      // 1. Récupération des partenaires
      const partenairesDisponibles = await getPartnerOptionsWithTarif(
        pickupUser,
        client,
        itemsToDeliver,
        totalWeightKg,
        typeDelivery,
        date
      );

      if (partenairesDisponibles.length === 0) {
        return res.status(404).json({
          message: "Aucun partenaire compatible trouvé pour le poids spécifié."
        });
      }

      // 2. Classement des partenaires (Récupération de bestPartner et rankedPartners)
      const { bestPartner, rankedPartners } = await findBestPartner(
        partenairesDisponibles,
        client,
        itemsToDeliver,
        req.body,
        currentReference,
        fragile
      );
      
      console.log("Liste des partenaires classés : ", rankedPartners);

      // --- MODIFICATION ICI : CRÉATION MULTIPLE ---

      const typeColis = fragile ? "fragile" : "standard";

      const clientData = {
        nomClient: client.name || client.lastname || "",
        prenomClient: client.firstname || "",
        telephoneClient: client.phone_number || "",
        adresseClient: client.address || "",
      };

      const deliveryData = {
        idPickup: currentPickupId,
        adressePickup: pickupUser.address || "",
        contactPickup: pickupUser.phone_number || "",
        adresseLivraison: client.address || "",
        poids: totalWeightKg,
        typeColis,
        montant: Number(montant) || 0,
        modePaiement: modePaiement,
        modeLivraison: modeLivraison,
        hours: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
        date: new Date().toISOString().split("T")[0],
        reference: currentReference, // IMPORTANT : La même référence pour tous
      };

      // 3. Filtrer les partenaires valides (ceux qui ont un livreur et un score > 0)
      // Selon vos logs, le dernier a "Livreur: N/A" et score 0, on doit l'exclure.
      const validPartners = rankedPartners.filter(p => p.livreur && p.livreur.user_id && p.score > 0);

      if (validPartners.length === 0) {
        return res.status(400).json({ message: "Aucun livreur valide trouvé dans la liste des partenaires." });
      }

      let createdTasksList = [];

      // 4. Boucle sur chaque partenaire valide pour créer une tâche
      for (const partnerCandidate of validPartners) {
        try {
          // Astuce : On passe un tableau contenant UNIQUEMENT ce partenaire à la fonction existante.
          // Ainsi, la fonction le considérera comme le "meilleur" (le seul) et créera la tâche pour lui.
          const singlePartnerList = [partnerCandidate];

          const newTaskResult = await createTaskDeliveryFromBestPartner(
            clientData,
            singlePartnerList, // On passe une liste de 1 pour forcer ce livreur
            itemsToDeliver,
            deliveryData,
            receptorUser
          );

          if (newTaskResult.success) {
            createdTasksList.push(newTaskResult.task);
          }
        } catch (innerError) {
          console.error(`Erreur lors de la création pour le livreur ${partnerCandidate.livreur.name}:`, innerError.message);
          // On continue la boucle même si un échoue
        }
      }
// ... (Après la boucle qui remplit createdTasksList)

if (createdTasksList.length === 0) {
    return res.status(500).json({ success: false, message: "Échec de la création des tâches." });
}

// ✅ 1. ON NOTIFIE CHAQUE LIVREUR
if (typeof io !== 'undefined') {
    createdTasksList.forEach((task, index) => {
        // IMPORTANT : Si 'task.id_delivery' est undefined, on utilise l'ID du partenaire de la boucle
        const livreurId = task.id_delivery || validPartners[index].livreur.user_id;

        if (livreurId) {
            io.to(`user_${livreurId}`).emit('new_task', { 
                message: "Nouvelle commande disponible !",
                task: task 
            });
            console.log(`🔔 Notification envoyée au livreur ID: ${livreurId}`);
        } else {
            console.error("❌ Impossible de notifier : ID livreur introuvable");
        }
    });
}

// 2. Infos pour la réponse finale
const taskInfo = createdTasksList[0];

// ✅ 3. RÉPONSE FINALE AU VENDEUR
return res.status(201).json({
    success: true,
    message: "Tâches de livraison créées avec succès.",
    reference: currentReference, 
    tarif: taskInfo.tarif,       
    statut: taskInfo.statut      
});

    } catch (error) {
      console.error("Erreur globale create task:", error);
      res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
  },

 // Remplacez getTasksBySellerPhone par ceci :
getTasksBySellerId: async (req, res) => {
  try {
    const { id } = req.params; // On récupère l'ID depuis l'URL

    if (!id) {
      return res.status(400).json({ 
        success: false, 
        message: "L'identifiant du vendeur est requis." 
      });
    }

    // Utilisation de la nouvelle méthode du modèle
    const tasks = await TaskDelivery.findBySellerId(id);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks: tasks
    });

  } catch (error) {
    console.error("Erreur dans getTasksBySellerId:", error);
    res.status(500).json({ 
      success: false, 
      message: "Erreur serveur lors de la récupération des tâches.",
      error: error.message 
    });
  }
},

// ✅ Récupérer les tâches assignées à un livreur spécifique
getTasksByDeliveryId: async (req, res) => {
  try {
    
    const { id } = req.params; // L'ID du livreur (id_delivery)

    if (!id) {
      return res.status(400).json({ 
        success: false, 
        message: "L'identifiant du livreur est requis." 
      });
    }

    const tasks = await TaskDelivery.findByDeliveryId(id);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks: tasks
    });

  } catch (error) {
    console.error("Erreur dans getTasksByDeliveryId:", error);
    res.status(500).json({ 
      success: false, 
      message: "Erreur serveur lors de la récupération des tâches du livreur.",
      error: error.message 
    });
  }
},

respondToTask: async (req, res) => {
    try {




      const { idTask } = req.params; // ID de la tâche depuis l'URL
      const { idDelivery, action } = req.body; // ID livreur et action ('accept' ou 'refuse') depuis le body

      if (!idDelivery || !action) {
        return res.status(400).json({ 
          success: false, 
          message: "L'ID du livreur et l'action (accept/refuse) sont requis." 
        });
      }

      // Mapping de l'action vers le statut de la base de données
      let newStatus;
      if (action === 'accept') {
        newStatus = 'accepted';
      } else if (action === 'refuse') {
        newStatus = 'refused';
      } else {
        return res.status(400).json({ success: false, message: "Action invalide." });
      }


const success = await TaskDelivery.updateTaskStatusSecure(idTask, idDelivery, newStatus);

if (success) {
    // 1. On récupère les infos de la tâche pour connaître le vendeur (id_pickup)
    const taskDetails = await TaskDelivery.getById(idTask);

    if (taskDetails) {
        // 2. On notifie le vendeur spécifique
        io.to(`user_${taskDetails.id_pickup}`).emit('task_status_changed', {
            id_task: idTask,
            new_status: newStatus,
            reference: taskDetails.reference
        });
        console.log(`Notification envoyée au vendeur ${taskDetails.id_pickup} pour la tâche ${taskDetails.reference}`);
    }

    // 3. On répond enfin au livreur
    return res.status(200).json({
        success: true,
        message: `La tâche a été mise à jour avec le statut : ${newStatus}`
    });
} else {
    return res.status(403).json({
        success: false,
        message: "Mise à jour impossible. Soit la tâche n'existe pas, soit vous n'êtes pas le livreur assigné."
    });
}


    } catch (error) {
      console.error("Erreur respondToTask:", error);
      res.status(500).json({ success: false, message: "Erreur serveur.", error: error.message });
    }
  },

// Dans taskController.js
pickupByCode: async (req, res) => {
  try {
    const { idDelivery, idTaskDelivery, shortCode } = req.body;

    if (!idDelivery || !shortCode || !idTaskDelivery) {
      return res.status(400).json({ success: false, message: "Données manquantes." });
    }

    // 1. On récupère la tâche PRÉCISE via l'ID (méthode déjà existante dans ton modèle)
    const task = await TaskDelivery.getById(idTaskDelivery);

    if (!task) {
      return res.status(404).json({ success: false, message: "Commande introuvable." });
    }

    // 2. VÉRIFICATION DE SÉCURITÉ :
    // On vérifie si le code tapé correspond au début de la référence de CETTE tâche
    if (!task.reference.toLowerCase().startsWith(shortCode.toLowerCase())) {
      return res.status(400).json({ 
        success: false, 
        message: "Le code ne correspond pas à cette commande. Vérifiez le colis !" 
      });
    }

    // 3. Si le code est bon, on met à jour le statut
    await TaskDelivery.updateStatus(idTaskDelivery, "picked_up");
    
    // 4. Nettoyage des doublons (autres livreurs sur cette même référence)
    await TaskDelivery.deleteOthersByReference(task.reference, idDelivery);

    // 5. Notification Socket au vendeur
    if (typeof io !== 'undefined') {
      io.to(`user_${task.id_pickup}`).emit('task_status_changed', {
        id_task: idTaskDelivery,
        new_status: 'picked_up',
        reference: task.reference
      });
    }

    return res.status(200).json({
      success: true,
      message: "Code validé ! Colis récupéré.",
      task: task
    });

  } catch (error) {
    console.error("Erreur pickupByCode:", error);
    return res.status(500).json({ success: false, message: "Erreur serveur." });
  }
},
  // Dans taskController.js
// ✅ Route : /delivery-success
deliverySuccess: async (req, res) => {
  try {
    const { idDelivery, idTaskDelivery, shortCode } = req.body;

    // 1. Validation des données entrantes
    if (!idDelivery || !idTaskDelivery || !shortCode) {
      return res.status(400).json({ success: false, message: "Données manquantes." });
    }

    // 2. Récupération de la tâche précise (évite l'incohérence)
    const task = await TaskDelivery.getById(idTaskDelivery);

    if (!task) {
      return res.status(404).json({ success: false, message: "Commande introuvable." });
    }

    // 3. Vérification de sécurité : Le livreur est-il bien celui assigné ?
    if (task.id_delivery !== idDelivery) {
      return res.status(403).json({ success: false, message: "Vous n'êtes pas autorisé à valider cette livraison." });
    }

    // 4. Comparaison du code avec le début de la référence
    if (!task.reference.toLowerCase().startsWith(shortCode.toLowerCase())) {
      return res.status(400).json({ 
        success: false, 
        message: "Le code de livraison est incorrect pour ce colis." 
      });
    }

    // 5. Mise à jour du statut en 'delivered'
    await TaskDelivery.updateStatus(idTaskDelivery, "delivered");

    // 6. Notification Socket au vendeur
    if (typeof io !== 'undefined') {
      io.to(`user_${task.id_pickup}`).emit('task_status_changed', {
        id_task: idTaskDelivery,
        new_status: 'delivered',
        reference: task.reference
      });
    }

    console.log(`Livraison réussie pour la tâche : ${task.reference}`);

    return res.status(200).json({
      success: true,
      message: "Livraison validée avec succès !",
      task: task
    });

  } catch (error) {
    console.error("Erreur deliverySuccess:", error);
    return res.status(500).json({ success: false, message: "Erreur serveur lors de la validation finale." });
  }
},


  // Dans taskController.js

 failDelivery: async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. On met à jour le statut
    await TaskDelivery.updateStatus(id, "failed");

    // 2. On récupère les infos pour le Socket (Vendeur + Référence)
    const taskDetails = await TaskDelivery.getById(id);

    // ✅ 3. NOTIFIER LE VENDEUR DE L'ÉCHEC
    if (taskDetails && typeof io !== 'undefined') {
      io.to(`user_${taskDetails.id_pickup}`).emit('task_status_changed', {
        id_task: id,
        new_status: 'failed',
        reference: taskDetails.reference
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: "La livraison a été marquée comme échouée." 
    });
  } catch (error) {
    console.error("Erreur failDelivery:", error);
    res.status(500).json({ success: false, message: "Erreur serveur." });
  }
},


// ✅ NOUVELLE MÉTHODE : Création de livraison par l'Admin
  createAdminTask: async (req, res) => {
    try {
      const {
        seller_id, seller_name, seller_phone, seller_address,
        customer_phone, customer_city, customer_quartier, indication,
        product_type, montant_colis, payment_mode, delivery_fee, delivery_user_id
      } = req.body;

      // 1. L'Admin est le partenaire implicite
      // Si vous avez le middleware verifyToken, req.user.id contient l'ID de l'admin. Sinon null.
      const idPartner = req.user?.id || null; 
      const nomPartner = "Fidelity Express (Admin)"; // Nom fixe
      
      const taskId = uuidv4();
      const reference = uuidv4().substring(0, 8).toUpperCase(); // Réf générée automatiquement

      // 2. Formatage des produits
      const products = [{
        product_name: product_type || "Colis Standard",
        product_price: parseFloat(montant_colis) || 0,
        quantite: 1
      }];

      // 3. Création en Base de données
      const result = await TaskDelivery.create(
        taskId,
        seller_id,
        delivery_user_id || null, // Livreur assigné ou en attente
        "Client",                 // Nom client par défaut
        "",                       // Prénom client
        customer_phone,
        `${customer_quartier}, ${customer_city}`,
        seller_address,
        seller_phone,
        `${customer_quartier}, ${customer_city}${indication ? ' - ' + indication : ''}`,
        1,                        // Poids
        "standard",               // Type
        parseFloat(montant_colis) || 0, // Valeur du colis
        payment_mode === 'Pré-payé' ? 'mobilemoney' : 'cash',
        "home",
        nomPartner,               // ✅ Assigné à l'admin
        idPartner,                // ✅ ID de l'admin
        parseFloat(delivery_fee) || 0, // ✅ Frais de livraison dictés par l'admin
        null,                     // ✅ Pas de délai
        uuidv4(),                 // Clé tâche partner auto
        "application",
        products,
        reference,                // ✅ Réf auto
        null,
        new Date()
      );

      // 4. Notification en temps réel au livreur (s'il y en a un d'assigné)
      if (delivery_user_id && req.io) {
        req.io.to(`user_${delivery_user_id}`).emit('new_task', { 
          message: 'Nouvelle livraison assignée par l\'Admin !' 
        });
      }

      res.status(201).json({ success: true, message: "Livraison créée avec succès !", task: result });

    } catch (error) {
      console.error("Erreur createAdminTask:", error);
      res.status(500).json({ success: false, error: "Erreur lors de la création de la livraison" });
    }
  },



deleteTask: async (req, res) => {
    try {
      const { id } = req.params;
      
      // On s'assure que la tâche existe avant de supprimer
      const existingTask = await TaskDelivery.getById(id);
      if (!existingTask) {
        return res.status(404).json({ success: false, error: "Livraison introuvable." });
      }

      await TaskDelivery.delete(id);
      
      res.json({ success: true, message: "Livraison supprimée avec succès." });
    } catch (error) {
      console.error("Erreur deleteTask:", error);
      res.status(500).json({ success: false, error: "Erreur lors de la suppression de la livraison." });
    }
  },
// ✅ MISE À JOUR SÉCURISÉE : Uniquement pour 'pending' et 'accepted'
  updateTask: async (req, res) => {
    try {
      const { id } = req.params;
      const { statut, id_delivery, tarif, montant } = req.body;

      // 1. Récupérer la tâche actuelle
      const existingTask = await TaskDelivery.getById(id);
      if (!existingTask) {
        return res.status(404).json({ success: false, error: "Livraison introuvable." });
      }

      // 🚨 2. VERROUILLAGE STRICT : On autorise UNIQUEMENT si c'est pending ou accepted
      const allowedStatuses = ['pending', 'accepted'];
      
      if (!allowedStatuses.includes(existingTask.statut)) {
        return res.status(403).json({ 
          success: false, 
          error: `Modification impossible : La livraison ne peut être modifiée que si elle est 'En attente' ou 'Acceptée' (Statut actuel : ${existingTask.statut}).` 
        });
      }

      // 3. Exécuter la mise à jour si le verrou est levé
      await TaskDelivery.update(id, { 
        statut, 
        id_delivery, 
        tarif: parseFloat(tarif) || 0, 
        montant: parseFloat(montant) || 0 
      });

      // 4. Notification Socket (si nouveau livreur assigné)
      if (id_delivery && id_delivery !== existingTask.id_delivery && req.io) {
        req.io.to(`user_${id_delivery}`).emit('new_task', { 
          message: 'Une livraison vous a été réassignée.' 
        });
      }

      res.json({ success: true, message: "Livraison mise à jour avec succès ✅" });

    } catch (error) {
      console.error("Erreur updateTask:", error);
      res.status(500).json({ success: false, error: "Erreur serveur lors de la mise à jour." });
    }
  }
};




const CreateTask = async (body, partner) => {
  try {
    console.log("📦 Body envoyé pour création de tâche :", JSON.stringify(body, null, 2));
    console.log("Partner endpoint:", partner);

    // ✅ Accès correct au champ create_request_task à l'intérieur de partner.details
    const endpoint = partner.details?.create_request_task;
    const token = partner.details?.token;
    console.log("body details:", body)
      console.log("body parcels:", body.parcels)

    if (!endpoint) {
      throw new Error("L'URL de création de tâche (details.create_request_task) est manquante dans le partenaire.");
    }

    if (!token) {
      throw new Error("Le token du partenaire est manquant (details.token).");
    }

    console.log("🚀 Envoi vers endpoint:", endpoint);

    const response = await axios.post(endpoint, body, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("✅ Tâche créée avec succès :", response.data);

    return { success: true, data: response.data };

  } catch (error) {
    console.error("❌ Erreur lors de la création de la tâche :", {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
    });

    return {
      success: false,
      error: {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
      },
    };
  }
};





const calculateTarif = async (destination, products, typeDelivery, partner, pickupId) => {
  try {
    console.log("")
    const sizeDetails = products.map((product) => ({
      quantity: product.quantite,
      weight: product.product_weight / 1000, // en kilogrammes
      height: 0,
      length: 0,
      width: 0,
    }));

    const body = {
      destination,
      deliveryType: typeDelivery, // récupéré depuis le body du contrôleur
      sizeDetails,
      pickupId,
    };

    console.log("🔍 Body envoyé pour le tarif :", body);

    const endpoint = partner.details?.tarif_request;
    if (!endpoint) {
      throw new Error("L'endpoint de tarification (tarif_request) est manquant dans le partenaire.");
    }

    const response = await axios.post(endpoint, body, {
      headers: {
        Authorization: `Bearer ${partner.token}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("❌ Erreur lors de la requête tarif :", {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
    });

    return {
      success: false,
      error: {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
      },
    };
  }
};


const getPartnerOptionsWithTarif = async (pickupUser, client, products, totalWeightKg, typeDelivery, date) => {
  try {
    console.log('test  ')
    // ✅ 1. Récupération de tous les partenaires
    const partners = await DeliveryPartner.getAllExpanded();
    console.log("🔍 Partenaires trouvés :",partners);
    let tailleColis = null;

    if (totalWeightKg > 0 && totalWeightKg <= 5) {
      tailleColis = "S";
    } else if (totalWeightKg <= 30) {
      tailleColis = "M";
    } else if (totalWeightKg <= 60) {
      tailleColis = "L";
    } else if (totalWeightKg <= 100) {
      tailleColis = "XL";
    } else if (totalWeightKg > 100) {
      tailleColis = "XXL";
    }

    const enriched = [];

    for (const partner of partners) {
      let tarif = null;
      let delai = null;

      if (["manual", "freelancer"].includes(partner.type_partner)) {
        // ✅ 2A. Recherche tarif local (table delivery_rates)
        const rates = await new Promise((resolve, reject) => {
          DeliveryRate.getByPartner(partner.id_partner, (err, data) => {
            if (err) reject(err);
            else resolve(data || []);
          });
        });

        // On cherche un tarif qui correspond au poids total
        const match = rates.find(
          (r) => totalWeightKg >= r.min_poids && totalWeightKg <= r.max_poids
        );

        if (match) {
          tarif = match.tarif;
          delai = match.delai_estime;
        } else {
          console.log(`⚠️ Aucun tarif compatible trouvé pour ${partner.nom_partner}`);
        }
      }

      if (partner.type_partner === "application") {
        if (!client.phone_number.startsWith("+")) {
          client.phone_number = `+${client.phone_number}`;
        }
        if (!pickupUser.phone_number.startsWith("+")) {
          pickupUser.phone_number = `+${pickupUser.phone_number}`;
        }

        const body = {
          type: "PICKUP",
          datePickup: date,
          timePickup: "09:00",
          vehicleType: "SCOOTER",
          address: client.address,
          receiver: {
            firstname: client.firstname,
            lastname: client.name,
            phoneNumber: client.phone_number,
            email: client.email || "exemple@domain.com",
            address: client.address,
            entreprise: "",
            specificationAddress: client.address
          },
          parcels: products.map((p) => ({
            identity_of_pickup_address: {
              address_pickup: pickupUser.address,
              firstname: pickupUser.firstname,
              lastname: pickupUser.name,
              phoneNumber: pickupUser.phone_number
            },
            packageSize: tailleColis,
            description: p.description,
            additionalInfo: "N/A",
            Reference: p.order_id || "unknown",
            price: p.total_price,
            amountCollect: 0,
            isFromAPI: true
          }))
        };

        const appPartners = await generatePartnerOptions([partner], body, client, products, typeDelivery);
        if (appPartners.length > 0) {
          tarif = appPartners[0].tarif;
          delai = appPartners[0].delai;
        }
      }

      // ✅ Ajout ici : inclure les livreurs si type_partner = "manual"
      if (tarif && delai) {
        const partnerData = {
          id_partner: partner.id_partner,
          nom_partner: partner.nom_partner,
          type_partner: partner.type_partner,
          tarif,
          delai,
          success_rate: partner.success_rate,
          deadline: partner.deadline,
        };

        if (partner.type_partner === "manual" && Array.isArray(partner.livreurs)) {
          partnerData.livreurs = partner.livreurs;
        }
         if (partner.type_partner != "application" && Array.isArray(partner.zones)) {
          partnerData.zones = partner.zones;
        }
        enriched.push(partnerData);
      }
    }

    // ✅ 3. Tri par tarif croissant
    const sorted = enriched.sort((a, b) => a.tarif - b.tarif);

    console.log("✅ Partenaires avec tarif :", sorted);
    return sorted;
  } catch (err) {
    console.error("❌ Erreur dans getPartnerOptionsWithTarif:", err);
    return [];
  }
};


//  Ajustement de generatePartnerOptions pour typeDelivery par défaut
const generatePartnerOptions = async (partners, body, client, products, typeDelivery) => {
  const destination = client.address; // client.client_address → client.address
  const enrichedPartners = [];

  for (const partner of partners) {
    // 1. Créer la tâche
    const taskResponse = await CreateTask(body, partner);

    if (!taskResponse.success) {
      console.warn(`❌ Tâche échouée (erreur réseau/API) pour ${partner.nom_partner}`);
      continue;
    }

    const taskPayload = taskResponse.data;
    const taskData = taskPayload?.data;
    console.log("task data: ", taskPayload);

    // Vérification métier (API a répondu mais avec une erreur business)
    if (!taskData || taskPayload?.code !== 200) {
      console.warn(
        `❌ Tâche invalide pour ${partner.nom_partner} : ${taskPayload?.message || "Erreur inconnue"}`
      );
      continue;
    }

    const slotStart = taskData?.slotStart;
    const slotEnd = taskData?.slotEnd;
    let delai = null;

    if (slotStart && slotEnd) {
      const [hStart, mStart] = slotStart.split(":").map(Number);
      const [hEnd, mEnd] = slotEnd.split(":").map(Number);

      let startMinutes = hStart * 60 + mStart;
      let endMinutes = hEnd * 60 + mEnd;

      if (endMinutes < startMinutes) endMinutes += 24 * 60;

      const delaiHeures = (endMinutes - startMinutes) / 60;
      delai = Number(delaiHeures.toFixed(2));
    }

    // 2. Calcul du tarif avec typeDelivery par défaut
    const tarifResult = await calculateTarif(destination, products, typeDelivery, partner);
    console.log("tarif result: ", tarifResult);

    if (!tarifResult.success) {
      console.warn(`❌ Tarif échoué pour ${partner.nom_partner}`);
      continue;
    }

    const tarif = tarifResult.data?.data?.price;

    // 3. Reformulation
    enrichedPartners.push({
      id: partner.id_partner,
      nom_partner: partner.nom_partner,
      success_rate: partner.success_rate,
      deadline_respect: partner.deadline,
      delivery_zones: partner.delivery_zones,
      delai,
      tarif,
      token: partner.token,
    });
  }


  return enrichedPartners;
};
const findBestPartner = async (eligiblePartners, client, products, body, orderId, fragile) => {
  try {
    console.log("🔍 Analyse du meilleur partenaire...", eligiblePartners);

    // 🔁 Transformation des partenaires "manual" en partenaires individuels par livreur
    let expandedPartners = [];

    for (const partner of eligiblePartners) {
      if (partner.type_partner === "manual" && Array.isArray(partner.livreurs)) {
        for (const livreur of partner.livreurs) {
          expandedPartners.push({
            ...partner,
            livreur,
            id_partner: `${partner.id_partner}-${livreur.id_livreur || Math.random().toString(36).substring(2, 9)}`,
          });
        }
      } else {
        expandedPartners.push(partner);
      }
    }

    eligiblePartners = expandedPartners;
    console.log("✅ Partenaires transformés (avec livreurs individuels si manual):", eligiblePartners);

    // ✅ Liste des capitales d’Afrique de l’Ouest
    const capitalsWestAfrica = [
      "Dakar", "Bamako", "Ouagadougou", "Abidjan", "Conakry",
      "Nouakchott", "Freetown", "Accra", "Lomé", "Porto-Novo",
      "Banjul", "Monrovia", "Niamey"
    ];

    // ✅ Vérifier si la ville du client est une capitale
    const isCapital = capitalsWestAfrica.includes((client.city || "").trim());

    // ✅ Poids selon ville (Ajout du critère fiabilite)
    const weightCity = isCapital
      ? { delai: 0.30, tarif: 0.15, taux_succès: 0.20, respect_delais: 0.15, fiabilite: 0.20 } // Capital → priorité rapidité
      : { delai: 0.15, tarif: 0.30, taux_succès: 0.20, respect_delais: 0.15, fiabilite: 0.20 }; // Rural → priorité tarif

    // ✅ Poids selon fragilité (La fiabilité devient cruciale si fragile)
    const weightFragile = fragile
      ? { delai: 0.15, tarif: 0.10, taux_succès: 0.25, respect_delais: 0.20, fiabilite: 0.30 } // Fragile → priorité fiabilité livreur
      : { delai: 0.25, tarif: 0.25, taux_succès: 0.15, respect_delais: 0.15, fiabilite: 0.20 }; // Normal

    // ✅ Pondération finale = moyenne des deux
    const adjustedWeights = {
      delai: (weightCity.delai + weightFragile.delai) / 2,
      tarif: (weightCity.tarif + weightFragile.tarif) / 2,
      taux_succès: (weightCity.taux_succès + weightFragile.taux_succès) / 2,
      respect_delais: (weightCity.respect_delais + weightFragile.respect_delais) / 2,
      fiabilite: (weightCity.fiabilite + weightFragile.fiabilite) / 2
    };

    console.log("🏙️ Capitale:", isCapital);
    console.log("📦 Fragile:", fragile);
    console.log("⚖️ Poids Ville:", weightCity);
    console.log("🛡️ Poids Fragile:", weightFragile);
    console.log("✅ Poids Final Utilisé:", adjustedWeights);

    console.log("⚖️ Pondérations par défaut :", adjustedWeights);
    console.log(" etat colis : ", fragile);
    console.log(" clients: ", client);

    // ✅ Normalisation des bornes
    const maxDelai = Math.max(...eligiblePartners.map(p => p.delai || 1));
    const minDelai = Math.min(...eligiblePartners.map(p => p.delai || 1));

    const maxTarif = Math.max(...eligiblePartners.map(p => p.tarif || 1));
    const minTarif = Math.min(...eligiblePartners.map(p => p.tarif || 1));

    const maxSuccessRate = Math.max(...eligiblePartners.map(p => p.success_rate || 0));
    const minSuccessRate = Math.min(...eligiblePartners.map(p => p.success_rate || 0));

    const maxDeadline = Math.max(...eligiblePartners.map(p => p.deadline || 0));
    const minDeadline = Math.min(...eligiblePartners.map(p => p.deadline || 0));

    // Bornes pour la fiabilité individuelle du livreur
    const maxFiabilite = Math.max(...eligiblePartners.map(p => (p.livreur && p.livreur.niveau_fiabilite) || 0));
    const minFiabilite = Math.min(...eligiblePartners.map(p => (p.livreur && p.livreur.niveau_fiabilite) || 0));

    console.log("=== 📊 Bornes Normalisation ===");
    console.log("⏱️ Délai → min:", minDelai, " | max:", maxDelai);
    console.log("💰 Tarif → min:", minTarif, " | max:", maxTarif);
    console.log("✅ Taux succès → min:", minSuccessRate, " | max:", maxSuccessRate);
    console.log("📆 Respect délais → min:", minDeadline, " | max:", maxDeadline);
    console.log("🛡️ Fiabilité → min:", minFiabilite, " | max:", maxFiabilite);
    console.log("===============================");

    // ✅ Calcul du score pour chaque partenaire
    const scoredPartners = eligiblePartners.map(p => {
      const normDelai = (p.delai - minDelai) / ((maxDelai - minDelai) || 1);
      const normTarif = (p.tarif - minTarif) / ((maxTarif - minTarif) || 1);
      const normSuccess = (p.success_rate - minSuccessRate) / ((maxSuccessRate - minSuccessRate) || 1);
      const normDeadline = (p.deadline - minDeadline) / ((maxDeadline - minDeadline) || 1);
      
      // Fiabilité spécifique au livreur
      const currentFiabilite = (p.livreur && p.livreur.niveau_fiabilite) || 0;
      const normFiabilite = (currentFiabilite - minFiabilite) / ((maxFiabilite - minFiabilite) || 1);

      // Inversion pour les critères où "moins = mieux"
      const invDelai = 1 - normDelai;
      const invTarif = 1 - normTarif;

      // ✅ Score pondéré avec 5 critères (incluant fiabilité)
      const score =
        adjustedWeights.delai * invDelai +
        adjustedWeights.tarif * invTarif +
        adjustedWeights.taux_succès * normSuccess +
        adjustedWeights.respect_delais * normDeadline +
        adjustedWeights.fiabilite * normFiabilite;

      return {
        ...p,
        score: Number.isFinite(score) ? parseFloat(score.toFixed(10)) : 0 // Précision 10 chiffres
      };
    }).sort((a, b) => b.score - a.score);

    console.log("🏆 Classement des partenaires (Détaillé avec livreurs) :");
    scoredPartners.forEach((p, i) => {
      console.log(
        `${i + 1}. ${p.nom_partner} | Livreur: ${p.livreur ? p.livreur.name : 'N/A'} ` +
        `→ Score: ${p.score} | Fiabilité: ${p.livreur ? p.livreur.niveau_fiabilite : 'N/A'}`
      );
    });

    return {
      bestPartner: scoredPartners[0],
      rankedPartners: scoredPartners
    };

  } catch (err) {
    console.error("❌ Erreur dans findBestPartner :", err);
    return { bestPartner: null, rankedPartners: [] };
  }
};






/**
 * 🧩 Crée une tâche de livraison à partir du meilleur partenaire sélectionné
 * @param {Object} client - infos client (nom, prénom, téléphone, adresse)
 * @param {Object[]} rankedPartners - liste triée des partenaires éligibles
 * @param {Array} products - liste des produits (JSON)
 * @param {Object} deliveryData - infos complémentaires : adresse pickup, livraison, poids, typeColis, montant, hours, date
 * @returns {Promise<Object>} - tâche créée (avec id et référence)
 */
export const createTaskDeliveryFromBestPartner = async (
  client,
  rankedPartners,
  products,
  deliveryData,
  receptorUser = null // nouveau paramètre facultatif
) => {
  try {
    if (!rankedPartners || rankedPartners.length === 0) {
      return {
        success: false,
        message: "Aucun partenaire disponible pour créer la tâche."
      };
    }

    // 🔹 Sélection du partenaire disponible
    const partnerResult = await selectAvailablePartner(rankedPartners);
    if (!partnerResult.success) {
      return { success: false, message: partnerResult.message };
    }

    const bestPartner = partnerResult.partner;
const idDelivery = (bestPartner.type_partner === 'manual' && bestPartner.livreur) 
                       ? bestPartner.livreur.user_id 
                       : null;
    const {
      nomClient,
      prenomClient,
      telephoneClient,
      adresseClient,
    } = client;

    let {
      idPickup,
      adressePickup,
      contactPickup,
      adresseLivraison,
      poids,
      typeColis,
      modePaiement,
      modeLivraison,
      hours,
      date,
      reference
    } = deliveryData;

    // 🔹 Si le mode de livraison est "agency", utiliser l'adresse du récepteur
    if (modeLivraison === "agency" && receptorUser) {
      adresseLivraison = receptorUser.address;
    }

    const typeDelivery = bestPartner.type_partner;
    const montant = modePaiement === "cash" ? parseFloat(bestPartner.tarif) || 0 : 0;

    // 🧱 Création de la tâche
    const taskId = uuidv4();

   
    const task = await TaskDelivery.create(
      taskId,
      idPickup,    // ⬅️ PASSAGE ID VENDEUR
      idDelivery,  // ⬅️ PASSAGE ID LIVREUR
      nomClient,
      prenomClient,
      telephoneClient,
      adresseClient,
      adressePickup,
      contactPickup || null,
      adresseLivraison,
      parseFloat(poids) || 0,
      typeColis || "standard",
      montant,
      modePaiement,
      modeLivraison,
      bestPartner.nom_partner,
      bestPartner.id_partner || null,
      parseFloat(bestPartner.tarif) || 0,
      bestPartner.delai || null,
      "",
      typeDelivery || 'manual',
      products, // ⬅️ CORRECTION : Passer l'objet/tableau direct
      reference || null,
      hours || null,
      date || null
    );

    console.log("✅ Nouvelle tâche de livraison créée :", task);

    // 🧭 Si le partenaire est MANUAL → création d’une mission liée au livreur
    if (bestPartner.type_partner === "manual" && bestPartner.livreur) {
      const missionId = uuidv4();
      const instructionDefaut = "Aucune instruction spécifique pour cette mission.";

      await new Promise((resolve, reject) => {
        Mission.create(
          missionId,
          taskId,
          bestPartner.livreur.user_id,
          instructionDefaut,
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        );
      });

      console.log(`🚀 Mission créée pour le livreur ${bestPartner.livreur.user_id}`);
    }

    return { success: true, task };

  } catch (error) {
    console.error("❌ Erreur serveur lors de la création de la tâche :", error);
    return { success: false, message: "Erreur serveur lors de la création de la tâche" };
  }
};




/**
 * Sélectionne le premier partenaire disponible
 * - Pour un partner manual : vérifie que le livreur n'a pas de mission en status 'picked_up'
 * - Pour les autres types : vérifie que le partner n'a pas de task_delivery en status 'picked_up'
 */
const selectAvailablePartner = async (rankedPartners) => {
  for (const partner of rankedPartners) {
    if (partner.type_partner === "manual" && partner.livreur?.user_id) {
      const missions = await Mission.findByLivreurId(partner.livreur.user_id);
      const hasWaitingTask = missions.some(m => m.task_delivery_status === "picked_up");
      if (!hasWaitingTask) {
        return { success: true, partner };
      }
    } else if (partner.type_partner !== "manual") {
      const waitingTask = await TaskDelivery.findWaitingByPartnerId(partner.id_partner);
      if (!waitingTask) {
        return { success: true, partner };
      }
    }
  }
  // Aucun partenaire dispo
  return {
    success: false,
    message: "Aucun partenaire disponible actuellement (tous occupés)."
  };
};


// ===============================
// ✅ NOUVELLES MÉTHODES DU CONTROLLER
// ===============================

TaskController.getAll = async (req, res) => {
  try {
    const tasks = await TaskDelivery.getAll();
    res.status(200).json(tasks);
  } catch (error) {
    console.error("❌ Erreur récupération des tâches :", error);
    res.status(500).json({ message: "Erreur lors de la récupération des tâches" });
  }
};

TaskController.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await TaskDelivery.getById(id);

    if (!task) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }

    res.status(200).json(task);
  } catch (error) {
    console.error("❌ Erreur récupération de la tâche :", error);
    res.status(500).json({ message: "Erreur lors de la récupération de la tâche" });
  }
};

TaskController.updateStatus = async (req, res) => {
  try {
    console.log("here")
    const { id } = req.params;
    const { statut } = req.body;
    console.log("id,statut: ", id, statut)

    // Seul log autorisé : paramètres d'entrée
    console.log("Requête de mise à jour statut - ID:", id, "Nouveau statut:", statut);

    // 1. Liste des statuts valides (Workflow enrichi)
    const validStatuses = [
      'pending',   // En attente
      'accepted',  // Accepté par le livreur
      'refused',   // Refusé par le livreur
      'picked_up', // Colis récupéré
      'delivered', // Livré avec succès
      'failed',    // Échec de livraison
      'cancelled'  // Annulé par client/admin
    ];

    if (!validStatuses.includes(statut)) {
      return res.status(400).json({ message: "Statut invalide" });
    }

    // 2. Récupération de la tâche
    const task = await TaskDelivery.getById(id);
    if (!task) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }

    // 3. Logique de protection renforcée
    // On empêche la modification si la tâche est déjà dans un état terminal ou de refus
    const terminalStatuses = ["delivered", "cancelled", "refused"];
    
    if (terminalStatuses.includes(task.statut)) {
      return res.status(400).json({
        message: `Action impossible : la tâche est déjà au statut '${task.statut}' et ne peut plus être modifiée.`
      });
    }

    // 4. Exécution de la mise à jour
    const result = await TaskDelivery.updateStatus(id, statut);

    if (result.affectedRows === 0) {
      return res.status(500).json({ message: "Échec de la mise à jour du statut en base de données" });
    }

    res.status(200).json({ 
      success: true, 
      message: `Le statut a été mis à jour avec succès : ${statut}`, 
      statut 
    });
    
  } catch (error) {
    // Log d'erreur technique (non supprimé pour la maintenance serveur)
    console.error("❌ Erreur TaskController.updateStatus :", error);
    res.status(500).json({ message: "Erreur lors de la mise à jour du statut" });
  }
};


TaskController.cancelTask = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. On récupère la tâche pour avoir l'ID du vendeur (id_partner)
    const task = await TaskDelivery.getById(id); 
    if (!task) return res.status(404).json({ message: "Tâche non trouvée" });

    // 2. Mise à jour en base de données
    await TaskDelivery.cancelTask(id);

    // 3. 🔥 ENVOI DU SIGNAL AU VENDEUR (LA PIÈCE MANQUANTE)
    // On cible la room "user_ID-DU-VENDEUR"
    if (req.io) {
      const roomName = `user_${task.id_partner}`;
      req.io.to(roomName).emit('task_status_changed', {
        reference: task.reference,
        new_status: 'cancelled'
      });
      console.log(`📢 Signal envoyé à la room ${roomName} pour la tâche ${task.reference}`);
    }

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Erreur" });
  }
};

















export default TaskController;

