// controllers/DeliveryRequestController.js
import axios from 'axios';
import DeliveryRequest from '../models/DeliveryRequestModel.js';
import Partner from '../models/DeliveryPartnerModel.js'; // optionnel si tu préfères passer par l'API externe
import { v4 as uuidv4 } from 'uuid';
import Order from '../models/orderModel.js'; // assure-toi que ce chemin est correct
import Notification from '../models/NotificationModel.js';
import OrderItem from '../models/orderItemModel.js';
const ponderations = {
  "chaussure": {
    delai: 0.2,
    tarif: 0.4,
    taux_succès: 0.2,
    respect_delais: 0.2
  },
  "electronique": {
    delai: 0.2,
    tarif: 0.1,
    taux_succès: 0.4,
    respect_delais: 0.3
  },
  "habit": {
    delai: 0.2,
    tarif: 0.3,
    taux_succès: 0.2,
    respect_delais: 0.3
  },
  "Infomatique": {
    delai: 0.25,
    tarif: 0.15,
    taux_succès: 0.35,
    respect_delais: 0.25
  }
};
const zoneWeights = {
  // --- Par villes ---
  "bamako": {
    delai: 0.3,
    tarif: 0.1,
    taux_succès: 0.3,
    respect_delais: 0.3
  },
  "dakar": {
    delai: 0.2,
    tarif: 0.1,
    taux_succès: 0.4,
    respect_delais: 0.3
  },
  "abidjan": {
    delai: 0.15,
    tarif: 0.3,
    taux_succès: 0.3,
    respect_delais: 0.25
  },
  "toronto": { // fallback test
    delai: 0.25,
    tarif: 0.25,
    taux_succès: 0.25,
    respect_delais: 0.25
  },

  // --- Par pays Afrique de l'Ouest ---
  "senegal": {
    delai: 0.2,
    tarif: 0.2,
    taux_succès: 0.35,
    respect_delais: 0.25
  },
  "côte d'ivoire": {
    delai: 0.2,
    tarif: 0.3,
    taux_succès: 0.3,
    respect_delais: 0.2
  },
  "mali": {
    delai: 0.3,
    tarif: 0.2,
    taux_succès: 0.25,
    respect_delais: 0.25
  },
  "burkina faso": {
    delai: 0.25,
    tarif: 0.25,
    taux_succès: 0.25,
    respect_delais: 0.25
  },
  "ghana": {
    delai: 0.2,
    tarif: 0.3,
    taux_succès: 0.3,
    respect_delais: 0.2
  },
  "nigeria": {
    delai: 0.2,
    tarif: 0.2,
    taux_succès: 0.25,
    respect_delais: 0.35
  }
};




// Séparation de la logique de recherche du meilleur partenaire
// Choisir le type de produit dominant
function getDominantProductType(products) {
  const counts = {};
  for (const p of products) {
    const type = p.product_category?.toLowerCase() || "autre";
    counts[type] = (counts[type] || 0) + 1;
  }

  // Trouver le max
  const maxCount = Math.max(...Object.values(counts));
  const candidates = Object.keys(counts).filter(t => counts[t] === maxCount);

  if (candidates.length === 1) {
    return candidates[0];
  }

  // En cas d’égalité, on choisit le type qui privilégie taux_succès
  return candidates.reduce((best, current) => {
    const bestScore = ponderations[best]?.taux_succès || 0;
    const currentScore = ponderations[current]?.taux_succès || 0;
    return currentScore > bestScore ? current : best;
  }, candidates[0]);
}



const findBestPartner = async (eligiblePartners,client, products, body,orderId,) => {
  // 1. Trouver le type dominant
  const clientAddress = client.client_address;
  const clientCity = client.client_city;
  const clientCountry = client.client_country;
  const productType = getDominantProductType(products);

  console.log("product type score",ponderations)
   console.log("zone score",zoneWeights)
  // 2. Pondérations produit et zone
  const base = ponderations[productType] || { delai: 0.2, tarif: 0.15, taux_succès: 0.5, respect_delais: 0.15 };  // par defaut ou si on a plusieurs types dominants 
  const zone = zoneWeights[clientCountry.toLowerCase()] || base;

  const adjustedWeights = {
    delai: (base.delai + zone.delai) / 2,
    tarif: (base.tarif + zone.tarif) / 2,
    taux_succès: (base.taux_succès + zone.taux_succès) / 2,
    respect_delais: (base.respect_delais + zone.respect_delais) / 2
  };

  console.log("Pondérations ajustées moyenne :", adjustedWeights);
// 3. Normalisation avec min et max
const maxDelai = Math.max(...eligiblePartners.map(p => p.delai || 1));
const minDelai = Math.min(...eligiblePartners.map(p => p.delai || 1));

const maxTarif = Math.max(...eligiblePartners.map(p => p.tarif || 1));
const minTarif = Math.min(...eligiblePartners.map(p => p.tarif || 1));

const maxSuccessRate = Math.max(...eligiblePartners.map(p => p.success_rate || 0));
const minSuccessRate = Math.min(...eligiblePartners.map(p => p.success_rate || 0));

const maxDeadline = Math.max(...eligiblePartners.map(p => p.deadline_respect || 0));
const minDeadline = Math.min(...eligiblePartners.map(p => p.deadline_respect || 0));
// 🔍 Debug : afficher les bornes
console.log("=== Bornes Normalisation ===");
console.log("Delai → min:", minDelai, " | max:", maxDelai);
console.log("Tarif → min:", minTarif, " | max:", maxTarif);
console.log("Taux de succès → min:", minSuccessRate, " | max:", maxSuccessRate);
console.log("Respect délais → min:", minDeadline, " | max:", maxDeadline);
console.log("============================");
const scorePartners = (partners) => {
  return partners.map(p => {
    // Normalisation min-max
    const normDelai = (p.delai - minDelai) / (maxDelai - minDelai || 1);
    const normTarif = (p.tarif - minTarif) / (maxTarif - minTarif || 1);
    const normSuccess = (p.success_rate - minSuccessRate) / (maxSuccessRate - minSuccessRate || 1);
    const normDeadline = (p.deadline_respect - minDeadline) / (maxDeadline - minDeadline || 1);

    // Inversion pour les critères "plus petit est meilleur"
    const invDelai = 1 - normDelai;   // plus petit délai = mieux
    const invTarif = 1 - normTarif;   // plus petit tarif = mieux

    // Score pondéré
    const score = (
      adjustedWeights.delai * invDelai +
      adjustedWeights.tarif * invTarif +
      adjustedWeights.taux_succès * normSuccess +
      adjustedWeights.respect_delais * normDeadline
    );

    return { ...p, score };
  }).sort((a, b) => b.score - a.score);
};


   let taskResult ;
  // 4. Essayer les partenaires un par un
  let remainingPartners = [...eligiblePartners];
  while (remainingPartners.length > 0) {
    const scored = scorePartners(remainingPartners);
    console.log("partner avec score",scored)
    const bestPartner = scored[0];

    try {
       taskResult = await CreateTask(body, bestPartner);

      if (taskResult.success) {
        console.log(`✅ Tâche acceptée par ${bestPartner.name}`);
           console.log("task data: ",taskResult.data)
        return {bestPartner,taskResult:taskResult.data};
      } else {
        console.warn(`❌ ${bestPartner.name} a échoué, on passe au suivant`);
      }
    } catch (err) {
      console.error(`⚠️ Erreur avec ${bestPartner.name}`, err.message);
    }

  
    // Retirer ce partenaire et continuer
    remainingPartners = remainingPartners.filter(p => p.id !== scored[0].id);

  }

  return null;
};


const calculateTarif = async (destination, products, deliveryType = "STANDARD", partner) => {
  try {
  
    const sizeDetails = products.map((product) => ({
      quantity: product.quantity,
      weight: product.product_weight / 1000, // en kilogrammes
      height: 0,
      length: 0,
      width: 0,
    }));

    const body = {
      destination,
      deliveryType,
      sizeDetails,
    };

    console.log("🔍 Body envoyé pour le tarif :", body);

    const endpoint = partner.tarif_request;
    if (!endpoint) {
      throw new Error("L'endpoint de tarification (requestarif) est manquant dans le partenaire.");
    }

    const response = await axios.post(
      endpoint,
      body,
      {
        headers: {
          Authorization: `Bearer ${partner.token}`,
          "Content-Type": "application/json",
        },
      }
    );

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

const CreateTask = async (body, partner) => {
  try {
   console.log('body pour tache: ',body)
   console.log('body pour parcels : ',body.parcels)
    const response = await axios.post(
      "https://api.papslogistics.com/tasks/",
      body,
      {
        headers: {
          Authorization: `Bearer ${partner.token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("❌ Erreur lors de la création de la tâche :",error.response?.data, {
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
const checkExistingDeliveryRequests = async (orderId) => {
  try {
    const existingRequest = await DeliveryRequest.findByOrderIdAndStatus(orderId, ['en_cours', 'livré']);
    if (existingRequest) {
      return {
        conflict: true,
        response: {
          statusCode: 409,
          body: {
            message: `Une demande de livraison est déjà ${existingRequest.status} pour cette commande.`,
            status: existingRequest.status,
            deliveryRequestId: existingRequest.id
          }
        },
        blacklist: []
      };
    }

    const failedRequest = await DeliveryRequest.findByOrderIdAndStatus(orderId, ['echec']);
    const blacklistedPartnerIds = failedRequest ? [failedRequest.partner_id] : [];

    return {
      conflict: false,
      blacklist: blacklistedPartnerIds
    };
  } catch (error) {
    console.error("Erreur dans checkExistingDeliveryRequests :", error);
    return {
      conflict: true,
      response: {
        statusCode: 500,
        body: {
          message: "Erreur lors de la vérification des demandes existantes.",
          error: error.message
        }
      },
      blacklist: []
    };
  }
};

// Fonction pour générer les partenaires enrichis avec tache, tarif et delai
// Fonction pour générer les partenaires enrichis avec tache, tarif et delai
const generatePartnerOptions = async (partners, body, client, products) => {
  const destination = client.client_address;
  const enrichedPartners = [];

  for (const partner of partners) {
    // 1. Créer la tâche
    const taskResponse = await CreateTask(body, partner);

    if (!taskResponse.success) {
      console.warn(`❌ Tâche échouée (erreur réseau/API) pour ${partner.name}`);
      continue;
    }

    const taskPayload = taskResponse.data; // payload brut de Paps
    const taskData = taskPayload?.data;
     console.log("task data: ",taskPayload)
    // Vérification métier (API a répondu mais avec une erreur business)

   
    if (!taskData || taskPayload?.code !== 200) {
      console.warn(
        `❌ Tâche invalide pour ${partner.name} : ${taskPayload?.message || "Erreur inconnue"}`
      );
      continue; // passe au prochain partenaire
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

    // 2. Calcul du tarif
    const tarifResult = await calculateTarif(destination, products, "STANDARD", partner);
console.log("tarif result: ",tarifResult)
    if (tarifResult.success==false) {
      console.warn(`❌ Tarif échoué pour ${partner.name}`);
      continue;
    }

    const tarif = tarifResult.data.data.price;

    // 3. Reformulation
    enrichedPartners.push({
      id: partner.id,
      name: partner.name,
      success_rate: partner.success_rate,
      deadline_respect: partner.deadline_respect,
      delivery_zones: partner.delivery_zones,
      delai,
      tarif,
      token: partner.token,
    });
  }

  return enrichedPartners;
};

function getEligiblePartners(client, allPartners, blacklistedPartnerIds = []) {
  const clientCity = client.client_city?.toLowerCase() || "";
  const clientCountry = client.client_country?.toLowerCase() || "";

  return allPartners
    .filter(p => !blacklistedPartnerIds.includes(p.id))
    .map(p => ({
      ...p,
      // Si tes zones sont imbriquées genre { country: "...", city: "..." }
      parsedZones: p.delivery_zones.map(z => ({
        country: z.country?.toLowerCase() || "",
        city: z.city?.toLowerCase() || ""
      }))
    }))
    .filter(p =>
      p.parsedZones.some(zone => {
        if (!zone.country) return false;

        // Match par pays uniquement
        if (!zone.city) {
          return zone.country === clientCountry;
        }

        // Match pays + ville
        return zone.country === clientCountry && zone.city === clientCity;
      })
    );
}



const DeliveryRequestController = {
  createRequest: async (req, res) => {
    try {
     const {
        orderId,
        point_pickup,
        date,
        heure,
        typeVehicule,
        infoSupple,
        referenceColis,
        typeTache,
      } = req.body;

         if (
        !orderId ||
        !point_pickup ||
        !point_pickup.nom ||
        !point_pickup.prenom ||
        !point_pickup.contact ||
        !point_pickup.address ||
        !point_pickup.city ||
        !point_pickup.country ||
        !date ||
        !heure ||
        !typeVehicule ||
        !referenceColis ||
        !typeTache
      ) {
        return res.status(400).json({
          success: false,
          message: "⚠️ Tous les champs obligatoires doivent être remplis.",
        });
      }
      const fullOrder = await Order.getById(orderId);
      if (!fullOrder || fullOrder.length === 0) {
        return res.status(404).json({ message: "Commande introuvable." });
      }

      const client = fullOrder[0];
      const products = await Order.getProductsByOrderId(orderId);
      if (!products || products.length === 0) {
        return res.status(400).json({ message: "Aucun produit trouvé pour cette commande." });
      }

      // Calcul du poids total
      const totalWeight = products.reduce((sum, p) => sum + (p.total_weight* p.quantity), 0);
    // 4. Calculer le prix total
      const prixCommande = products.reduce((sum, p) => sum + (p.product_price * p.quantity), 0);

      const totalWeightKg = totalWeight / 1000;

// 3. Attribution automatique de la taille du colis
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

     

      
      const clientAddress = client.client_address;
      const clientCity = client.client_city;
      const clientCountry = client.client_country;

      const { nomVendeur, contactVendeur, vendeurAddress } = point_pickup;

console.log("Point de pickup :", client);
  const body = {
  type: typeTache?.toUpperCase(), // "PICKUP"
  datePickup: date,
  timePickup: heure,
  vehicleType: typeVehicule?.toUpperCase(), // "SCOOTER"
  address: `${clientCity}, ${clientCountry}`,
  receiver: {
    firstname: client.client_firstname,
    lastname: client.client_name,
    phoneNumber: client.client_contact,
    email: client.client_email || "exemple@domain.com",
    entreprise:"",
    address: client.client_address,
    specificationAddress: client.client_address || ""
  },
  parcels: products.map((product) => ({
    identity_of_pickup_address: {
      address_pickup: point_pickup.address,
      firstname: point_pickup.prenom,
      lastname: point_pickup.nom,
      phoneNumber: point_pickup.contact
    },
    packageSize: tailleColis,
    description: product.description,
    additionalInfo: infoSupple || "N/A",
    Reference: referenceColis || `CMD-${orderId}-${product.product_id}`,
    price: Number(product.product_price),  // assure que c’est un nombre
    amountCollect: Number(product.product_price) * product.quantity,
    isFromAPI: true
  }))
};

console.log('produits: ',products)

const { conflict, response, blacklist: blacklistedPartnerIds } = await checkExistingDeliveryRequests(orderId);
if (conflict) {
  return res.status(response.statusCode).json(response.body);
}

      const responses = await axios.get('http://localhost:3000/api/partner');
      const allPartners = responses.data;
      console.log("Tous les partenaires récupérés :", allPartners);


      try {
  const enrichedPartners = await generatePartnerOptions(allPartners, body, client, products);
  // ...


      if (!enrichedPartners.length) {

  return res.status(400).json({
    success: false,
    message: "Aucun partenaire disponible pour cette livraison, possiblement à cause du poids, d’une zone non couverte ou d’une absence de réponse.",
  });
}

      console.log("Partenaires enrichis :", enrichedPartners);
       console.log("Partenaires enrichis zones  :", enrichedPartners[0].delivery_zones);


       // Vérifier si aucun partenaire n'a pu être enrichi

      const eligiblePartners = getEligiblePartners(client, enrichedPartners, blacklistedPartnerIds)
      ;
    if (!eligiblePartners.length) {
  return res.status(400).json({
    success: false,
    message: "Aucun partenaire disponible pour cette livraison, possiblement à cause du poids, d’une zone non couverte ou d’une absence de réponse.  Verifier la coherence du pickup",
  });
}


        console.log("Partenaires elligible :",eligiblePartners);

   

const { bestPartner, taskResult } = await findBestPartner(eligiblePartners, client, products, body, orderId);

if (!bestPartner) {
  return res.status(400).json({ message: "Aucun partenaire n'a accepté la demande." });
}

// Créer la deliveryRequest avec le taskId et le tarif/delais depuis taskResult
   const requestId = uuidv4();
const deliveryRequest = await DeliveryRequest.create(
  requestId,
  bestPartner.id,
  bestPartner.name,
  orderId,
  client.client_address,
  client.client_city,
  client.client_country,
  products,
  taskResult.data._id, // taskId
  bestPartner.tarif, // tarif
  bestPartner.delai  // delais
);



      await Notification.create(requestId, "en_cours", `Demande de livraison créée pour ${bestPartner.name}`, bestPartner.id);

      return res.status(201).json({
        message: "Demande de livraison créée avec succès.",
        partner: bestPartner,
        deliveryRequestId: requestId
      });

} catch (err) {
  return res.status(400).json({ 
    success: false, 
    message: err.message 
  });
}


 /*

      // ✅ Création de la demande de livraison
   
      const deliveryRequest = await DeliveryRequest.create(
        requestId,
        bestPartner.id,
        bestPartner.name,
        orderId,
        clientAddress,
        totalWeight,
        clientCity,
        clientCountry,
        point_pickup.nom,
        point_pickup.prenom,
        point_pickup.contact,
        point_pickup.address,
        point_pickup.city,
        point_pickup.country,
        prixCommande,
        typeVehicule || null,
        tailleColis || null,
        infoSupple || null,
        referenceColis || null,
        typeTache || null,
        products,
        date,
        heure,
        taskid
      );



      await Notification.create(requestId, "en_cours", `Demande de livraison créée pour ${bestPartner.name}`, bestPartner.id);

      return res.status(201).json({
        message: "Demande de livraison créée avec succès.",
        partner: bestPartner,
        deliveryRequestId: requestId
      });
*/
    } catch (error) {

      console.error("Erreur lors de la création de la demande de livraison :", error);
      return res.status(500).json({ message: "Erreur serveur lors de la création de la demande." });
    }
  },

  //fonction de mise à jour du statut de la demande pour le partenaire
//fonction de mise à jour du statut de la demande pour le partenaire
  updateStatus: async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatus = ['en_cours', 'livré', 'echec'];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ error: 'Statut invalide. Les statuts valides sont : en_cours, livré, echec.' });
    }

    try {
      const request = await DeliveryRequest.getById(id);
      if (!request) {
        return res.status(404).json({ error: 'Demande de livraison introuvable.' });
      }

      await DeliveryRequest.updateStatus(id, status);
      res.json({ message: 'Statut de la demande mis à jour avec succès.', status });

    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut de la demande :', error);
      res.status(500).json({ error: 'Erreur serveur lors de la mise à jour du statut.' });
    }
  },



  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const request = await DeliveryRequest.getById(id);

    
      res.json(request);
    } catch (error) {
      console.error('Erreur lors de la récupération de la demande de livraison :', error);
      res.status(500).json({ error: 'Erreur serveur lors de la récupération de la demande de livraison.' });
    }
  },


getByOrderId: async (req, res) => {
  
  try {
    const { orderId } = req.params;
    
    const requests = await DeliveryRequest.findAllByOrderId(orderId); // Adapter selon ton ORM

  
    res.json(requests);
  } catch (error) {
    console.error('Erreur route /by-order/:orderId :', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  
};
},

getByPartnerId: async (req, res) => {
  try {
    const { partnerId } = req.params;
    const requests = await DeliveryRequest.findAllByPartnerId(partnerId);
    console.log('Récupération des demandes par partenaire:', requests);
    res.json(requests);
  } catch (error) {
    console.error('Erreur route /by-partner/:partnerId :', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
},
getAll: async (req, res) => {
    try {
      const requests = await DeliveryRequest.findAll();
      res.json(requests);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des demandes :', error);
      res.status(500).json({ error: "Erreur serveur." });
    }
  },

  getPartnersInRequests: async (req, res) => {
    try {
      const partners = await DeliveryRequest.getPartnersInRequests();
      res.status(200).json(partners);
    } catch (error) {
      console.error("Erreur lors de la récupération des livreurs avec demandes :", error);
      res.status(500).json({ error: "Erreur serveur" });
    }
  },


}
export default DeliveryRequestController;
