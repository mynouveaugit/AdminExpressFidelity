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
  "toronto": {
    delai: 0.25,
    tarif: 0.25,
    taux_succès: 0.25,
    respect_delais: 0.25
  },
  "abidjan": {
    delai: 0.15,
    tarif: 0.3,
    taux_succès: 0.3,
    respect_delais: 0.25
  }
};


const DeliveryRequestController = {
  createRequest: async (req, res) => {

    console.log('test')

    try {

const { item_id } = req.body;
const details = await OrderItem.getFullDetailsById(item_id);

console.log("🧾 Détails de la commande :",details);
if (!details) {
  return res.status(404).json({ message: "OrderItem introuvable." });
}

const orderId = details.order_id;
const clientAddress = details.client_address;
const productName = details.product_name;
const unitPrice = parseFloat(details.product_price);
const productType = details.product_category;
const totalWeight = parseFloat(details.product_weight) * details.quantity;
const clientCity = details.client_city;
const clientCountry = details.client_country;
const nomVendeur = details.seller_name;
const contactVendeur = details.seller_email;
const vendeurAddress = details.seller_address;
const productId = details.product_id;
const productCategory = details.product_category;
const productDescription = details.product_description;





// 🔁 Étape 1.5 : Exclure les partenaires qui ont échoué pour cette commande
const failedRequest = await DeliveryRequest.findByOrderIdAndStatus(orderId, ['echec']);
const blacklistedPartnerIds = failedRequest ? [failedRequest.partner_id] : [];


       // 🔍 Étape 0 : Vérifier si une demande existe déjà pour cet orderId avec un statut actif

    console.log('Vérification des demandes existantes pour l\'orderId:',req.body);
    const existingRequest = await DeliveryRequest.findByOrderIdAndStatus(orderId, ['en_cours', 'livré']);

    if (existingRequest) {
      console.log('Demande existante trouvée:', existingRequest);
      return res.status(409).json({
        message: `Une demande de livraison est déjà ${existingRequest.status === 'en_cours' ? 'en cours de traitement' : 'livrée'} pour cette commande.`,
        status: existingRequest.status,
        deliveryRequestId: existingRequest.id
      });
    }
    
   
      // 1. Récupérer les partenaires
      const response = await axios.get('http://localhost:3000/api/partner');
      const allPartners = response.data;

      // 2. Filtrer les partenaires disponibles ET qui livrent dans la zone
const eligiblePartners = allPartners
  .filter(partner => partner.disponible === 1)
  .filter(partner => !blacklistedPartnerIds.includes(partner.id)) // ❌ Exclusion ici
  .map(partner => {
    const parsedZones = Array.isArray(partner.delivery_zones)
      ? partner.delivery_zones
      : JSON.parse(partner.delivery_zones);
    return { ...partner, parsedZones };
  })
  .filter(partner =>
    partner.parsedZones.some(zone =>
      zone.zone?.toLowerCase() === clientCity.toLowerCase()
    )
  );


console.log('🎯 partner:', eligiblePartners);

      if (eligiblePartners.length === 0) {
        return res.status(404).json({ message: 'Aucun partenaire disponible pour cette zone.' });
      }
function getAdjustedWeights(productType, clientCity) {
  const base = ponderations[productType] || {
    delai: 0.25, tarif: 0.25, taux_succès: 0.25, respect_delais: 0.25
  };

  const zone = zoneWeights[clientCity.toLowerCase()] || base;

  return {
    delai: (base.delai + zone.delai) / 2,
    tarif: (base.tarif + zone.tarif) / 2,
    taux_succès: (base.taux_succès + zone.taux_succès) / 2,
    respect_delais: (base.respect_delais + zone.respect_delais) / 2
  };
}


    // 🔁 Étape 3 : Évaluation et tri des partenaires
let remainingPartners = [...eligiblePartners];

const maxDeadline = Math.max(...eligiblePartners.map(p => p.deadline_respect));
const maxSuccessRate = Math.max(...eligiblePartners.map(p => p.success_rate));
const maxTarif = Math.max(...eligiblePartners.map(p => p.tarif || 1));
const adjustedWeights = getAdjustedWeights(productType, clientCity);

// Fonction pour recalculer les scores
function scorePartners(partners) {
  return partners.map(partner => {
    const normDelai = partner.deadline_respect / maxDeadline;
    const normTauxSucces = partner.success_rate / maxSuccessRate;
    const normTarif = (partner.tarif || 1) / maxTarif;
    const normRespectDelais = partner.deadline_respect / maxDeadline;

    const score = (adjustedWeights.delai * normDelai) +
                  (adjustedWeights.tarif * (1 - normTarif)) +
                  (adjustedWeights.taux_succès * normTauxSucces) +
                  (adjustedWeights.respect_delais * normRespectDelais);

    return { ...partner, score };
  }).sort((a, b) => b.score - a.score);
}

let bestPartner = null;
let partnerAccepted = false;

// Fonction pour faire un fetch avec timeout
function fetchWithTimeout(url, timeout = 4000) {
  return Promise.race([
    fetch(url).then(res => res.json()),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), timeout)
    )
  ]);
}

while (remainingPartners.length > 0 && !partnerAccepted) {
  const scoredPartners = scorePartners(remainingPartners);
  bestPartner = scoredPartners[0];

  try {
    const partnerResponse = await fetchWithTimeout(`http://localhost:3000/api/partner/demande/${bestPartner.id}`, 2000);
    console.log("Réponse du partenaire sélectionné :", partnerResponse);

    const notid = uuidv4(); 
    const message = `Partenaire ${bestPartner.name} (${bestPartner.id}) a ${partnerResponse.status === "accept" ? "accepté" : "refusé"} la demande`;

    await Notification.create(null, partnerResponse.status, message, notid);

    if (partnerResponse.status === "accept") {
      partnerAccepted = true;
      break;
    } else {
      console.log(`❌ Partenaire ${bestPartner.id} a refusé. On essaie un autre...`);
      remainingPartners = remainingPartners.filter(p => p.id !== bestPartner.id);
    }

  } catch (err) {
    console.log(`⏱️ Timeout ou erreur pour le partenaire ${bestPartner.id}. On essaie un autre...`);
    remainingPartners = remainingPartners.filter(p => p.id !== bestPartner.id);
  }
}


if (!partnerAccepted) {
  return res.status(400).json({ message: "Aucun partenaire n'a accepté la demande." });
}

// ✅ Étape 5 : Création finale
const requestId = uuidv4();
const deliveryRequest = await DeliveryRequest.create(
  requestId,
  bestPartner.id,
  bestPartner.name,
  orderId,
  clientAddress,
  totalWeight,
  clientCity,
  clientCountry,
  nomVendeur,
  contactVendeur,
  vendeurAddress,
  productId,
  productName,
  productCategory,
  unitPrice,
  productDescription
);


// 🎯 Enregistrement de la notification liée à la création
const creationMessage = `Demande de livraison créée avec succès pour le partenaire ${bestPartner.name}`;
await Notification.create(requestId, "en_cours", creationMessage, bestPartner.id);


return res.status(201).json({
  message: "Demande de livraison créée avec succès.",
  partner: bestPartner,
  deliveryRequestId: requestId
});




    } catch (error) {
      console.error('Erreur lors de la création de la demande de livraison:', error);
      return res.status(500).json({ message: 'Erreur serveur lors de la création de la demande.' });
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












/*
const bodyPaps = {
  type: typeTache?.toUpperCase(), // "PICKUP"
  datePickup: date,
  timePickup: heure,
  vehicleType: typeVehicule?.toUpperCase(), // "SCOOTER"
  address: "Dakar-Plateau, Dakar, Sénégal",
  receiver: {
    firstname: nom,
    lastname: prenom,
    phoneNumber: client.client_contact,
    email: client.client_email || "exemple@domain.com",
    entreprise: entreprise || "Client entreprise",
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
    description: description || product.product_name,
    additionalInfo: infoSupple || "N/A",
    Reference: referenceColis || `CMD-${orderId}-${product.product_id}`,
    price: Number(product.product_price),  // assure que c’est un nombre
    amountCollect: Number(product.product_price) * product.quantity,
    isFromAPI: true
  }))
};

*/
