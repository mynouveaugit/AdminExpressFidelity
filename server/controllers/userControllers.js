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
  let userId = null; // pour rollback si besoin
  try {
    const {
      name,
      firstname,
      email,
      number,
      address,
      country,
      city,
      password,
      role,
      store_name,
      caution,
      niveau_fiabilite
    } = req.body;
    console.log("Données reçues pour création utilisateur :", req.body);


    
    const imageFile = req.files?.image?.[0];
    const cniFile = req.files?.cni?.[0];

    if (!name || !firstname || !email || !number || !address || !country || !city || !password || !role) {
      return res.status(400).json({ success: false, code: "MISSING_FIELDS", error: "Champs de base manquants" });
    }

    // Vérification user existant
    const existing = await new Promise((resolve, reject) => {
      User.findByEmailOrNumber(email, (err, result) => {
        if (err) reject(err);
        resolve(result.length > 0 ? result[0] : null);
      });
    });
    if (existing) {
      return res.status(400).json({ success: false, code: "USER_EXISTS", error: "Email ou numéro déjà utilisé" });
    }
 // ✅ Vérification via LocationIQ
    const locationCheck = await validateLocation(country, city, address);
    if (!locationCheck.success) {
      return res.status(400).json(locationCheck);
    }
const { normalizedAddress, normalizedCity, normalizedCountry } = locationCheck;

// Exemple : les utiliser dans ton insert / update
const finalCountry = normalizedCountry;
const finalCity = normalizedCity;
const finalAddress = normalizedAddress;

    // Vérification numéro de téléphone
const phoneCheck = validatePhoneNumber(number, country);
if (!phoneCheck.valid) {
  return res.status(400).json({
    success: false,
    code: "INVALID_PHONE_NUMBER",
    error: phoneCheck.error
  });
}

    // Upload image profil (optionnel)
    let profileUrl = null;
    if (imageFile) {
      try {
        const fd = new FormData();
        fd.append("image", imageFile.buffer.toString("base64"));
        const uploadRes = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fd, {
          headers: fd.getHeaders(),
          timeout: 10000 // 10s pour éviter blocage
        });
        profileUrl = uploadRes.data.data.url;
      } catch (uploadErr) {
        return res.status(502).json({
          success: false,
          code: "IMG_UPLOAD_FAILED",
          error: "Échec de l'upload de l'image (imgbb). Réessayez."
        });
      }
    }


    // Création User principal
    const formattedPhoneNumber = number.startsWith('+') ? number : `+${number}`;
    userId = uuidv4();
    const newUser = await User.create({
      id: userId,
      name,
      firstname,
      email,
      phone_number: formattedPhoneNumber,
      address:finalAddress,
      country:finalCountry,
      city:finalCity,
      password,
      image: profileUrl,
      role
    });

    // Création entité spécifique
    try {
      switch (role) {
        case "seller":
          if (!store_name) throw new Error("Nom de boutique obligatoire");
          await Seller.create({ user_id: userId, store_name });
          break;
        case "delivery":
  if (!cniFile) throw new Error("La CNI est obligatoire");

  const { partner_id, nomVehicule, latitude, longitude } = req.body;
  if (!partner_id) throw new Error("Le partenaire est obligatoire pour un livreur");

  const partner = await DeliveryPartner.getByIdAsync(partner_id);
  if (!partner) throw new Error("Partenaire introuvable");

  const finalCaution = caution || 10000;
  const defaultFiabilite = 0.3;

  // 🚀 AJOUT DE LA LOGIQUE D'UPLOAD CNI
  let cniUrl = null;
  try {
    const fdCni = new FormData();
    fdCni.append("image", cniFile.buffer.toString("base64"));
    const uploadCni = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fdCni, {
      headers: fdCni.getHeaders(),
      timeout: 15000
    });
    cniUrl = uploadCni.data.data.url;
  } catch (uploadErr) {
    console.error("Erreur upload CNI:", uploadErr);
    throw new Error("Échec de l'upload de la CNI vers ImgBB");
  }

  // ✅ Maintenant cniUrl est bien défini
  await Delivery.create({
    user_id: userId,
    cni: cniUrl,
    caution: finalCaution,
    niveau_fiabilite: defaultFiabilite,
    partner_id,
    nomVehicule,
    latitude: latitude || null,
    longitude: longitude || null
  });
  break;

        case "manager":
          await Manager.create({ user_id: userId });
          break;

        case "pickup":
          await Pickup.create({ user_id: userId });
          break;

        case "customer":
          await Client.create({ user_id: userId });
          break;

        case "admin":
          await Admin.create({ user_id: userId });
          break;
        case "agency":await Agency.create({
    user_id: userId,
    can_pickup: req.body.can_pickup === "true",
    can_receive: req.body.can_receive === "true",
    opening_hours: undefined, // prend le defaultOpeningHours
    latitude: req.body.latitude || null,
    longitude: req.body.longitude || null
  });
  break;


        default:
          throw new Error("Rôle invalide");
      }
    } catch (childErr) {
      // rollback si erreur enfant
      if (userId) {
        await User.deleteById(userId);
      }
      return res.status(400).json({
        success: false,
        code: "CHILD_CREATION_FAILED",
        error: childErr.message || "Erreur lors de la création de l'entité enfant"
      });
    }

    // ✅ Tout OK
    res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès",
      user: { ...newUser, store_name, caution, niveau_fiabilite }
    });

  } catch (err) {
    console.error("Erreur création utilisateur :", err);
    if (userId) {
      await User.deleteById(userId); // rollback si crash général
    }
    res.status(500).json({
      success: false,
      code: "UNKNOWN_ERROR",
      error: err.message || "Erreur serveur"
    });
  }
};


export const updateUser = async (req, res) => {
  const { id } = req.params;
  try {
    const {
      name,
      firstname,
      email,
      phone_number, // Ce qui vient du body
      address,
      country,
      city,
      password,
      role,
      store_name,
      caution,
      niveau_fiabilite
    } = req.body;

    // 1️⃣ CHANGEZ ICI : Utilisez 'let' au lieu de 'const'
    let finalNumber = phone_number || ""; 

    console.log("ID utilisateur à mettre à jour :", id);
    
    const existingUser = await new Promise((resolve, reject) => {
      User.findById(id, (err, result) => {
        if (err) reject(err);
        resolve(result.length > 0 ? result[0] : null);
      });
    });

    if (!existingUser) {
      return res.status(404).json({ success: false, error: "Utilisateur introuvable" });
    }

    // ✅ Vérification via LocationIQ
    const locationCheck = await validateLocation(country, city, address);
    if (!locationCheck.success) {
      return res.status(400).json(locationCheck);
    }
    const { normalizedAddress, normalizedCity, normalizedCountry } = locationCheck;

   // 2️⃣ CORRECTION DU NUMÉRO : Nettoyage et ajout du +
if (finalNumber) {
  // On enlève les espaces vides au début/fin et on s'assure que c'est une chaîne
  finalNumber = finalNumber.toString().trim();
  
  if (!finalNumber.startsWith('+')) {
    finalNumber = `+${finalNumber}`;
  }
}

    // Vérification numéro de téléphone
    const phoneCheck = validatePhoneNumber(finalNumber, country);
    if (!phoneCheck.valid) {
      return res.status(400).json({
        success: false,
        code: "INVALID_PHONE_NUMBER",
        error: phoneCheck.error
      });
    }

    // Gestion image profil (ImgBB)
    const imageFile = req.files?.image?.[0];
    let profileUrl = existingUser.image;
    if (imageFile) {
      const fd = new FormData();
      fd.append("image", imageFile.buffer.toString("base64"));
      const uploadRes = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fd, {
        headers: fd.getHeaders(),
        timeout: 10000
      });
      profileUrl = uploadRes.data.data.url;
    }

    // ✅ Update user de base
    await User.updateById(id, {
      name,
      firstname,
      email,
      phone_number: finalNumber, // On passe le numéro corrigé
      address: normalizedAddress,
      country: normalizedCountry,
      city: normalizedCity,
      ...(password && { password }),
      image: profileUrl,
      role
    });

    // ✅ Update entité spécifique
    switch (role) {
      case "seller":
        if (store_name) {
          await Seller.updateByUserId({ user_id: id, store_name });
        }
        break;

      case "delivery":
        const cniFile = req.files?.cni?.[0];
        let cniUrl = null;
        if (cniFile) {
          const fdCni = new FormData();
          fdCni.append("image", cniFile.buffer.toString("base64"));
          const uploadCni = await axios.post(`https://api.imgbb.com/1/upload?key=${imgbbAPIKey}`, fdCni, {
            headers: fdCni.getHeaders(),
            timeout: 10000
          });
          cniUrl = uploadCni.data.data.url;
        }

        await Delivery.updateByUserId({
          user_id: id,
          ...(cniUrl && { cni: cniUrl }),
          ...(caution && { caution }),
          ...(niveau_fiabilite && { niveau_fiabilite }),
          ...(req.body.nomVehicule && { nomVehicule: req.body.nomVehicule }),
          latitude: req.body.latitude || null,
          longitude: req.body.longitude || null
        });
        break;

      case "agency":
        await Agency.updateByUserId(id, {
          can_pickup: req.body.can_pickup === "true",
          can_receive: req.body.can_receive === "true",
          latitude: req.body.latitude || null,
          longitude: req.body.longitude || null,
          opening_hours: req.body.opening_hours ? JSON.parse(req.body.opening_hours) : undefined
        });
        break;
    }

    res.json({ success: true, message: "Utilisateur mis à jour avec succès" });
  } catch (err) {
    console.error("Erreur updateUser :", err);
    res.status(500).json({ success: false, error: err.message || "Erreur serveur" });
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
    // 1️⃣ Vérifier si l'utilisateur est un manager avant de supprimer
    const userData = await new Promise((resolve, reject) => {
      User.findById(id, (err, result) => {
        if (err) return reject(err);
        resolve(result[0] || null);
      });
    });

    if (!userData) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    if (userData.role === "manager") {
      // 2️⃣ Récupérer son enregistrement dans managers
      const managerData = await new Promise((resolve, reject) => {
        Manager.findByUserId(id, (err, result) => {
          if (err) return reject(err);
          resolve(result[0] || null);
        });
      });

      if (!managerData) {
        return res.status(404).json({ error: "Manager introuvable pour cet utilisateur" });
      }

      // 3️⃣ Vérifier s'il est lié à un manual_partner
      if (managerData.manual_partner_id) {
        return res.status(400).json({
          error: "Impossible de supprimer cet utilisateur : il est lié à un partenaire manual. Supprimez d'abord le partenaire."
        });
      }
    }

    // 4️⃣ Si pas manager lié, on peut supprimer
    User.deleteById(id, (err, result) => {
      if (err) {
        console.error("Erreur suppression user :", err);
        return res.status(500).json({ error: "Erreur serveur lors de la suppression" });
      }
      res.json({ message: "Utilisateur supprimé avec succès", result });
    });

  } catch (err) {
    console.error("Erreur deleteUser:", err);
    res.status(500).json({ error: "Erreur serveur" });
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











