import DeliveryPartner from "../models/partner/DeliveryPartnerModel.js";
import ApplicationPartner from "../models/partner/ApplicationPartnerModel.js";
import ManualPartner from "../models/partner/ManualPartnerModel.js";
import PartnerFreelancer from "../models/partner/PartnerFreelancerModel.js";
import axios from "axios";
import FormData from "form-data";
import TypeVehicule from "../models/partner/TypeVehicule.js";
import DeliveryPartnerVehicule from "../models/partner/DeliveryPartnerVehicule.js";
import db from "../db/db.js";
import User from "../models/users/userModel.js";
import DeliveryPartnerZone from "../models/partner/DeliveryPartnerZone.js";
import DeliveryRate from "../models/deliveryRateModel.js";

const imgbbAPIKey = "371ffd79ffd8cbe53799be1df6fc59f4";
const apiKey = "pk.b311246e1b64f7de2cbb676db83e09ad";

import { v4 as uuidv4 } from "uuid";
import Delivery from "../models/users/deliveryModel.js";

// utils/phoneValidator.js
const validatePhoneNumber = (number, country) => {
  // Nettoyer le numéro (supprimer espaces et tirets)
  const clean = number.replace(/\s+/g, "").replace(/-/g, "");

  // Regex par pays (Afrique de l’Ouest)
  const patterns = {
    "Mali": /^(\+223|223)?[0-9]{8}$/,              // Mali : 8 chiffres
    "Senegal": /^(\+221|221)?[0-9]{9}$/,          // Sénégal : 9 chiffres
    "Côte d'Ivoire": /^(\+225|225)?[0-9]{8}$/,     // Côte d'Ivoire : 8 chiffres
    "Burkina Faso": /^(\+226|226)?[0-9]{8}$/,      // Burkina Faso : 8 chiffres
    "Niger": /^(\+227|227)?[0-9]{8}$/,             // Niger : 8 chiffres
    "Guinée": /^(\+224|224)?[0-9]{9}$/,            // Guinée : 9 chiffres
    "Togo": /^(\+228|228)?[0-9]{8}$/,              // Togo : 8 chiffres
    "Bénin": /^(\+229|229)?[0-9]{8}$/,             // Bénin : 8 chiffres
    "Ghana": /^(\+233|233)?[0-9]{9}$/,             // Ghana : 9 chiffres
    "Nigeria": /^(\+234|234)?[0-9]{10}$/,          // Nigeria : 10 chiffres
    "Sierra Leone": /^(\+232|232)?[0-9]{8}$/,      // Sierra Leone : 8 chiffres
    "Liberia": /^(\+231|231)?[0-9]{8}$/,           // Liberia : 8 chiffres
    "Gambie": /^(\+220|220)?[0-9]{7}$/             // Gambie : 7 chiffres
  };

  const pattern = patterns[country];
  if (!pattern) {
    return { valid: false, error: `Pays non supporté (${country})` };
  }

  return pattern.test(clean)
    ? { valid: true }
    : { valid: false, error: `Numéro invalide pour ${country}` };
};

 const validateLocation = async (country, city, address) => {
  try {
    // 1️⃣ Extraction du quartier
    const addressParts = address.split(",").map(s => s.trim());
    let quartier = addressParts.find(
      part => part.toLowerCase() !== city.toLowerCase() && part.toLowerCase() !== country.toLowerCase()
    );

    if (!quartier) {
      return {
        success: false,
        code: "INVALID_ADDRESS",
        error: "L'adresse doit contenir un quartier en plus de la ville et du pays"
      };
    }

    // 2️⃣ Vérifier la ville dans le pays
    const cityRes = await axios.get("https://us1.locationiq.com/v1/search", {
      params: {
        key: apiKey,
        q: `${city}, ${country}`,
        format: "json",
        limit: 1
      }
    });

    if (!cityRes.data || cityRes.data.length === 0) {
      return { success: false, code: "CITY_NOT_FOUND", error: `La ville '${city}' n'existe pas dans le pays '${country}'` };
    }

    const cityData = cityRes.data[0];
   
    console.log("Données ville:", cityData)
    // Découpe par virgule
const parts = cityData.display_name.split(',');
const cityCountry = parts[parts.length - 1].trim() || "";
    if (cityCountry.toLowerCase() !== country.toLowerCase() || parts.length == 1) {
     
      return {
        success: false,
        code: "CITY_COUNTRY_MISMATCH",
        error: `La ville '${city}' n'appartient pas au pays '${country}' (trouvé: ${cityCountry})`
      };
    }


     
    // 3️⃣ Vérifier le quartier dans la ville
   // 3️⃣ Vérifier le quartier dans la ville
try {
  const quartierRes = await axios.get("https://us1.locationiq.com/v1/search", {
    params: {
      key: apiKey,
      q: `${quartier}, ${city}, ${country}`,
      format: "json",
      limit: 1
    }
  });

  if (!quartierRes.data || quartierRes.data.length === 0) {
    return {
      success: false,
      code: "NEIGHBORHOOD_NOT_FOUND",
      error: `Le quartier '${quartier}' n'existe pas dans '${city}, ${country}'`
    };
  }

  // ... ton code normalisation continue ici




    if (!quartierRes.data || quartierRes.data.length === 0) {
      
      return {
        success: false,
        code: "NEIGHBORHOOD_NOT_FOUND",
        error: `Le quartier '${quartier}' n'existe pas dans '${city}, ${country}'`
      };
    }

    const quartierData = quartierRes.data[0];

    const quartierCity = quartierData.address?.city || quartierData.address?.town || quartierData.address?.village || "";
 const part = quartierData.display_name.split(',');

  const quartierCountry  = part[part.length - 1].trim() || "";
    if (quartierCountry.toLowerCase() !== country.toLowerCase()) {
      return {
        success: false,
        code: "NEIGHBORHOOD_COUNTRY_MISMATCH",
        error: `Le quartier '${quartier}' n'appartient pas au pays '${country}' (trouvé: ${quartierCountry})`
      };
    }

    if (quartierCity && quartierCity.toLowerCase() !== city.toLowerCase()) {
      return {
        success: false,
        code: "NEIGHBORHOOD_CITY_MISMATCH",
        error: `Le quartier '${quartier}' n'appartient pas à la ville '${city}' (trouvé: ${quartierCity})`
      };
    }

    // 4️⃣ Normaliser l'adresse
    const normalizedAddress = `${quartier}, ${city}, ${country}`;

    return { success: true, normalizedAddress };
} catch (err) {
  if (err.response) {
    // L’API a répondu avec un code HTTP d’erreur
    return {
      success: false,
      code: `LOCATION_API_${err.response.status}`, // ex: LOCATION_API_404
      error: `Adresse invalide (code ${err.response.status})`
    };
  }  else {
    // Erreur interne (par ex. axios mal configuré)
    return {
      success: false,
      code: "LOCATION_API_ERROR",
      error: "Erreur de connexion reessayer"
    };
  }
}
  } catch (err) {
    console.error("Erreur validateLocation:", err.message);
    return {
      success: false,
      code: "LOCATION_API_ERROR",
      error: err.message
    };
  }
};

const cache = {}; // 🧩 Cache local simple en mémoire

// Petite fonction d’attente entre deux requêtes
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 🔍 Fonction utilitaire : fait une requête avec cache et gestion 429
const searchLocation = async (query) => {
  if (cache[query]) return cache[query]; // ✅ Retourne depuis le cache

  try {
    const res = await axios.get("https://us1.locationiq.com/v1/search", {
      params: { key: apiKey, q: query, format: "json", limit: 1 },
    });

    if (res.data && res.data.length > 0) {
      cache[query] = res.data; // 🔒 Sauvegarde en cache
      return res.data;
    }

    return null;
  } catch (err) {
    if (err.response?.status === 429) {
      console.warn("⚠️ Trop de requêtes (429). Attente avant nouvel essai...");
      await wait(1500); // 🕒 pause 1,5s avant de réessayer
      return await searchLocation(query); // 🔁 réessai automatique
    }
    throw err; // autre erreur → on laisse remonter
  }
};

// 🧭 Fonction principale
export const validateLocationZone = async (country, city, zone) => {
  try {
    // 🟢 Si la zone = la ville
    if (zone.trim().toLowerCase() === city.trim().toLowerCase()) {
      const cityRes = await searchLocation(`${city}, ${country}`);
      if (!cityRes)
        return { success: false, code: "CITY_NOT_FOUND", error: `La ville '${city}' n'existe pas dans '${country}'.` };

      const cityData = cityRes[0];
      const parts = cityData.display_name.split(",").map((p) => p.trim());
      const normalizedCity = parts[0];
      const normalizedCountry = parts[parts.length - 1];

      return {
        success: true,
        normalized: {
          country: normalizedCountry,
          city: normalizedCity,
          zone: normalizedCity,
        },
      };
    }

    // 🟠 Vérification du pays
    const countryRes = await searchLocation(country);
    if (!countryRes)
      return { success: false, code: "COUNTRY_NOT_FOUND", error: `Le pays '${country}' est introuvable.` };

    await wait(300); // petite pause

    // 🟡 Vérification de la ville
    const cityRes = await searchLocation(`${city}, ${country}`);
    if (!cityRes)
      return { success: false, code: "CITY_NOT_FOUND", error: `La ville '${city}' n'existe pas dans '${country}'.` };

    const cityData = cityRes[0];
    const cityParts = cityData.display_name.split(",").map((p) => p.trim());
    const normalizedCity = cityParts[0];
    const normalizedCountry = cityParts[cityParts.length - 1];

    if (normalizedCountry.toLowerCase() !== country.toLowerCase()) {
      return {
        success: false,
        code: "CITY_COUNTRY_MISMATCH",
        error: `La ville '${normalizedCity}' n'appartient pas au pays '${country}' (trouvé : ${normalizedCountry}).`,
      };
    }

    await wait(300);

    // 🔵 Vérification de la zone
    const zoneRes = await searchLocation(`${zone}, ${normalizedCity}, ${country}`);
    if (!zoneRes)
      return {
        success: false,
        code: "ZONE_NOT_FOUND",
        error: `La zone '${zone}' est introuvable dans '${normalizedCity}, ${country}'.`,
      };

    const zoneData = zoneRes[0];
    const parts = zoneData.display_name.split(",").map((p) => p.trim());
    const normalizedZone = parts[0];
    const zoneCity = parts.length > 2 ? parts[parts.length - 2] : normalizedCity;
    const zoneCountry = parts[parts.length - 1];

    // 🧩 Vérifications de cohérence
    if (zoneCountry.toLowerCase() !== country.toLowerCase()) {
      return {
        success: false,
        code: "ZONE_COUNTRY_MISMATCH",
        error: `La zone '${normalizedZone}' n'appartient pas au pays '${country}' (trouvé : ${zoneCountry}).`,
      };
    }

    const matchCity =
      zoneData.display_name.toLowerCase().includes(normalizedCity.toLowerCase()) ||
      normalizedCity.toLowerCase().includes(normalizedZone.toLowerCase());

    if (!matchCity) {
      return {
        success: false,
        code: "ZONE_CITY_MISMATCH",
        error: `La zone '${normalizedZone}' ne semble pas être dans la région ou ville '${normalizedCity}'.`,
      };
    }

    // ✅ Normalisation finale
    const normalized = {
      country: zoneCountry,
      city: zoneCity || normalizedCity,
      zone: normalizedZone,
    };

    return { success: true, normalized };
  } catch (err) {
    console.error("❌ Erreur validateLocationZone:", err.message);
    return {
      success: false,
      code: err.response?.status === 429 ? "RATE_LIMIT" : "LOCATION_API_ERROR",
      error:
        err.response?.status === 429
          ? "⚠️ Trop de requêtes envoyées. Réessayez dans quelques secondes."
          : err.message || "Erreur de vérification d'adresse.",
    };
  }
};




const PartnerController = {
  // 🔹 Créer un partenaire + son enfant
  // 🔹 Créer un partenaire + son enfant
 create: async (req, res) => {
    const data = req.body;
    const cniFile = req.file;

    console.log("Données reçues:", data, req.file);

    if (!data.nom_partner || !data.type_partner) {
      return res.status(400).json({ message: "⚠️ nom_partner et type_partner sont requis" });
    }

    data.success_rate = 0.3;
    data.deadline = 0.3;
    data.niveau_fiabilite=0.5
    let partner = null;
    let child = null;

    try {
      // 🔹 Création du partner principal
      partner = await new Promise((resolve, reject) => {
        DeliveryPartner.create(data, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });

      // 🔹 Création de l’enfant selon le type
      if (partner.type_partner === "application") {
        child = await new Promise((resolve, reject) => {
          ApplicationPartner.create({ ...data, id_partner: partner.id_partner }, (err, result) => {
            if (err) return reject(err);
            resolve(result);
          });
        });
      } 
else if (partner.type_partner === "manual") {
  child = await new Promise((resolve, reject) => {
    const createManualPartner = () => {
      ManualPartner.create({ ...data, id_partner: partner.id_partner }, (err, result) => {
        if (err) return reject(err);

        // ✅ Lien manager obligatoire
        ManualPartner.linkUserToManual(result.id_manual, data.user_id, (linkErr, linkResult) => {
          if (linkErr) return reject(linkErr);
          resolve({ ...result, linkedUser: linkResult });
        });
      });
    };

    // 🔹 Vérifier si user_id est fourni
    if (!data.user_id) {
      return reject(new Error("⚠️ Un manager est obligatoire pour un partner manual"));
    }

    // 🔹 Vérifier si user_id existe et est bien un manager
    const sql = `SELECT id, role FROM users WHERE id = ? LIMIT 1`;
    db.query(sql, [data.user_id], (err, results) => {
      if (err) return reject(err);
      if (results.length === 0) {
        return reject(new Error("❌ L'utilisateur fourni n'existe pas"));
      }
      if (results[0].role !== "manager") {
        return reject(new Error("❌ L'utilisateur doit avoir le rôle 'manager'"));
      }
      // ✅ Ok, on peut créer le manual_partner
      createManualPartner();
    });
  });
}

 
      else if (partner.type_partner === "freelancer") {
        if (!cniFile) {
          throw new Error("⚠️ La CNI est obligatoire pour un freelancer");
        }

        let cniUrl = null;
        try {
          const fdCni = new FormData();
          fdCni.append("image", cniFile.buffer.toString("base64"));
          const uploadCni = await axios.post(
            `https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`,
            fdCni,
            { headers: fdCni.getHeaders(), timeout: 30000 }
          );
          cniUrl = uploadCni.data.data.url;
        } catch (uploadErr) {
          throw new Error("❌ Échec de l'upload de la CNI");
        }

        child = await new Promise((resolve, reject) => {
          PartnerFreelancer.create(
            { ...data, id_partner: partner.id_partner, cni: cniUrl },
            (err, result) => {
              if (err) return reject(err);
              resolve(result);
            }
          );
        });
      }

      return res.status(201).json({
        message: "✅ Partenaire créé avec succès",
        partner,
        details: child
      });

    } catch (err) {
      console.error("Erreur création partenaire:", err.message);

      // 🔥 Si on a créé un partner mais que l’enfant a échoué → rollback
      if (partner?.id_partner) {
        try {
          await new Promise((resolve, reject) => {
            DeliveryPartner.delete(partner.id_partner, (err) => {
              if (err) return reject(err);
              resolve();
            });
          });
          console.warn(`⛔ Partner rollback effectué pour ${partner.id_partner}`);
        } catch (rollbackErr) {
          console.error("⚠️ Erreur rollback partner:", rollbackErr.message);
        }
      }

      return res.status(500).json({ message: err.message, error: err.message });
    }
  },
  // 🔹 Récupérer tous les partenaires
  getAll: async (req, res) => {
    try {
      const partners = await new Promise((resolve, reject) => {
        DeliveryPartner.getAll((err, results) => {
          if (err) return reject(err);
          resolve(results);
        });
      });

      res.json(partners);
    } catch (err) {
      console.error("Erreur getAll:", err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // 🔹 Récupérer un partenaire par ID
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const partner = await new Promise((resolve, reject) => {
        DeliveryPartner.getById(id, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });

      if (!partner) return res.status(404).json({ message: "Partenaire introuvable" });

      res.json(partner);
    } catch (err) {
      console.error("Erreur getById:", err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // 🔹 Mettre à jour un partenaire + enfant
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const data = req.body;

      await new Promise((resolve, reject) => {
        DeliveryPartner.update(id, data, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });

      // Mise à jour de l'enfant si fourni
      if (data.type_partner === "manual" && data.id_manual) {
        await new Promise((resolve, reject) => {
          ManualPartner.update(data.id_manual, data, (err) => {
            if (err) return reject(err);
            resolve();
          });
        });
      } else if (data.type_partner === "freelancer" && data.id_freelancer) {
        await new Promise((resolve, reject) => {
          PartnerFreelancer.update(data.id_freelancer, data, (err) => {
            if (err) return reject(err);
            resolve();
          });
        });
      }

      res.json({ message: "✅ Partenaire mis à jour avec succès" });

    } catch (err) {
      console.error("Erreur update:", err);
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // 🔹 Supprimer un partenaire + enfant
// 🔹 Supprimer un partenaire + enfant + relations véhicules
delete: async (req, res) => {
  try {
    const { id } = req.params;

    // Récupérer le partenaire
    const partner = await new Promise((resolve, reject) => {
      DeliveryPartner.getById(id, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

    if (!partner) return res.status(404).json({ message: "Partenaire introuvable" });

    // Supprimer l’enfant selon le type
    if (partner.type_partner === "application" && partner.details?.id_application) {
      await new Promise((resolve, reject) => {
        ApplicationPartner.delete(partner.details.id_application, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    } else if (partner.type_partner === "manual" && partner.details?.id_manual) {
      await new Promise((resolve, reject) => {
         if (partner.details.manager_id) {
     
          User.deleteById(partner.details.manager_id, (err) => {
            if (err) return reject(err);
            console.log(`🗑️ Utilisateur manager ${partner.details.manager_id} supprimé`);
            resolve();
          });
        }
      
        ManualPartner.delete(partner.details.id_manual, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    } else if (partner.type_partner === "freelancer" && partner.details?.id_freelancer) {
      await new Promise((resolve, reject) => {
        PartnerFreelancer.delete(partner.details.id_freelancer, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    // 🔹 Supprimer toutes les relations véhicules
    await new Promise((resolve, reject) => {
      const sql = "DELETE FROM delivery_partner_vehicule WHERE partner_id = ?";
      db.query(sql, [id], (err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    // 🔹 Supprimer le partenaire
    await new Promise((resolve, reject) => {
      DeliveryPartner.delete(id, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    res.json({ message: "🗑️ Partenaire et relations véhicules supprimés avec succès" });

  } catch (err) {
    console.error("Erreur delete:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
},




   // 🔹 Ajouter des véhicules à un partenaire
 // 🔹 Ajouter des véhicules à un partenaire

  addVehicules: async (req, res) => {
  try {
    const { id } = req.params; // id_partner
    const { vehiculeIds } = req.body; // tableau d'IDs véhicules

    if (!vehiculeIds || !Array.isArray(vehiculeIds) || vehiculeIds.length === 0) {
      return res.status(400).json({ message: "⚠️ vehiculeIds doit être un tableau non vide" });
    }

    // 🔹 Récupérer les véhicules déjà liés à ce partenaire
    const currentVehicules = await new Promise((resolve, reject) => {
      DeliveryPartnerVehicule.getByPartner(id, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });

    const currentIds = currentVehicules.map(v => v.IdVehicule);

    // 🔹 Filtrer uniquement ceux qui ne sont pas encore liés à CE partenaire
    const toAdd = vehiculeIds.filter(vId => !currentIds.includes(vId));

    if (toAdd.length === 0) {
      return res.json({
        message: "⚠️ Aucun véhicule ajouté (tous déjà liés à ce partenaire)",
      });
    }

    // 🔹 Appeler addVehicules du modèle Partenaire
    const result = await new Promise((resolve, reject) => {
      DeliveryPartner.addVehicules(id, toAdd, (err, out) => {
        if (err) return reject(err);
        resolve(out);
      });
    });

    res.json({
      message: "✅ Véhicules ajoutés avec succès",
      added: toAdd,
      result,
    });

  } catch (err) {
    console.error("Erreur addVehicules:", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
},


  // 🔹 Mettre à jour complètement les véhicules d’un partenaire
  updateVehicules: async (req, res) => {
    try {
      const { id } = req.params;
      const { vehiculeIds } = req.body;
       console.log("vehiculeIds reçus:", req.body);
      if (!vehiculeIds || !Array.isArray(vehiculeIds)) {
        return res.status(400).json({ message: "⚠️ vehiculeIds doit être un tableau" });
      }

      const result = await new Promise((resolve, reject) => {
        DeliveryPartner.updateVehicules(id, vehiculeIds, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });

      res.json({
        message: "✅ Véhicules mis à jour avec succès",
        ...result,
      });
    } catch (err) {
      console.error("Erreur updateVehicules:", err);
      res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
  },



// --- SUPPRIMER LA LIAISON ENTRE UN VÉHICULE ET UN PARTENAIRE ---
unlinkVehicule: async (req, res) => {
  try {
   const { partnerId, vehiculeId } = req.params; 

    if (!partnerId || !vehiculeId) {
      return res.status(400).json({ message: "⚠️ partnerId et vehiculeId sont requis" });
    }

    // Vérifier que la relation existe avant de tenter la suppression
    const currentVehicules = await new Promise((resolve, reject) => {
      DeliveryPartnerVehicule.getByPartner(partnerId, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });

    const exists = currentVehicules.some(v => v.IdVehicule === vehiculeId);
    if (!exists) {
      return res.status(404).json({ message: "⚠️ Ce véhicule n'est pas lié à ce partenaire" });
    }

    await new Promise((resolve, reject) => {
      DeliveryPartnerVehicule.remove(partnerId, vehiculeId, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    res.json({ message: "🗑️ Liaison véhicule/partenaire supprimée avec succès" });

  } catch (err) {
    console.error("Erreur unlinkVehicule:", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
},





  // ...

  // 🔹 Lier un partner à une zone
  addZone: async (req, res) => {
    try {
      const { id } = req.params; // id partner
      const { zone_id } = req.body;

      if (!zone_id) {
        return res.status(400).json({ message: "⚠️ zone_id est requis" });
      }

      const relation = await new Promise((resolve, reject) => {
        DeliveryPartnerZone.add(id, zone_id, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });

      res.status(201).json({ message: "✅ Zone liée au partenaire", relation });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  // 🔹 Supprimer un lien partner-zone
  removeZone: async (req, res) => {
    try {
      const { id } = req.params; // id partner
      const { zone_id } = req.body;

      if (!zone_id) {
        return res.status(400).json({ message: "⚠️ zone_id est requis" });
      }

      await new Promise((resolve, reject) => {
        DeliveryPartnerZone.remove(id, zone_id, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });

      res.json({ message: "🗑️ Zone retirée du partenaire" });
    } catch (err) {
      res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
  } ,
createRate: async (req, res) => {
  try {
    const data = req.body;
    let {
      partner_id,
      zone_depart,
      zone_arrive,
      country_depart,
      city_depart,
      country_arrive,
      city_arrive,
      minPoids,
      maxPoids,
      minVolume,
      maxVolume,
      min_valeur,
      max_valeur,
      tarif,
      delai_Estime,
      devise,
    } = data;

    console.log("📦 Données création tarif:", data);

    // 1️⃣ Champs obligatoires (sauf min_valeur / max_valeur)
    if (
      !partner_id ||
      !zone_depart ||
      !zone_arrive ||
      !country_depart ||
      !city_depart ||
      !country_arrive ||
      !city_arrive ||
      !minPoids ||
      !maxPoids ||
      !minVolume ||
      !maxVolume ||
      !tarif ||
      !delai_Estime ||
      !devise
    ) {
      return res.status(400).json({
        message: "⚠️ Tous les champs sont obligatoires sauf min_valeur et max_valeur.",
      });
    }

    // 2️⃣ Parsing / normalisation numériques
    const poidsMin = parseFloat(String(minPoids).replace(',', '.'));
    const poidsMax = parseFloat(String(maxPoids).replace(',', '.'));
    const volumeMin = parseFloat(String(minVolume).replace(',', '.'));
    const volumeMax = parseFloat(String(maxVolume).replace(',', '.'));

    if ([poidsMin, poidsMax, volumeMin, volumeMax].some(Number.isNaN)) {
      return res.status(400).json({ message: "❌ Valeurs numériques invalides pour poids/volume." });
    }

    // valeurs par défaut pour min_valeur / max_valeur
    if (!min_valeur || min_valeur === "" || isNaN(parseFloat(min_valeur))) {
      min_valeur = 5000;
    }
    if (!max_valeur || max_valeur === "" || isNaN(parseFloat(max_valeur))) {
      max_valeur = 50000000;
    }

    const valMin = parseFloat(String(min_valeur).replace(',', '.'));
    const valMax = parseFloat(String(max_valeur).replace(',', '.'));
    if (isNaN(valMin) || isNaN(valMax) || valMax <= valMin) {
      return res.status(400).json({ message: "⚠️ min_valeur/max_valeur invalides ou max <= min." });
    }

    // 3️⃣ Récupérer partner et vérifier type
    const partner = await new Promise((resolve, reject) => {
      DeliveryPartner.getById(partner_id, (err, result) => {
        if (err) return reject(err);
        // getById retourne l'objet partner (ou null)
        resolve(result || null);
      });
    });

    if (!partner) {
      return res.status(404).json({ message: "❌ Partenaire introuvable" });
    }

    if (partner.type_partner !== "freelancer" && partner.type_partner !== "manual") {
      return res.status(400).json({
        message: `❌ La tarification ne concerne pas le type de partenaire "${partner.type_partner}". Seuls 'freelancer' ou 'manual' sont autorisés.`,
      });
    }

    // 4️⃣ Normaliser les lieux via LocationIQ (important AVANT les doublons)
    const depCheck = await validateLocationZone(country_depart, city_depart, zone_depart);
    const arrCheck = await validateLocationZone(country_arrive, city_arrive, zone_arrive);

    if (!depCheck.success) {
      return res.status(400).json({ message: `❌ Lieu départ invalide : ${depCheck.error}` });
    }
    if (!arrCheck.success) {
      return res.status(400).json({ message: `❌ Lieu arrivée invalide : ${arrCheck.error}` });
    }

    const normCountryDep = String(depCheck.normalized.country).trim();
    const normCityDep = String(depCheck.normalized.city).trim();
    const normZoneDep = String(depCheck.normalized.zone).trim();

    const normCountryArr = String(arrCheck.normalized.country).trim();
    const normCityArr = String(arrCheck.normalized.city).trim();
    const normZoneArr = String(arrCheck.normalized.zone).trim();

    console.log("✅ Départ normalisé:", depCheck.normalized);
    console.log("✅ Arrivée normalisé:", arrCheck.normalized);

    // 5️⃣ Récupérer zones du partner et vérifier qu'elles contiennent ces pays/villes
    const partnerZones = await new Promise((resolve, reject) => {
      DeliveryPartner.getZones(partner_id, (err, zones) => {
        if (err) return reject(err);
        resolve(zones || []);
      });
    });

    if (!partnerZones.length) {
      return res.status(404).json({ message: "❌ Aucune zone enregistrée pour ce partenaire" });
    }

    const zoneDepartOk = partnerZones.find(
      (z) =>
        String(z.country).trim().toLowerCase() === normCountryDep.toLowerCase() &&
        String(z.city).trim().toLowerCase() === normCityDep.toLowerCase()
    );

    const zoneArriveOk = partnerZones.find(
      (z) =>
        String(z.country).trim().toLowerCase() === normCountryArr.toLowerCase() &&
        String(z.city).trim().toLowerCase() === normCityArr.toLowerCase()
    );

    if (!zoneDepartOk || !zoneArriveOk) {
      return res.status(400).json({
        message: "❌ Les zones de départ ou d’arrivée ne correspondent pas à celles enregistrées pour ce partenaire.",
      });
    }

    // 6️⃣ Vérifier doublon STRICT (mêmes partner, zones, poids, volume)
    // → on compare arrondis à 3 décimales pour éviter souci float stockage
    const existingRates = await new Promise((resolve, reject) => {
      const sql = `
        SELECT *
        FROM delivery_rates
        WHERE partner_id = ?
          AND country_depart = ?
          AND city_depart = ?
          AND country_arrive = ?
          AND city_arrive = ?
          AND zone_depart = ?
          AND zone_arrivee = ?
          AND ROUND(min_poids,3) = ROUND(?,3)
          AND ROUND(max_poids,3) = ROUND(?,3)
          AND ROUND(min_volume,3) = ROUND(?,3)
          AND ROUND(max_volume,3) = ROUND(?,3)
      `;
      db.query(
        sql,
        [
          partner_id,
          normCountryDep,
          normCityDep,
          normCountryArr,
          normCityArr,
          normZoneDep,
          normZoneArr,
          poidsMin,
          poidsMax,
          volumeMin,
          volumeMax,
        ],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });

    console.log("Tarifs existants similaires trouvés:", existingRates);

    // 7️⃣ Si on a des tarifs "identiques" sur zones/poids/volume on vérifie plage valeurs (chevauchement)
    if (existingRates.length > 0) {
      const newMinVal = valMin;
      const newMaxVal = valMax;

      const chevauchement = existingRates.find((r) => {
        const existMinVal = r.min_valeur !== null ? parseFloat(r.min_valeur) : 0;
        const existMaxVal = r.max_valeur !== null ? parseFloat(r.max_valeur) : 0;

        // overlap si new range intersecte / englobe / est incluse
        const overlap =
          (newMinVal >= existMinVal && newMinVal <= existMaxVal) ||
          (newMaxVal >= existMinVal && newMaxVal <= existMaxVal) ||
          (newMinVal <= existMinVal && newMaxVal >= existMaxVal);

        return overlap;
      });

      if (chevauchement) {
        return res.status(400).json({
          message:
            "⚠️ Ce partenaire a déjà un tarif pour cette combinaison (zones/poids/volume) et une plage de valeurs chevauchante.",
          existingRate: chevauchement,
        });
      }

      console.log("✅ Aucun chevauchement de plage de valeurs détecté, création autorisée.");
    }

    // 8️⃣ Vérifier compatibilité stricte véhicule (doit correspondre exactement à un type véh du partner)
    const vehicules = await new Promise((resolve, reject) => {
      DeliveryPartner.getVehicules(partner_id, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });

    if (!vehicules.length) {
      return res.status(400).json({ message: "❌ Ce partenaire n’a aucun véhicule enregistré." });
    }

    console.log("vehicules du partenaire:", vehicules);
    console.log("✅ Vérification compatibilité stricte véhicule...");

    const vehiculeCompatible = vehicules.find((v) => {
      const vMinCap = parseFloat(v.min_capacity);
      const vMaxCap = parseFloat(v.capacity);
      const vMinVol = parseFloat(v.min_volume);
      const vMaxVol = parseFloat(v.max_volume);

      const poidsOk = poidsMin === vMinCap && poidsMax === vMaxCap;
      const volumeOk = volumeMin === vMinVol && volumeMax === vMaxVol;

      console.log(`🔹 Test véhicule: ${v.NomVehicule}`, { vMinCap, vMaxCap, vMinVol, vMaxVol, poidsOk, volumeOk });
      return poidsOk && volumeOk;
    });

    if (!vehiculeCompatible) {
      return res.status(400).json({
        message: "❌ Aucun véhicule du partenaire ne correspond exactement à cette plage de poids et de volume.",
      });
    }

    // 9️⃣ Création du tarif avec valeurs normalisées
    const newRate = await DeliveryRate.create({
      partner_id,
      zone_depart: normZoneDep,
      zone_arrivee: normZoneArr,
      country_depart: normCountryDep,
      city_depart: normCityDep,
      country_arrive: normCountryArr,
      city_arrive: normCityArr,
      min_poids: poidsMin,
      max_poids: poidsMax,
      min_volume: volumeMin,
      max_volume: volumeMax,
      min_valeur: valMin,
      max_valeur: valMax,
      tarif: parseFloat(String(tarif).replace(',', '.')),
      delai_estime: parseFloat(String(delai_Estime).replace(',', '.')),
      devise,
    });

    return res.status(201).json({
      message: "✅ Tarif créé avec succès",
      rate: newRate,
    });
  } catch (err) {
    console.error("🔥 Erreur création tarif:", err);
    return res.status(500).json({ message: "Erreur interne du serveur", error: err.message });
  }
},



  // 🟦 Lister les tarifs d’un partenaire
  listRates: (req, res) => {
    const { partnerId } = req.params;
    if (!partnerId)
      return res.status(400).json({ message: "partnerId requis" });

    DeliveryRate.getByPartner(partnerId, (err, rates) => {
      if (err)
        return res.status(500).json({ message: "Erreur serveur", error: err.message });
      return res.status(200).json(rates);
    });
  },

  // 🟨 Modifier un tarif
 // Assure-toi d'avoir en haut du fichier :
// import db from "../db/db.js";
// import DeliveryPartner from "../models/DeliveryPartner.js";
// import DeliveryRate from "../models/DeliveryRate.js";
// import validateLocationZone from "../utils/validateLocationZone.js"; // selon ton emplacement

updateRate: async (req, res) => {
  try {
    const id = req.params.id || req.params.id_tarif;
    if (!id) return res.status(400).json({ message: "id du tarif requis en paramètre" });

    // 0️⃣ récupérer l'enregistrement existant
    const existing = await new Promise((resolve, reject) => {
      db.query("SELECT * FROM delivery_rates WHERE id_tarif = ?", [id], (err, rows) => {
        if (err) return reject(err);
        resolve(rows && rows.length ? rows[0] : null);
      });
    });

    if (!existing) return res.status(404).json({ message: "❌ Tarif introuvable" });

    // 1️⃣ récupérer les valeurs (fallback sur l'existant si non fournies)
    const body = req.body || {};
    const partner_id = body.partner_id ?? existing.partner_id;
    const zone_depart_in = body.zone_depart ?? existing.zone_depart;
    const zone_arrive_in = body.zone_arrive ?? body.zone_arrivee ?? existing.zone_arrivee;
    const country_depart_in = body.country_depart ?? existing.country_depart;
    const city_depart_in = body.city_depart ?? existing.city_depart;
    const country_arrive_in = body.country_arrive ?? existing.country_arrive;
    const city_arrive_in = body.city_arrive ?? existing.city_arrive;

    // poids / volume acceptent min_poids / minPoids style
    const minPoidsRaw = body.min_poids ?? body.minPoids ?? existing.min_poids;
    const maxPoidsRaw = body.max_poids ?? body.maxPoids ?? existing.max_poids;
    const minVolumeRaw = body.min_volume ?? body.minVolume ?? existing.min_volume;
    const maxVolumeRaw = body.max_volume ?? body.maxVolume ?? existing.max_volume;

    // min/max valeur optionnels
    let min_valeur_raw = body.min_valeur ?? body.minValeur ?? existing.min_valeur;
    let max_valeur_raw = body.max_valeur ?? body.maxValeur ?? existing.max_valeur;

    const tarifRaw = body.tarif ?? existing.tarif;
    const delaiRaw = body.delai_estime ?? body.delaiEstime ?? existing.delai_estime;
    const devise = body.devise ?? existing.devise ?? "XAF";

    // 2️⃣ Vérif champs obligatoires (tous sauf min_valeur/max_valeur)
    if (
      !partner_id ||
      !zone_depart_in ||
      !zone_arrive_in ||
      !country_depart_in ||
      !city_depart_in ||
      !country_arrive_in ||
      !city_arrive_in ||
      (minPoidsRaw === undefined || minPoidsRaw === null || minPoidsRaw === "") ||
      (maxPoidsRaw === undefined || maxPoidsRaw === null || maxPoidsRaw === "") ||
      (minVolumeRaw === undefined || minVolumeRaw === null || minVolumeRaw === "") ||
      (maxVolumeRaw === undefined || maxVolumeRaw === null || maxVolumeRaw === "") ||
      (tarifRaw === undefined || tarifRaw === null || tarifRaw === "") ||
      (delaiRaw === undefined || delaiRaw === null || delaiRaw === "")
    ) {
      return res.status(400).json({
        message: "⚠️ Tous les champs sont obligatoires sauf min_valeur et max_valeur.",
      });
    }

    // 3️⃣ Normalisation numériques
    const poidsMin = parseFloat(String(minPoidsRaw).replace(",", "."));
    const poidsMax = parseFloat(String(maxPoidsRaw).replace(",", "."));
    const volumeMin = parseFloat(String(minVolumeRaw).replace(",", "."));
    const volumeMax = parseFloat(String(maxVolumeRaw).replace(",", "."));

    if ([poidsMin, poidsMax, volumeMin, volumeMax].some(Number.isNaN)) {
      return res.status(400).json({ message: "❌ Valeurs numériques invalides pour poids/volume." });
    }

    // min_valeur / max_valeur par défaut si vides
    if (!min_valeur_raw || min_valeur_raw === "" || isNaN(parseFloat(min_valeur_raw))) {
      min_valeur_raw = 5000;
    }
    if (!max_valeur_raw || max_valeur_raw === "" || isNaN(parseFloat(max_valeur_raw))) {
      max_valeur_raw = 50000000;
    }
    const valMin = parseFloat(String(min_valeur_raw).replace(",", "."));
    const valMax = parseFloat(String(max_valeur_raw).replace(",", "."));
    if (Number.isNaN(valMin) || Number.isNaN(valMax) || valMax <= valMin) {
      return res.status(400).json({ message: "⚠️ min_valeur/max_valeur invalides ou max <= min." });
    }

    // 4️⃣ Vérifier l'existence et le type du partner (autorisé : freelancer/manual)
    const partner = await new Promise((resolve, reject) => {
      DeliveryPartner.getById(partner_id, (err, p) => {
        if (err) return reject(err);
        resolve(p || null);
      });
    });
    if (!partner) return res.status(404).json({ message: "❌ Partenaire introuvable" });
    if (partner.type_partner !== "freelancer" && partner.type_partner !== "manual") {
      return res.status(400).json({
        message: `❌ La tarification ne concerne pas le type de partenaire "${partner.type_partner}". Seuls 'freelancer' ou 'manual' sont autorisés.`,
      });
    }

    // 5️⃣ Normaliser les lieux via LocationIQ (important avant détection doublon)
    const depCheck = await validateLocationZone(country_depart_in, city_depart_in, zone_depart_in);
    const arrCheck = await validateLocationZone(country_arrive_in, city_arrive_in, zone_arrive_in);

    if (!depCheck.success) return res.status(400).json({ message: `❌ Lieu départ invalide : ${depCheck.error}` });
    if (!arrCheck.success) return res.status(400).json({ message: `❌ Lieu arrivée invalide : ${arrCheck.error}` });

    const normCountryDep = String(depCheck.normalized.country).trim();
    const normCityDep = String(depCheck.normalized.city).trim();
    const normZoneDep = String(depCheck.normalized.zone).trim();

    const normCountryArr = String(arrCheck.normalized.country).trim();
    const normCityArr = String(arrCheck.normalized.city).trim();
    const normZoneArr = String(arrCheck.normalized.zone).trim();

    // 6️⃣ Vérifier doublon STRICT (partner/zones/poids/volume) en excluant l'enregistrement courant
    const existingRates = await new Promise((resolve, reject) => {
      const sql = `
        SELECT *
        FROM delivery_rates
        WHERE partner_id = ?
          AND country_depart = ?
          AND city_depart = ?
          AND country_arrive = ?
          AND city_arrive = ?
          AND zone_depart = ?
          AND zone_arrivee = ?
          AND ROUND(min_poids,3) = ROUND(?,3)
          AND ROUND(max_poids,3) = ROUND(?,3)
          AND ROUND(min_volume,3) = ROUND(?,3)
          AND ROUND(max_volume,3) = ROUND(?,3)
          AND id_tarif != ?
      `;
      db.query(
        sql,
        [
          partner_id,
          normCountryDep,
          normCityDep,
          normCountryArr,
          normCityArr,
          normZoneDep,
          normZoneArr,
          poidsMin,
          poidsMax,
          volumeMin,
          volumeMax,
          id,
        ],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });

    // si on a des tarifs "identiques" sur zones/poids/volume : vérifier inclusion de la plage valeur
    if (existingRates.length > 0) {
      const newMinVal = valMin;
      const newMaxVal = valMax;

      // on bloque si la nouvelle plage est entièrement INCLUSE dans une plage existante
      const included = existingRates.find((r) => {
        const existMinVal = r.min_valeur !== null ? parseFloat(r.min_valeur) : 0;
        const existMaxVal = r.max_valeur !== null ? parseFloat(r.max_valeur) : 0;
        return newMinVal >= existMinVal && newMaxVal <= existMaxVal;
      });

      if (included) {
        return res.status(400).json({
          message:
            "⚠️ Ce partenaire a déjà un tarif pour cette combinaison (zones/poids/volume) et la plage de valeurs demandée est déjà incluse dans un tarif existant.",
          existingRate: included,
        });
      }
      // sinon on autorise (plage de valeur distincte / pas incluse)
    }

    // 7️⃣ Vérifier que les zones appartiennent bien au partner (depuis partnerZones)
    const partnerZones = await new Promise((resolve, reject) => {
      DeliveryPartner.getZones(partner_id, (err, zones) => {
        if (err) return reject(err);
        resolve(zones || []);
      });
    });
    if (!partnerZones.length) return res.status(404).json({ message: "❌ Aucune zone enregistrée pour ce partenaire" });

    const zoneDepartOk = partnerZones.find(
      (z) => String(z.country).trim().toLowerCase() === normCountryDep.toLowerCase()
        && String(z.city).trim().toLowerCase() === normCityDep.toLowerCase()
    );
    const zoneArriveOk = partnerZones.find(
      (z) => String(z.country).trim().toLowerCase() === normCountryArr.toLowerCase()
        && String(z.city).trim().toLowerCase() === normCityArr.toLowerCase()
    );
    if (!zoneDepartOk || !zoneArriveOk) {
      return res.status(400).json({
        message: "❌ Les zones de départ ou d’arrivée ne correspondent pas à celles enregistrées pour ce partenaire.",
      });
    }

    // 8️⃣ Vérifier compatibilité stricte véhicule (exact match d'une plage vehicule)
    const vehicules = await new Promise((resolve, reject) => {
      DeliveryPartner.getVehicules(partner_id, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });

    if (!vehicules.length) return res.status(400).json({ message: "❌ Ce partenaire n’a aucun véhicule enregistré." });

    const vehiculeCompatible = vehicules.find((v) => {
      const vMinCap = parseFloat(v.min_capacity);
      const vMaxCap = parseFloat(v.capacity);
      const vMinVol = parseFloat(v.min_volume);
      const vMaxVol = parseFloat(v.max_volume);
      return poidsMin === vMinCap && poidsMax === vMaxCap && volumeMin === vMinVol && volumeMax === vMaxVol;
    });

    if (!vehiculeCompatible) {
      return res.status(400).json({
        message: "❌ Aucun véhicule du partenaire ne correspond exactement à cette plage de poids et de volume.",
      });
    }

    // 9️⃣ Préparer l'objet d'update (champs DB)
    const updateData = {
      partner_id,
      zone_depart: normZoneDep,
      zone_arrivee: normZoneArr,
      country_depart: normCountryDep,
      city_depart: normCityDep,
      country_arrive: normCountryArr,
      city_arrive: normCityArr,
      min_poids: poidsMin,
      max_poids: poidsMax,
      min_volume: volumeMin,
      max_volume: volumeMax,
      min_valeur: valMin,
      max_valeur: valMax,
      tarif: parseFloat(String(tarifRaw).replace(",", ".")),
      delai_estime: parseFloat(String(delaiRaw).replace(",", ".")),
      devise,
    };

    // 10️⃣ Exécuter update via ton model
    await DeliveryRate.update(id, updateData);

    // récupérer la ligne mise à jour pour renvoyer
    const updated = await new Promise((resolve, reject) => {
      db.query("SELECT * FROM delivery_rates WHERE id_tarif = ?", [id], (err, rows) => {
        if (err) return reject(err);
        resolve(rows && rows.length ? rows[0] : null);
      });
    });

    return res.status(200).json({ message: "✅ Tarif mis à jour avec succès", rate: updated });
  } catch (err) {
    console.error("🔥 Erreur update tarif:", err);
    return res.status(500).json({ message: "Erreur interne du serveur", error: err.message });
  }
},

  // 🟥 Supprimer un tarif
  deleteRate: (req, res) => {
    const { id } = req.params;
    DeliveryRate.delete(id, (err, result) => {
      if (err)
        return res.status(500).json({ message: err.message });
      return res.status(200).json({ message: "✅ Tarif supprimé" });
    });
  },

// ✅ Récupérer un tarif par ID
getRateById: async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "❌ ID tarif requis" });

    const rate = await DeliveryRate.getById(id);
    if (!rate) return res.status(404).json({ message: "❌ Tarif introuvable" });

    return res.status(200).json(rate);
  } catch (err) {
    console.error("Erreur getRateById:", err);
    return res.status(500).json({ message: "Erreur interne serveur", error: err.message });
  }
},


};




export const addDeliveries = async (req, res) => {
  let userId = null;

  try {
    const partnerId = req.params.id; // partenaire manual
    const {
      name,
      firstname,
      email,
      number,
      address,
      country,
      city,
      password,
      caution,
      nomVehicule
    } = req.body;
console.log("ici ")
    const profileFile = req.files?.profile?.[0];
    const cniFile = req.files?.cni?.[0];

    // 1️⃣ Vérif champs obligatoires
    if (!name || !firstname || !email || !number || !address || !country || !city || !password) {
      return res.status(400).json({
        success: false,
        code: "MISSING_FIELDS",
        error: "Champs obligatoires manquants",
      });
    }
    if (!profileFile) {
      return res.status(400).json({
        success: false,
        code: "MISSING_PROFILE",
        error: "La photo de profil est obligatoire",
      });
    }
    if (!cniFile) {
      return res.status(400).json({
        success: false,
        code: "MISSING_CNI",
        error: "La CNI est obligatoire",
      });
    }

    // 2️⃣ Vérification doublon user
    const existing = await new Promise((resolve, reject) => {
      User.findByEmailOrNumber(email, (err, result) => {
        if (err) reject(err);
        resolve(result.length > 0 ? result[0] : null);
      });
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        code: "USER_EXISTS",
        error: "Email ou numéro déjà utilisé",
      });
    }

    // 3️⃣ Vérification localisation
    const locationCheck = await validateLocation(country, city, address);
    if (!locationCheck.success) {
      return res.status(400).json(locationCheck);
    }

    // 4️⃣ Vérification numéro
    const phoneCheck = validatePhoneNumber(number, country);
    if (!phoneCheck.valid) {
      return res.status(400).json({
        success: false,
        code: "INVALID_PHONE_NUMBER",
        error: phoneCheck.error,
      });
    }

    // 5️⃣ Upload profil
    let profileUrl = null;
    try {
      const fdProfile = new FormData();
      fdProfile.append("image", profileFile.buffer.toString("base64"));
      const uploadProfile = await axios.post(
        `https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`,
        fdProfile,
        { headers: fdProfile.getHeaders(), timeout: 10000 }
      );
      profileUrl = uploadProfile.data.data.url;
    } catch (err) {
      return res.status(502).json({
        success: false,
        code: "PROFILE_UPLOAD_FAILED",
        error: "Échec de l'upload de la photo de profil",
      });
    }

    // 6️⃣ Upload CNI
    let cniUrl = null;
    try {
      const fdCni = new FormData();
      fdCni.append("image", cniFile.buffer.toString("base64"));
      const uploadCni = await axios.post(
        `https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`,
        fdCni,
        { headers: fdCni.getHeaders(), timeout: 10000 }
      );
      cniUrl = uploadCni.data.data.url;
    } catch (err) {
      return res.status(502).json({
        success: false,
        code: "CNI_UPLOAD_FAILED",
        error: "Échec de l'upload de la CNI",
      });
    }

 // Valeurs par défaut
const finalCaution = caution && caution !== "" ? caution : 10000;
const finalFiabilite = 0.3


    // 8️⃣ Création user
    userId = uuidv4();
    const newUser = await User.create({
      id: userId,
      name,
      firstname,
      email,
      phone_number: number,
      address: locationCheck.normalizedAddress,
      country,
      city,
      password,
      role: "delivery",
      image: profileUrl,
    });

    // 9️⃣ Création delivery lié au partner manual
    await Delivery.create({
      user_id: userId,
      partner_id: partnerId,
      cni: cniUrl,
      caution: finalCaution,
      niveau_fiabilite: finalFiabilite,
      nomVehicule
    });

    // ✅ Succès
    res.status(201).json({
      success: true,
      message: "Livreur ajouté avec succès au partenaire manual",
      delivery: {
        ...newUser,
        cni: cniUrl,
        caution: finalCaution,
        niveau_fiabilite: finalFiabilite,
        partner_id: partnerId,
      },
    });
  } catch (err) {
    console.error("Erreur addDeliveries :", err);
    if (userId) await User.deleteById(userId); // rollback
    res.status(500).json({
      success: false,
      code: "UNKNOWN_ERROR",
      error: err.message || "Erreur serveur",
    });
  }
};




export const deleteDelivery = (req, res) => {
  const { partnerId, userId } = req.params;

  // 1️⃣ Vérifier si le partner est manuel
  const partnerSql = `SELECT * FROM delivery_partners WHERE id_partner = ? AND type_partner = 'manual' LIMIT 1`;
  db.query(partnerSql, [partnerId], (err, partners) => {
    if (err) return res.status(500).json({ error: "Erreur serveur" });
    if (partners.length === 0) return res.status(404).json({ error: "Partenaire manuel introuvable" });

    // 2️⃣ Vérifier que l'user est bien lié à ce partner
    const deliverySql = `SELECT * FROM livreurs WHERE user_id = ? AND partner_id = ? LIMIT 1`;
    db.query(deliverySql, [userId, partnerId], (err2, deliveries) => {
      if (err2) return res.status(500).json({ error: "Erreur serveur" });
      if (deliveries.length === 0) return res.status(404).json({ error: "Livreur non lié à ce partenaire" });

      // 3️⃣ Supprimer d'abord dans livreurs
 
        // 4️⃣ Supprimer l'utilisateur
        User.deleteById(userId, (err4, result) => {
          if (err4) return res.status(500).json({ error: "Erreur lors de la suppression de l'utilisateur" });
          res.json({ message: "Livreur supprimé avec succès", result });
      });
   
    });
  });
};













export default PartnerController;
