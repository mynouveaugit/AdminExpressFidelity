import ManualPartnerDelivery from "../models/partner/ManualPartnerDelivery.js";
import ManualPartner from "../models/partner/ManualPartnerModel.js";
import User from "../models/users/userModel.js";
// Ajouter des livreurs à un manual_partner avec vérification

export const addDeliveries = async (req, res) => {
  try {
    const { id } = req.params; 
    const { userIds } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ success: false, message: "⚠️ userIds doit être un tableau non vide" });
    }

    // 🔹 Vérification des livreurs avec la fonction du userModel
    const validation = await new Promise((resolve, reject) => {
      User.validateDeliveryUsers(userIds, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
        invalidUsers: validation.invalidUsers,
      });
    }

    // 🔹 Récupérer le partenaire manuel
    const manualPartner = await new Promise((resolve, reject) => {
      ManualPartner.getByPartnerId(id, (err, partner) => {
        if (err) return reject(err);
        if (!partner) return reject(new Error("Partenaire manuel introuvable"));
        resolve(partner);
      });
    });

    const manualPartnerId = manualPartner.id_manual;

    // 🔹 Vérifier que les users existent
    const existingIds = await new Promise((resolve, reject) => {
      ManualPartnerDelivery.checkUsersExist(userIds, (err, ids) => {
        if (err) return reject(err);
        resolve(ids);
      });
    });

    const notFound = userIds.filter(uid => !existingIds.includes(uid));
    if (notFound.length > 0) {
      return res.status(400).json({
        success: false,
        message: `⚠️ Certains users n'existent pas: ${notFound.join(", ")}`,
      });
    }

    // 🔹 Vérifier si certains livreurs sont déjà liés
    const checkRelations = await new Promise((resolve, reject) => {
      ManualPartnerDelivery.checkExistingRelations(manualPartnerId, existingIds, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

    if (checkRelations.existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "❌ Certains livreurs sont déjà liés à ce partenaire",
        existingUsers: checkRelations.existing
      });
    }

    // 🔹 Ajouter les livreurs
    const results = await new Promise((resolve, reject) => {
      ManualPartnerDelivery.addDeliveries(manualPartnerId, checkRelations.notExisting, (err, resAdd) => {
        if (err) return reject(err);
        resolve(resAdd);
      });
    });

    res.json({ success: true, message: "✅ Livreurs ajoutés avec succès", results });

  } catch (err) {
    const message = err.message || "Erreur serveur";
    res.status(500).json({ success: false, message });
  }
};


// Mettre à jour les livreurs d’un manual_partner avec vérification
// ➤ Mettre à jour les livreurs d’un manual_partner (logique type updateVehicules)
export const updateDeliveries = async (req, res) => {
  try {
    const { id } = req.params; 
    const { userIds } = req.body;

    if (!userIds || !Array.isArray(userIds)) {
      return res.status(400).json({ success: false, message: "⚠️ userIds doit être un tableau" });
    }

    // 🔹 Vérification des livreurs
    const validation = await new Promise((resolve, reject) => {
      User.validateDeliveryUsers(userIds, (err, result) => err ? reject(err) : resolve(result));
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
        invalidUsers: validation.invalidUsers,
      });
    }

    // 🔹 Récupérer le manual partner
    const manualPartner = await new Promise((resolve, reject) => {
      ManualPartner.getByPartnerId(id, (err, partner) => {
        if (err) return reject(err);
        if (!partner) return reject(new Error("Partenaire manuel introuvable"));
        resolve(partner);
      });
    });
    const manualPartnerId = manualPartner.id_manual;

    // 🔹 Vérifier que les users existent
    const existingIds = await new Promise((resolve, reject) => {
      ManualPartnerDelivery.checkUsersExist(userIds, (err, ids) => err ? reject(err) : resolve(ids));
    });

    const notFound = userIds.filter(uid => !existingIds.includes(uid));
    if (notFound.length > 0) {
      return res.status(400).json({
        success: false,
        message: `⚠️ Certains users n'existent pas: ${notFound.join(", ")}`,
      });
    }

    // 🔹 Récupérer les livreurs actuels liés
    const currentUsers = await new Promise((resolve, reject) => {
      ManualPartnerDelivery.getByManualPartner(manualPartnerId, (err, users) => err ? reject(err) : resolve(users));
    });

    const currentIds = currentUsers.map(u => u.id);

    // 🔹 Calcul des ajouts et suppressions
    const toAdd = existingIds.filter(uid => !currentIds.includes(uid));
    const toRemove = currentIds.filter(uid => !existingIds.includes(uid));

    // 🔹 Supprimer les anciens liens
    const removeTasks = toRemove.map(uid =>
      new Promise((resolve, reject) => {
        ManualPartnerDelivery.removeOne(manualPartnerId, uid, (err) => err ? reject(err) : resolve());
      })
    );

    // 🔹 Ajouter les nouveaux liens
    const addTasks = toAdd.map(uid =>
      new Promise((resolve, reject) => {
        ManualPartnerDelivery.addDeliveries(manualPartnerId, [uid], (err) => err ? reject(err) : resolve());
      })
    );

    await Promise.all([...removeTasks, ...addTasks]);

    res.json({
      success: true,
      message: "✅ Livreurs mis à jour avec succès",
      added: toAdd,
      removed: toRemove,
    });

  } catch (err) {
    console.error("Erreur updateDeliveries:", err);
    res.status(500).json({ success: false, message: err.message || "Erreur serveur" });
  }
}