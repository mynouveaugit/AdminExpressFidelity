import User from '../models/users/userModel.js'
import Admin from '../models/users/adminModel.js';
import Manager from '../models/users/managerModel.js';
import Seller from '../models/users/sellerModel.js';
import Client from '../models/users/customerModel.js';
import Delivery from '../models/users/deliveryModel.js';
import Pickup from "../models/users/agencyModel.js";
import Country from "../models/users/Country.js";
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import PartnerFreelancer from '../models/partner/PartnerFreelancerModel.js';
import db from '../db/db.js';

import axios from "axios";
import FormData from "form-data";
import multer from "multer";
import Agency from '../models/users/agencyModel.js';
import DeliveryPartner from '../models/partner/DeliveryPartnerModel.js';



const upload = multer({ storage: multer.memoryStorage() });
const imgbbAPIKey = "371ffd79ffd8cbe53799be1df6fc59f4";
const apiKey = "pk.b311246e1b64f7de2cbb676db83e09ad";
const validateLocation = async (country, city, address) => {
  try {
    // 1️⃣ Extraction du quartier
    const addressParts = address.split(",").map(s => s.trim());
    let quartier = addressParts.find(
      part =>
        part.toLowerCase() !== city.toLowerCase() &&
        part.toLowerCase() !== country.toLowerCase()
    );

    if (!quartier) {
      return {
        success: false,
        code: "INVALID_ADDRESS",
        error: "L'adresse doit contenir un quartier en plus de la ville et du pays",
      };
    }

    // 2️⃣ Vérifier la ville dans le pays
    const cityRes = await axios.get("https://us1.locationiq.com/v1/search", {
      params: {
        key: apiKey,
        q: `${city}, ${country}`,
        format: "json",
        limit: 1,
      },
    });

    if (!cityRes.data || cityRes.data.length === 0) {
      return {
        success: false,
        code: "CITY_NOT_FOUND",
        error: `La ville '${city}' n'existe pas dans le pays '${country}'`,
      };
    }

    const cityData = cityRes.data[0];
    const parts = cityData.display_name.split(",");
    const cityCountry = parts[parts.length - 1].trim() || "";

    if (cityCountry.toLowerCase() !== country.toLowerCase() || parts.length === 1) {
      return {
        success: false,
        code: "CITY_COUNTRY_MISMATCH",
        error: `La ville '${city}' n'appartient pas au pays '${country}' (trouvé: ${cityCountry})`,
      };
    }

    // 3️⃣ Vérifier le quartier dans la ville
    try {
      const quartierRes = await axios.get("https://us1.locationiq.com/v1/search", {
        params: {
          key: apiKey,
          q: `${quartier}, ${city}, ${country}`,
          format: "json",
          limit: 1,
        },
      });

      if (!quartierRes.data || quartierRes.data.length === 0) {
        return {
          success: false,
          code: "NEIGHBORHOOD_NOT_FOUND",
          error: `Le quartier '${quartier}' n'existe pas dans '${city}, ${country}'`,
        };
      }

      const quartierData = quartierRes.data[0];
      const quartierCity =
        quartierData.address?.city ||
        quartierData.address?.town ||
        quartierData.address?.village ||
        "";
      const part = quartierData.display_name.split(",");
      const quartierCountry = part[part.length - 1].trim() || "";

      if (quartierCountry.toLowerCase() !== country.toLowerCase()) {
        return {
          success: false,
          code: "NEIGHBORHOOD_COUNTRY_MISMATCH",
          error: `Le quartier '${quartier}' n'appartient pas au pays '${country}' (trouvé: ${quartierCountry})`,
        };
      }

      if (quartierCity && quartierCity.toLowerCase() !== city.toLowerCase()) {
        return {
          success: false,
          code: "NEIGHBORHOOD_CITY_MISMATCH",
          error: `Le quartier '${quartier}' n'appartient pas à la ville '${city}' (trouvé: ${quartierCity})`,
        };
      }

      // 4️⃣ Normaliser les valeurs finales
      const normalizedAddress = `${quartier}, ${city}, ${country}`;
      const normalizedCity = city.trim();
      const normalizedCountry = country.trim();

      // ✅ Retourne toutes les infos demandées
      return {
        success: true,
        normalizedAddress,
        normalizedCity,
        normalizedCountry,
      };

    } catch (err) {
      if (err.response) {
        return {
          success: false,
          code: `LOCATION_API_${err.response.status}`,
          error: `Adresse invalide (code ${err.response.status})`,
        };
      } else {
        return {
          success: false,
          code: "LOCATION_API_ERROR",
          error: "Erreur de connexion reessayer",
        };
      }
    }
  } catch (err) {
    console.error("Erreur validateLocation:", err.message);
    return {
      success: false,
      code: "LOCATION_API_ERROR",
      error: err.message,
    };
  }
};


// utils/phoneValidator.js
export const validatePhoneNumber = (number, country) => {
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



export const getAllUsers = async (req, res) => {
  try {
    User.findAll((err, users) => {
      if (err) {
        return res.status(500).json({ success: false, error: 'Erreur serveur' });
      }
      res.json({ success: true, Users: users });
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Erreur serveur' });
  }
};

export const createUser = async (req, res) => {
  let userId = null;
  let autoCreatedPartnerId = null; 

  try {
    const {
      name,
      firstname,
      email,
      number,
      country,
      city,
      quartier, // ✅ Nouveau champ
      password,
      role,
      // Champs Seller
      store_name,
      type_boutique,         // ✅ Nouveau champ
      ramassage,             // ✅ Nouveau champ
      indication_ramassage,  // ✅ Nouveau champ
      // Champs Delivery
      caution,
      statut,
      nom_entreprise,
      id_vehicule,
      id_zone_base,
      id_zone_couverte,
      partner_id,
      latitude,
      longitude,
      niveau_fiabilite
    } = req.body;

    console.log("🚀 Tentative de création utilisateur :", req.body);

    const imageFile = req.files?.image?.[0];
    const cniFile = req.files?.cni?.[0];

    // ✅ L'adresse n'est plus demandée au frontend, on vérifie 'quartier'
    if (!name || !firstname || !email || !number || !country || !city || !quartier || !password || !role) {
      return res.status(400).json({ success: false, code: "MISSING_FIELDS", error: "Champs de base manquants (incluant quartier, ville, pays)" });
    }
    console.log("✅ Champs de base reçus, validation en cours...");

    // 1. Vérification user existant
    const existing = await new Promise((resolve, reject) => {
      User.findByEmailOrNumber(email, (err, result) => {
        if (err) reject(err);
        resolve(result && result.length > 0 ? result[0] : null);
      });
    });
    if (existing) {
      return res.status(400).json({ success: false, code: "USER_EXISTS", error: "Email ou numéro déjà utilisé" });
    }

    // ✅ 2. Construction et Validation Location
    const fullAddress = `${quartier}, ${city}, ${country}`; // Fabrication de l'adresse
    const locationCheck = await validateLocation(country, city, fullAddress);
    if (!locationCheck.success) return res.status(400).json(locationCheck);
    const { normalizedAddress, normalizedCity, normalizedCountry } = locationCheck;

    // 3. Validation téléphone
    const phoneCheck = validatePhoneNumber(number, country);
    if (!phoneCheck.valid) return res.status(400).json({ success: false, error: phoneCheck.error });

    // 4. Image de profil
    let profileUrl = null;
    if (imageFile) {
      const fd = new FormData();
      fd.append("image", imageFile.buffer.toString("base64"));
      const uploadRes = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fd, {
        headers: fd.getHeaders()
      });
      profileUrl = uploadRes.data.data.url;
    }

    // 5. Création User
    const formattedPhoneNumber = number.startsWith('+') ? number : `+${number}`;
    userId = uuidv4();
// Dans createUser()

    await User.create({
      id: userId,
      name,
      firstname,
      email,
      phone_number: formattedPhoneNumber,
      address: normalizedAddress,
      country: normalizedCountry,
      city: normalizedCity,
      quartier: quartier,
      password,
      image: profileUrl,
      role,
      status: 'active' // 👈 Ajoutez cette ligne si votre fonction create le supporte, sinon la base de données s'en charge si elle a un DEFAULT 'active'.
    });

    // 6. Entités spécifiques
    try {
      switch (role) {
        case "seller":
          // ✅ Intégration des nouveaux champs pour le vendeur
          await Seller.create({ 
            user_id: userId, 
            store_name,
            type_boutique,
            ramassage: (ramassage === 'true' || ramassage === true) ? 1 : 0,
            indication_ramassage
          });
          break;

        case "delivery":
          if (!cniFile) throw new Error("CNI manquante");

          // Upload CNI
          let cniUrl = null;
          const fdCni = new FormData();
          fdCni.append("image", cniFile.buffer.toString("base64"));
          const uploadCni = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fdCni, {
            headers: fdCni.getHeaders()
          });
          cniUrl = uploadCni.data.data.url;

          let finalPartnerId = partner_id;

          if (statut === "Freelance") {
            const partnerName = nom_entreprise || `${firstname} ${name}`;
            
            // Création du Partenaire Parent
            const newPartner = await new Promise((resolve, reject) => {
              DeliveryPartner.create({
                nom_partner: partnerName,
                success_rate: 0.3,
                deadline: 0.3,
                type_partner: "freelancer"
              }, (err, partner) => {
                if (err) reject(err);
                else resolve(partner);
              });
            });

            autoCreatedPartnerId = newPartner.id_partner;

            await new Promise((resolve, reject) => {
              PartnerFreelancer.create({
                id_freelancer: userId,
                id_partner: autoCreatedPartnerId,
                id_vehicule: id_vehicule,
                adresse_structure: normalizedAddress,
                contact_structure: formattedPhoneNumber,          
              }, (err) => {
                if (err) reject(err);
                else resolve();
              });
            });

            finalPartnerId = autoCreatedPartnerId;
          }

          await Delivery.create({
            user_id: userId,
            cni: cniUrl,
            caution: caution > 10000 ? caution : 10000,
            niveau_fiabilite: niveau_fiabilite || 0.3,
            partner_id: finalPartnerId,
            statut,
            nom_entreprise: (nom_entreprise && nom_entreprise !== '') ? nom_entreprise : `${firstname} ${name}`,
            id_vehicule,
            id_zone_base,
            id_zone_couverte,
            latitude: latitude || null,
            longitude: longitude || null
          });
          break;

        case "manager": await Manager.create({ user_id: userId }); break;
        case "customer": await Client.create({ user_id: userId }); break;
        case "admin": await Admin.create({ user_id: userId }); break;
        case "agency": 
          await Agency.create({
            user_id: userId,
            can_pickup: req.body.can_pickup === "true",
            can_receive: req.body.can_receive === "true",
            latitude: req.body.latitude || null,
            longitude: req.body.longitude || null
          });
          break;
      }
    } catch (childErr) {
      if (userId) await User.deleteById(userId);
      if (autoCreatedPartnerId) await DeliveryPartner.delete(autoCreatedPartnerId, () => {});
      throw childErr;
    }

    res.status(201).json({ success: true, message: "Utilisateur créé avec succès ✅" });

  } catch (err) {
    console.error("❌ Erreur :", err.message);
    if (userId) await User.deleteById(userId);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  
  try {
    const {
      name,
      firstname,
      email,
      phone_number,
      country,
      city,
      quartier, // ✅ Nouveau champ
      password,
      role,
      // Champs Seller
      store_name,
      type_boutique,         // ✅ Nouveau champ
      ramassage,             // ✅ Nouveau champ
      indication_ramassage,  // ✅ Nouveau champ
      // Champs Delivery
      caution,
      niveau_fiabilite,
      statut,
      nom_entreprise,
      id_vehicule,
      id_zone_base,
      id_zone_couverte
    } = req.body;

    const existingUser = await new Promise((resolve, reject) => {
      User.findById(id, (err, result) => {
        if (err) reject(err);
        resolve(result && result.length > 0 ? result[0] : null);
      });
    });

    if (!existingUser) return res.status(404).json({ success: false, error: "Utilisateur introuvable" });

    // Mot de passe
    let hashedPassword = null;
    if (password && password.trim().length > 0) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    // ✅ Construction de l'adresse complète avec fallback sur les données existantes
    const finalCountry = country || existingUser.country;
    const finalCity = city || existingUser.city;
    const finalQuartier = quartier || existingUser.quartier;
    const fullAddress = `${finalQuartier}, ${finalCity}, ${finalCountry}`;

    // Localisation
    const locationCheck = await validateLocation(finalCountry, finalCity, fullAddress);
    const { normalizedAddress, normalizedCity, normalizedCountry } = locationCheck.success 
      ? locationCheck 
      : { normalizedAddress: fullAddress, normalizedCity: finalCity, normalizedCountry: finalCountry };

    // Téléphone
    let finalNumber = phone_number || existingUser.phone_number;
    if (finalNumber && !finalNumber.startsWith('+')) finalNumber = `+${finalNumber}`;

    // Image Profil
    const imageFile = req.files?.image?.[0];
    let profileUrl = existingUser.image;
    if (imageFile) {
      const fd = new FormData();
      fd.append("image", imageFile.buffer.toString("base64"));
      const uploadRes = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fd, {
        headers: fd.getHeaders()
      });
      profileUrl = uploadRes.data.data.url;
    }

    // Update Table Users
    const userUpdateData = {
      name, 
      firstname, 
      email, 
      phone_number: finalNumber,
      address: normalizedAddress,
      country: normalizedCountry,
      city: normalizedCity,
      quartier: finalQuartier, // ✅ Mise à jour du quartier
      image: profileUrl,
      role
    };
    if (hashedPassword) userUpdateData.password = hashedPassword;
    await User.updateById(id, userUpdateData);

    // Update Entités Enfants
    switch (role) {
      case "seller":
        // ✅ Mise à jour dynamique des champs du vendeur
        const sellerUpdateData = {};
        if (store_name !== undefined) sellerUpdateData.store_name = store_name;
        if (type_boutique !== undefined) sellerUpdateData.type_boutique = type_boutique;
        if (ramassage !== undefined) sellerUpdateData.ramassage = (ramassage === 'true' || ramassage === true) ? 1 : 0;
        if (indication_ramassage !== undefined) sellerUpdateData.indication_ramassage = indication_ramassage;

        if (Object.keys(sellerUpdateData).length > 0) {
          // Correction de l'appel pour correspondre à ton modèle: updateByUserId(id, data)
          await Seller.updateByUserId(id, sellerUpdateData);
        }
        break;

      case "delivery":
        const cniFile = req.files?.cni?.[0];
        let cniUrl = null;
        if (cniFile) {
          const fdCni = new FormData();
          fdCni.append("image", cniFile.buffer.toString("base64"));
          const uploadCni = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fdCni, {
            headers: fdCni.getHeaders()
          });
          cniUrl = uploadCni.data.data.url;
        }

        await Delivery.updateByUserId(id, {
          ...(cniUrl && { cni: cniUrl }),
          caution,
          niveau_fiabilite,
          statut,
          nom_entreprise: statut === 'Freelance' ? null : nom_entreprise,
          id_vehicule,
          id_zone_base,
          id_zone_couverte,
          latitude: req.body.latitude || null,
          longitude: req.body.longitude || null
        });
        break;

      case "agency":
        await Agency.updateByUserId(id, {
          can_pickup: req.body.can_pickup === "true" || req.body.can_pickup === true,
          can_receive: req.body.can_receive === "true" || req.body.can_receive === true,
          latitude: req.body.latitude || null,
          longitude: req.body.longitude || null
        });
        break;
    }

    // Notifications Socket
    if (hashedPassword) {
      req.io.to(`user_${id}`).emit('force_logout', { message: "Sécurité : Mot de passe modifié." });
    } else {
      req.io.to(`user_${id}`).emit('user_updated', { message: "Profil mis à jour" });
    }

    res.json({ success: true, message: "Utilisateur mis à jour avec succès ✅" });

  } catch (err) {
    console.error("Erreur update :", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getUserById = (req, res) => {
  const { id } = req.params;

  User.findById(id, (err, results) => {
    if (err) {
      console.error("Erreur lors de la récupération de l'utilisateur:", err);
      return res.status(500).json({ success: false, error: 'Erreur serveur' });
    }

    if (results.length === 0) {
      return res.status(404).json({ success: false, error: 'Utilisateur non trouvé' });
    }

    const user = results[0];
    res.json({ success: true, user });
  });
};


export const validateCountryName = async (name) => {
  try {
    const res = await axios.get("https://us1.locationiq.com/v1/search", {
      params: {
        key: apiKey,
        q: name,
        format: "json",
        limit: 1
      }
    });
   
    if (!res.data || res.data.length === 0) {
      return { success: false, error: `Le pays '${name}' n'existe pas.` };
    }

    const data = res.data[0];
    console.log("Données pays reçues:", data);

    // 🛑 Vérifier si le résultat est bien un pays
    if (data.type !== "administrative") {
      return {
        success: false,
        error: `La zone trouvée ('${data.display_name}') n'est pas un pays (type détecté : ${data.type}).`
      };
    }

    const countryName = data.display_name;
    if (!countryName) {
      return {
        success: false,
        error: `Impossible de confirmer l'existence du pays '${name}'.`
      };
    }

    return { success: true, normalizedName: countryName };

  } catch (err) {
    console.error("Erreur API LocationIQ:", err.message);

    // Si l’API a répondu mais avec une erreur HTTP (ex. 400, 403, 500)
    if (err.response) {
      return {
        success: false,
        code: `LOCATIONIQ_${err.response.status}`,
        error: err.response.data?.error || `Erreur de LocationIQ (code ${err.response.status}).`
      };
    }

    // Si c’est un problème réseau (timeout, DNS, etc.)
    if (err.code === "ECONNABORTED") {
      return {
        success: false,
        code: "API_TIMEOUT",
        error: "Temps de réponse de LocationIQ dépassé, réessayez plus tard."
      };
    }

    return {
      success: false,
      code: "API_CONNECTION_ERROR",
      error: "Impossible de contacter le service de localisation. réessayez plus tard"
    };
  }
};


export const countryController = {
  // Ajouter
  // Ajouter
  create: async (req, res) => {
    try {
      const { name, code } = req.body;
      if (!name || !code) {
        return res.status(400).json({ success: false, error: "Nom et code requis" });
      }

      // 1️⃣ Vérifier le nom du pays via LocationIQ
      const validation = await validateCountryName(name);
      if (!validation.success) {
        return res.status(400).json({ success: false, error: validation.error });
      }

      // 2️⃣ Utiliser le nom corrigé
      const normalizedName = validation.normalizedName;

      // 3️⃣ Créer le pays avec le nom validé
      const newCountry = await Country.create({ name: normalizedName, code });

      res.status(201).json({
        success: true,
        country: newCountry,
        message: `Pays créé avec succès sous le nom officiel : ${normalizedName}`
      });
    } catch (err) {
      console.error("Erreur création pays :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },
  // Modifier
 // Modifier
update: async (req, res) => {
  try {
    const { id } = req.params;
    let { name, code } = req.body;

    // 1️⃣ Vérifier si un nouveau nom est fourni → valider avec LocationIQ
    if (name) {
      const validation = await validateCountryName(name);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: validation.error,
          code: "INVALID_COUNTRY"
        });
      }
      name = validation.normalizedName;
    }
    console.log("Mise à jour pays ID:", id, "avec nom:", name, "et code:", code)

    // 2️⃣ Essayer la mise à jour en BDD
    const updated = await Country.update(id, { name, code });

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: "Le pays avec cet ID n'existe pas.",
        code: "COUNTRY_NOT_FOUND"
      });
    }

    res.json({ success: true, message: "Pays mis à jour avec succès." });

  } catch (err) {
    console.error("Erreur mise à jour pays :", err.message);

    // Erreur de connexion BDD ou API
    if (err.code === 'ECONNREFUSED') {
      return res.status(500).json({
        success: false,
        error: "Connexion à la base de données échouée.",
        code: "DB_CONNECTION_ERROR"
      });
    }

    res.status(500).json({
      success: false,
      error: "Erreur interne du serveur, veuillez réessayer.",
      code: "SERVER_ERROR"
    });
  }
},


  // controllers/userController.js


  // Supprimer
  delete: async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si ce pays est utilisé par un user
    
    const used = await Country.hasUsers(id);
    if (used) {
      return res.status(400).json({
        success: false,
        error: "Ce pays est utilisé par au moins un utilisateur, suppression impossible."
      });
    }

    const deleted = await Country.delete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Pays non trouvé" });
    }

    res.json({ success: true, message: "Pays supprimé" });
  } catch (err) {
    console.error("Erreur suppression pays :", err);
    res.status(500).json({ success: false, error: err.message });
  }
},

  // Rechercher un pays
  getOne: async (req, res) => {
    try {
      const { id } = req.params;
      const country = await Country.findById(id);
      if (!country) return res.status(404).json({ success: false, error: "Pays non trouvé" });

      res.json({ success: true, country });
    } catch (err) {
      console.error("Erreur getOne pays :", err);
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // Lister tous les pays
 getAll: (req, res) => {
  Country.findAll((err, results) => {
    if (err) {
      console.error("Erreur getAll pays :", err);
      return res.status(500).json({ success: false, error: "Erreur serveur" });
    }
    console.log("Pays récupérés :", results);
    res.json({ success: true, countries: results });
  });
},

};


export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    // 1️⃣ Vérifier si l'utilisateur existe
    const userData = await new Promise((resolve, reject) => {
      User.findById(id, (err, result) => {
        if (err) return reject(err);
        resolve(result[0] || null);
      });
    });

    if (!userData) {
      return res.status(404).json({ success: false, error: "Utilisateur introuvable" });
    }

    // 2️⃣ Vérifications spécifiques au rôle "manager"
    if (userData.role === "manager") {
      const managerData = await new Promise((resolve, reject) => {
        Manager.findByUserId(id, (err, result) => {
          if (err) return reject(err);
          resolve(result[0] || null);
        });
      });

      if (!managerData) {
        return res.status(404).json({ success: false, error: "Manager introuvable pour cet utilisateur" });
      }

      // 3️⃣ Vérifier s'il est lié à un manual_partner
      if (managerData.manual_partner_id) {
        return res.status(400).json({
          success: false,
          error: "Impossible de supprimer cet utilisateur : il est lié à un partenaire manuel. Supprimez d'abord le partenaire."
        });
      }
    }

    // 4️⃣ SUPPRESSION EFFECTIVE (Correction ici : on utilise await)
    const result = await User.deleteById(id);
    
    // On renvoie ENFIN la réponse au frontend !
    return res.json({ success: true, message: "Utilisateur supprimé avec succès", result });

  } catch (err) {
    console.error("Erreur deleteUser:", err);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la suppression" });
  }
};



export const getTasksForLivreur = async (req, res) => {
  try {
    const { id } = req.params; // id du livreur
    const tasks = await Delivery.getTasksByLivreurId(id);

    if (!tasks || tasks.length === 0) {
      return res.status(404).json({ success: false, message: "Aucune tâche trouvée pour ce livreur." });
    }

    res.json({ success: true, tasks });
  } catch (err) {
    console.error("Erreur getTasksForLivreur:", err);
    res.status(500).json({ success: false, error: "Erreur serveur." });
  }
};

export const updatePassword = async (req, res) => {
  const { id } = req.params;
  const { oldPassword, newPassword } = req.body;

  try {
    console.log(`Tentative de mise à jour du mot de passe pour l'utilisateur ID: ${id}`);
    // 1. Récupérer l'utilisateur pour vérifier l'ancien mot de passe
    const user = await new Promise((resolve, reject) => {
      User.findById(id, (err, result) => {
        if (err) reject(err);
        resolve(result.length > 0 ? result[0] : null);
      });
    });

    if (!user) return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });

    // 2. Vérifier si l'ancien mot de passe est correct
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "L'ancien mot de passe est incorrect" });
    }

    // 3. Hacher le nouveau mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // 4. Mettre à jour en BDD
    await User.updateById(id, { password: hashedPassword });

    res.json({ success: true, message: "Mot de passe mis à jour avec succès" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


export const updateDeliveryProfile = async (req, res) => {
  const { id } = req.params; // user_id
  const data = req.body;

  try {
    // 1. Mise à jour Identité (Nom, Prénom, Email, Ville, etc.)
    await User.updateById(id, {
      name: data.name,
      firstname: data.firstname,
      email: data.email,
      phone_number: data.phone_number,
      city: data.city,
      address: data.address
    });

    // 2. Mise à jour Logistique (Caution, Fiabilité, Véhicule, CNI)
    // On gère le nom_entreprise automatique pour les Freelances
    const finalNomEntreprise = data.statut === "Freelance" 
      ? (data.nom_entreprise || `${data.firstname} ${data.name}`)
      : data.nom_entreprise;

    await Delivery.updateByUserId(id, {
      caution: data.caution,
      niveau_fiabilite: data.niveau_fiabilite,
      id_vehicule: data.id_vehicule,
      id_zone_base: data.id_zone_base,
      nom_entreprise: finalNomEntreprise,
      statut: data.statut
    });

    res.json({ success: true, message: "✅ Profil livreur mis à jour" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



export const getSellers = async (req, res) => {
  try {
    // Requête SQL optimisée : Jointure entre users, sellers et task_delivery
    const sql = `
      SELECT 
        u.id, 
        u.firstname, 
        u.name AS lastname, 
        u.phone_number AS telephone,
        u.city, 
        u.country, 
        u.quartier, 
        u.address,
        u.status,
        s.store_name, 
        s.type_boutique AS shop_type,
        COUNT(td.id_task_delivery) AS total_orders,
        MAX(td.created_at) AS last_delivery_date
      FROM users u
      INNER JOIN sellers s ON u.id = s.user_id
      LEFT JOIN task_delivery td ON u.id = td.id_pickup
      WHERE u.role = 'seller'
      GROUP BY 
        u.id, u.firstname, u.name, u.phone_number, 
        u.city, u.country, u.quartier, u.address, 
        s.store_name, s.type_boutique
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("❌ Erreur SQL getSellers:", err);
        return res.status(500).json({ success: false, error: 'Erreur serveur lors de la récupération des vendeurs' });
      }
      
      // On renvoie les résultats formatés
      res.json({ success: true, sellers: results });
    });
  } catch (err) {
    console.error("❌ Erreur getSellers:", err);
    res.status(500).json({ success: false, error: 'Erreur serveur' });
  }
};


// Dans userControllers.js
// N'oubliez pas d'importer db si ce n'est pas déjà fait : import db from '../db/db.js';

export const getDeliveries = async (req, res) => {
  try {
    // Requête SQL optimisée avec jointures
    const sql = `
      SELECT 
        u.id, 
        u.firstname, 
        u.name AS lastname, 
        u.phone_number AS telephone,
        u.city, 
        u.country, 
        u.image,
        u.status,
        l.statut,
        l.nom_entreprise,
        tv.NomVehicule AS vehicule,
        COUNT(m.id_mission) AS total_deliveries
      FROM users u
      INNER JOIN livreurs l ON u.id = l.user_id
      LEFT JOIN type_vehicule tv ON l.id_vehicule = tv.IdVehicule
      LEFT JOIN mission m ON u.id = m.id_livreur
      WHERE u.role = 'delivery'
      GROUP BY 
        u.id, u.firstname, u.name, u.phone_number, 
        u.city, u.country, u.image, l.statut, 
        l.nom_entreprise, tv.NomVehicule
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("❌ Erreur SQL getDeliveries:", err);
        return res.status(500).json({ success: false, error: 'Erreur lors de la récupération des livreurs' });
      }
      
      res.json({ success: true, deliveries: results });
    });
  } catch (err) {
    console.error("❌ Erreur getDeliveries:", err);
    res.status(500).json({ success: false, error: 'Erreur serveur' });
  }
};
// Dans controllers/userControllers.js

// Dans controllers/userControllers.js

export const toggleUserStatus = async (req, res) => {
  const { id } = req.params;

  try {
    // On utilise la méthode du modèle pour basculer le statut
    User.toggleStatus(id, (err, result) => {
      if (err) {
        console.error("❌ Erreur toggleUserStatus:", err);
        return res.status(500).json({ success: false, error: "Erreur serveur lors du changement de statut" });
      }

      // ✅ NOUVEAU : Si le compte vient d'être DÉSACTIVÉ, on force la déconnexion via Socket
      if (result.status === 'inactive') {
        if (req.io) {
          console.log(`🔒 Envoi du signal de déconnexion forcée à user_${id}`);
          // On émet l'événement 'force_logout' uniquement dans la "room" de cet utilisateur
          req.io.to(`user_${id}`).emit('force_logout', { 
            message: "Votre compte a été désactivé par un administrateur." 
          });
        }
      }

      res.json({ 
        success: true, 
        message: `Utilisateur ${result.status === 'active' ? 'activé' : 'désactivé'} avec succès`,
        newStatus: result.status 
      });
    });
  } catch (err) {
    console.error("Erreur toggleUserStatus:", err);
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
};



