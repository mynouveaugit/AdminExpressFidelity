import DeliveryPartnerVehicule from "../models/partner/DeliveryPartnerVehicule.js";
import DeliveryPartnerZone from "../models/partner/DeliveryPartnerZone.js";

// --- GESTION VÉHICULES ---
export const addPartnerVehicule = (req, res) => {
  const { partner_id, vehicule_id } = req.body;
  DeliveryPartnerVehicule.add(partner_id, vehicule_id, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "🚗 Véhicule ajouté au partenaire" });
  });
};

export const removePartnerVehicule = (req, res) => {
  const { partnerId, vehiculeId } = req.params;
  DeliveryPartnerVehicule.remove(partnerId, vehiculeId, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "🗑️ Véhicule retiré du partenaire" });
  });
};

// --- GESTION ZONES ---
export const addPartnerZone = (req, res) => {
  const { partnerId, zoneId } = req.body;
  DeliveryPartnerZone.add(partnerId, zoneId, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "📍 Zone ajoutée au partenaire" });
  });
};

export const removePartnerZone = (req, res) => {
  const { partnerId, zoneId } = req.params;
  DeliveryPartnerZone.remove(partnerId, zoneId, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "🗑️ Zone retirée du partenaire" });
  });
};