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


const TaskController = {
  createTask: async (req, res) => {
    try {
      const {
        reference, // idOrder si la tâche concerne une commande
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
        receptorId
      } = req.body;



      console.log("Données reçues pour la création de tâche :", req.body);


// 🔎 Vérifier si une tâche existe déjà pour cette commande
const existingTask = await TaskDelivery.checkExistingTaskByReference(reference);
console.log("Tâche existante trouvée :", existingTask);
if (existingTask) {


  let message = "";

  if (existingTask.statut === "waiting") {
    message = "Cette commande est déjà en cours de traitement (livraison en attente).";
  } else if (existingTask.statut === "success") {
    message = "Cette commande a déjà été livrée avec succès.";
  }

  return res.status(409).json({
    success: false,
    message,
    code: existingTask.statut // 'waiting' ou 'success'
  });
}


      
      // ✅ 1. Vérification de la commande
      if (!reference || !modeLivraison  || !modePaiement) {
        return res.status(400).json({ message: "La référence de la commande est requise." });
      }
       // ⚠️ Vérification de conformité des modes
    if (modeLivraison === "home" && modePaiement !== "mobilemoney") {
      return res.status(400).json({
        message: "Non-conformité : pour une livraison à domicile (home), le mode de paiement doit être 'payed'."
      });
    }

      const orderData = await Order.getById(reference);
      if (!orderData || orderData.length === 0) {
        return res.status(404).json({ message: "Commande introuvable avec cette référence." });
      }

      const order = orderData[0];

      // ✅ 2. Récupération des produits de la commande
      const products = await Order.getProductsByOrderId(reference);
      const totalWeightKg = products.reduce((sum, p) => sum + (p.total_weight || 0), 0);

      // ✅ 3. Récupération des infos client
      const userId = order.client_id;
      const client = await new Promise((resolve, reject) => {
        User.findById(userId, (err, result) => {
          if (err) reject(err);
          else resolve(result[0]);
        });
      });

      if (!client) {
        return res.status(404).json({ message: "Client introuvable pour cette commande." });
      }

      // ✅ 4. Récupération des infos du pickup
      if (!pickupId) {
        return res.status(400).json({ message: "pickupId requis pour déterminer le point de ramassage." });
      }

      const pickupUser = await new Promise((resolve, reject) => {
        User.findById(pickupId, (err, result) => {
          if (err) reject(err);
          else resolve(result[0]);
        });
      });

      if (!pickupUser) {
        return res.status(404).json({ message: "Utilisateur pickup introuvable." });
      }

      // Vérifier le rôle
      if (!["agency", "seller"].includes(pickupUser.role)) {
        return res.status(400).json({ message: "Le pickupId doit être un utilisateur de type 'agency' ou 'seller'." });
      }

      // ✅ Si c’est une agence, vérifier si can_pickup est true
      if (pickupUser.role === "agency") {
  
        if (pickupUser.details.can_pickup !== 1) {

          return res.status(403).json({ message: "Cette agence ne peut pas effectuer de pickup." });
        }
      }
// ✅ 6. Détermination automatique du véhicule adapté au poids total
// ✅ 4bis. Récupération des infos du récepteur (receptor)
let receptorUser = null;
if (receptorId) {
  receptorUser = await new Promise((resolve, reject) => {
    User.findById(receptorId, (err, result) => {
      if (err) reject(err);
      else resolve(result[0]);
    });
  });

  if (!receptorUser) {
    return res.status(404).json({ message: "Utilisateur récepteur introuvable." });
  }

  // Vérifier le rôle
  if (receptorUser.role !== "agency") {
    return res.status(400).json({ message: "Le récepteur doit être un utilisateur de type 'agency'." });
  }

  // Vérifier si peut recevoir
  if (receptorUser.details.can_receive !== 1) {
    return res.status(403).json({ message: "Cette agence ne peut pas recevoir de livraison." });
  }
}

console.log(receptorUser)

// Récupération de tous les véhicules enregistrés
const allVehicules = await new Promise((resolve, reject) => {
  TypeVehicule.getAll((err, results) => {
    if (err) reject(err);
    else resolve(results);
  });
});

if (!allVehicules || allVehicules.length === 0) {
  return res.status(404).json({ message: "Aucun type de véhicule enregistré dans la base." });
}

// Poids total de la commande
console.log(`🚚 Poids total de la commande : ${totalWeightKg} kg`);

// Recherche du véhicule dont la capacité correspond à ce poids
const vehiculeAdapte = allVehicules.find(
  v => totalWeightKg >= v.min_capacity && totalWeightKg <= v.capacity
);

// Si aucun véhicule n'est trouvé, on retourne une erreur claire
if (!vehiculeAdapte) {
  return res.status(400).json({
    message: `Aucun véhicule adapté pour un poids total de ${totalWeightKg} kg.`,
    suggestion: "Veuillez enregistrer un véhicule couvrant cette plage de poids."
  });
}

// Sinon, on continue et on affiche le véhicule choisi
console.log(`✅ Véhicule adapté trouvé : ${vehiculeAdapte.NomVehicule} (plage ${vehiculeAdapte.min_capacity}-${vehiculeAdapte.capacity} kg)`);

// 3. Attribution automatique de la taille du colis


      // ✅ 8. Détermination des adresses
      const adressePickup = pickupUser.address;
      const adresseLivraison = client.address;

     console.log("Adresse pickup :", adressePickup,"Adresse livraison :",adresseLivraison);
// 🔍 Étape : Recherche du meilleur partenaire avant création


const partenairesDisponibles = await getPartnerOptionsWithTarif(
  pickupUser,
  client,
  products,
  totalWeightKg,
  typeDelivery,
  date
);


if (partenairesDisponibles.length === 0) {
  return res.status(404).json({
    message: "Aucun partenaire compatible trouvé pour le poids spécifié."
  });
}
console.log("client,",client,pickupUser)
// ✅ Appel correct de findBestPartner
const { bestPartner, rankedPartners } = await findBestPartner(
  partenairesDisponibles,
  client,
  products,
  req.body,
  reference,
  fragile
);

console.log("🏆 Meilleur partenaire sélectionné :", bestPartner);

console.log("📊 Classement complet :", rankedPartners);
console.log("📊 les livreurs 0 :", rankedPartners[1].livreurs[0]);
// ✅ 9. Création de la tâche de livraison dans la base
const typeColis = fragile ? "fragile" : "standard";

// Données du client
const clientData = {
  nomClient: client.name || "",
  prenomClient: client.firstname || "",
  telephoneClient: client.phone_number || "",
  adresseClient: client.address || "",
};
// Données pour la livraison
const deliveryData = {
  adressePickup: pickupUser.address || "",
  contactPickup: pickupUser.phone_number || "",
  adresseLivraison: client.address || "",
  poids: totalWeightKg,
  typeColis,
  modePaiement: modePaiement,     // ✅ récupéré du body
  modeLivraison: modeLivraison,    // ✅ récupéré du body
  hours: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
  date: new Date().toISOString().split("T")[0],
  reference
};

const newTask = await createTaskDeliveryFromBestPartner(
  clientData,
  rankedPartners,
  products,
  deliveryData,
  receptorUser // <-- pass the agency/receptor user here
);


if (!newTask.success) {
  // Envoie un message clair au frontend
  return res.status(400).json({ success: false, message: newTask.message });
}

// ✅ Réponse finale correcte pour le front
res.status(201).json({
  success: true,
  message: "Tâche de livraison créée avec succès",
  task: newTask.task
});

    } catch (error) {
      console.error("❌ Erreur lors de la création de tâche :", error);
      res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
  },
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


// ⚡ Ajustement de generatePartnerOptions pour typeDelivery par défaut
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
    console.log("🔍 Analyse du meilleur partenaire...",eligiblePartners);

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

// ✅ Poids selon ville
const weightCity = isCapital
  ? { delai: 0.35, tarif: 0.20, taux_succès: 0.25, respect_delais: 0.20 } // Capital → priorité rapidité
  : { delai: 0.20, tarif: 0.35, taux_succès: 0.25, respect_delais: 0.20 }; // Rural → priorité tarif

// ✅ Poids selon fragilité
const weightFragile = fragile
  ? { delai: 0.20, tarif: 0.15, taux_succès: 0.35, respect_delais: 0.30 } // Fragile → priorité fiabilité & délai respect
  : { delai: 0.30, tarif: 0.30, taux_succès: 0.20, respect_delais: 0.20 }; // Normal

// ✅ Pondération finale = moyenne des deux
const adjustedWeights = {
  delai: (weightCity.delai + weightFragile.delai) / 2,
  tarif: (weightCity.tarif + weightFragile.tarif) / 2,
  taux_succès: (weightCity.taux_succès + weightFragile.taux_succès) / 2,
  respect_delais: (weightCity.respect_delais + weightFragile.respect_delais) / 2
};

console.log("🏙️ Capitale:", isCapital);
console.log("📦 Fragile:", fragile);
console.log("⚖️ Poids Ville:", weightCity);
console.log("🛡️ Poids Fragile:", weightFragile);
console.log("✅ Poids Final Utilisé:", adjustedWeights);


    console.log("⚖️ Pondérations par défaut :", adjustedWeights);

    console.log(" etat colis : ",fragile)
     console.log(" clients: ",client)

    // ✅ Normalisation des bornes
    const maxDelai = Math.max(...eligiblePartners.map(p => p.delai || 1));
    const minDelai = Math.min(...eligiblePartners.map(p => p.delai || 1));

    const maxTarif = Math.max(...eligiblePartners.map(p => p.tarif || 1));
    const minTarif = Math.min(...eligiblePartners.map(p => p.tarif || 1));

    const maxSuccessRate = Math.max(...eligiblePartners.map(p => p.success_rate || 0));
    const minSuccessRate = Math.min(...eligiblePartners.map(p => p.success_rate || 0));

    const maxDeadline = Math.max(...eligiblePartners.map(p => p.deadline || 0));
    const minDeadline = Math.min(...eligiblePartners.map(p => p.deadline || 0));

    console.log("=== 📊 Bornes Normalisation ===");
    console.log("⏱️ Délai → min:", minDelai, " | max:", maxDelai);
    console.log("💰 Tarif → min:", minTarif, " | max:", maxTarif);
    console.log("✅ Taux succès → min:", minSuccessRate, " | max:", maxSuccessRate);
    console.log("📆 Respect délais → min:", minDeadline, " | max:", maxDeadline);
    console.log("===============================");

    // ✅ Calcul du score pour chaque partenaire
    const scoredPartners = eligiblePartners.map(p => {
      const normDelai = (p.delai - minDelai) / ((maxDelai - minDelai) || 1);
      const normTarif = (p.tarif - minTarif) / ((maxTarif - minTarif) || 1);
      const normSuccess = (p.success_rate - minSuccessRate) / ((maxSuccessRate - minSuccessRate) || 1);
      const normDeadline = (p.deadline - minDeadline) / ((maxDeadline - minDeadline) || 1);

      // Inversion pour les critères où "moins = mieux"
      const invDelai = 1 - normDelai;
      const invTarif = 1 - normTarif;

      // ✅ Score pondéré avec pondérations fixes
      const score =
        adjustedWeights.delai * invDelai +
        adjustedWeights.tarif * invTarif +
        adjustedWeights.taux_succès * normSuccess +
        adjustedWeights.respect_delais * normDeadline;

      return {
        ...p,
        score: Number.isFinite(score) ? parseFloat(score.toFixed(3)) : 0 // évite NaN
      };
    }).sort((a, b) => b.score - a.score);

    console.log("🏆 Classement des partenaires :");
    scoredPartners.forEach((p, i) => {
      console.log(`${i + 1}. ${p.nom_partner} → Score: ${p.score}`);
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

    const {
      nomClient,
      prenomClient,
      telephoneClient,
      adresseClient,
    } = client;

    let {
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
      typeDelivery,
      JSON.stringify(products) || "[]",
      reference,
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
 * - Pour un partner manual : vérifie que le livreur n'a pas de mission en status 'waiting'
 * - Pour les autres types : vérifie que le partner n'a pas de task_delivery en status 'waiting'
 */
const selectAvailablePartner = async (rankedPartners) => {
  for (const partner of rankedPartners) {
    if (partner.type_partner === "manual" && partner.livreur?.user_id) {
      const missions = await Mission.findByLivreurId(partner.livreur.user_id);
      const hasWaitingTask = missions.some(m => m.task_delivery_status === "waiting");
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
   
    const { id } = req.params;
    const { statut } = req.body;

    // ✅ Vérification du statut envoyé
    if (!["waiting", "success", "failed", "cancelled"].includes(statut)) {
      return res.status(400).json({ message: "Statut invalide" });
    }
  

    // 🔹 Récupérer la tâche existante
    const task = await TaskDelivery.getById(id);
     console.log("dhdhd djdjdj",task);
    if (!task) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }

    // 🔹 Vérifier si la tâche est déjà dans un statut autre que waiting
    if (task.statut !== "waiting") {
      return res.status(400).json({
        message: `Impossible de mettre à jour : la tâche est déjà dans l'état '${task.statut}'`
      });
    }

    // 🔹 Mise à jour
    const result = await TaskDelivery.updateStatus(id, statut);

    if (result.affectedRows === 0) {
      return res.status(500).json({ message: "Échec de la mise à jour du statut" });
    }

    res.status(200).json({ success: true, message: "Statut mis à jour avec succès", statut });
    
  } catch (error) {
    console.error("❌ Erreur mise à jour statut :", error);
    res.status(500).json({ message: "Erreur lors de la mise à jour du statut" });
  }
};




















export default TaskController;

