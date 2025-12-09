import axios from "axios";
import Zone from "../models/Zones.js";
import Country from "../models/users/Country.js";

const apiKey = "pk.b311246e1b64f7de2cbb676db83e09ad";

const ZoneController = {
  // ➕ Ajouter une zone
  addZone: async (req, res) => {
    try {
      const { country, city } = req.body;

      if (!country || !city) {
        return res.status(400).json({ message: "⚠️ country et city sont requis" });
      }

      // 1️⃣ Vérifier si le pays existe dans la table Country
      const allCountries = await new Promise((resolve, reject) => {
        Country.findAll((err, rows) => (err ? reject(err) : resolve(rows)));
      });

      const countryExists = allCountries.some(c => c.name.toLowerCase() === country.toLowerCase());
      if (!countryExists) {
        return res.status(400).json({
          code: "COUNTRY_NOT_FOUND",
          message: `❌ Le pays '${country}' n'existe pas dans la table Country.`
        });
      }

      // 2️⃣ Vérifier si la combinaison country+city existe déjà dans zones
      const existingZone = await new Promise((resolve, reject) => {
        Zone.findByCountryCity(country, city, (err, row) => (err ? reject(err) : resolve(row)));
      });
      if (existingZone) {
        return res.status(400).json({
          code: "ZONE_ALREADY_EXISTS",
          message: `⚠️ La zone '${city}, ${country}' existe déjà dans la base`
        });
      }

      // 3️⃣ Vérifier la ville dans le pays via LocationIQ
      const cityRes = await axios.get("https://us1.locationiq.com/v1/search", {
        params: { key: apiKey, q: `${city}, ${country}`, format: "json", limit: 1 }
      });

      if (!cityRes.data || cityRes.data.length === 0) {
        return res.status(400).json({
          code: "CITY_NOT_FOUND",
          message: `❌ La ville '${city}' n'existe pas dans le pays '${country}'`
        });
      }

      const cityData = cityRes.data[0];
      const parts = cityData.display_name.split(",");
      const cityCountry = parts[parts.length - 1].trim();

      if (cityCountry.toLowerCase() !== country.toLowerCase() || parts.length === 1) {
        return res.status(400).json({
          code: "CITY_COUNTRY_MISMATCH",
          message: `⚠️ La ville '${city}' n'appartient pas au pays '${country}' (pays détecté: ${cityCountry}).`
        });
      }

      // 4️⃣ Vérifier que c’est une capitale ou une région administrative
      if (
        !cityData.type ||
        !["city", "administrative", "capital"].some(type =>
          cityData.type.toLowerCase().includes(type)
        )
      ) {
        return res.status(400).json({
          code: "INVALID_CITY_TYPE",
          message: `⚠️ '${city}' n'est pas reconnu comme capitale ou région administrative de '${country}'`
        });
      }

      // 5️⃣ Si tout est valide → création
      Zone.create({ country, city }, (err, zone) => {
        if (err) return res.status(500).json({ message: "Erreur ajout zone", error: err });
        res.status(201).json(zone);
      });

    } catch (err) {
      console.error("Erreur addZone :", err);
      res.status(500).json({ message: "Erreur serveur lors de l'ajout de la zone", error: err.message });
    }
  },

  // ✏️ Mettre à jour une zone
  updateZone: async (req, res) => {
    try {
      const { country, city } = req.body;
      if (!country || !city) {
        return res.status(400).json({ message: "⚠️ country et city sont requis" });
      }

      // Vérifier pays existe
      const allCountries = await new Promise((resolve, reject) => {
        Country.findAll((err, rows) => (err ? reject(err) : resolve(rows)));
      });
      const countryExists = allCountries.some(c => c.name.toLowerCase() === country.toLowerCase());
      if (!countryExists) {
        return res.status(400).json({ code: "COUNTRY_NOT_FOUND", message: `❌ Le pays '${country}' n'existe pas.` });
      }

      // Vérifier si une autre zone avec ce pays+city existe déjà
      const existingZone = await new Promise((resolve, reject) => {
        Zone.findByCountryCity(country, city, (err, row) => (err ? reject(err) : resolve(row)));
      });
      if (existingZone && existingZone.id_zone !== req.params.id) {
        return res.status(400).json({
          code: "ZONE_ALREADY_EXISTS",
          message: `⚠️ La zone '${city}, ${country}' existe déjà dans la base`
        });
      }

      // Vérifier via LocationIQ
      const cityRes = await axios.get("https://us1.locationiq.com/v1/search", {
        params: { key: apiKey, q: `${city}, ${country}`, format: "json", limit: 1 }
      });

      if (!cityRes.data || cityRes.data.length === 0) {
        return res.status(400).json({ code: "CITY_NOT_FOUND", message: `❌ Ville '${city}' introuvable` });
      }

      const cityData = cityRes.data[0];
      const parts = cityData.display_name.split(",");
      const cityCountry = parts[parts.length - 1].trim();
      if (cityCountry.toLowerCase() !== country.toLowerCase() || parts.length === 1) {
        return res.status(400).json({
          code: "CITY_COUNTRY_MISMATCH",
          message: `⚠️ '${city}' n'appartient pas au pays '${country}' (pays détecté: ${cityCountry})`
        });
      }

      if (
        !cityData.type ||
        !["city", "administrative", "capital"].some(type =>
          cityData.type.toLowerCase().includes(type)
        )
      ) {
        return res.status(400).json({
          code: "INVALID_CITY_TYPE",
          message: `⚠️ '${city}' n'est pas reconnu comme capitale ou région administrative`
        });
      }

      Zone.update(req.params.id, { country, city }, (err, result) => {
        if (err) return res.status(500).json({ message: "Erreur mise à jour zone", error: err });
        res.json({ message: "✅ Zone mise à jour avec succès" });
      });

    } catch (err) {
      console.error("Erreur updateZone :", err);
      res.status(500).json({ message: "Erreur serveur mise à jour zone", error: err.message });
    }
  },

  // 🔍 Récupérer toutes les zones
  getAllZones: (req, res) => {
    Zone.getAll((err, zones) => {
      if (err) return res.status(500).json({ message: "Erreur récupération zones", error: err });
      res.json(zones);
    });
  },

  // 🔍 Récupérer une zone par ID
  getZoneById: (req, res) => {
    Zone.getById(req.params.id, (err, zone) => {
      if (err) return res.status(500).json({ message: "Erreur récupération zone", error: err });
      if (!zone) return res.status(404).json({ message: "❌ Zone introuvable" });
      res.json(zone);
    });
  },

 

  // 🗑️ Supprimer une zone
  deleteZone: (req, res) => {
    Zone.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ message: "Erreur suppression zone", error: err });
      res.json({ message: "🗑️ Zone supprimée avec succès" });
    });
  }
};

export default ZoneController;
