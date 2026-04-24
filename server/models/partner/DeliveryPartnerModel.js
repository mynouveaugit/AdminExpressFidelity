import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";
import DeliveryPartnerVehicule from "./DeliveryPartnerVehicule.js";

import DeliveryPartnerZone from "./DeliveryPartnerZone.js"; // ✅ à importer en haut du fichier



const DeliveryPartner = {
  create: (data, callback) => {
    const id_partner = uuidv4();
    const sql = `
      INSERT INTO delivery_partners (id_partner, nom_partner, success_rate, deadline, type_partner)
      VALUES (?, ?, ?, ?, ?)
    `;
    db.query(
      sql,
      [id_partner, data.nom_partner, data.success_rate, data.deadline, data.type_partner],
      (err) => {
        if (err) return callback(err);
        callback(null, { id_partner, ...data });
      }
    );
  },

getAll: (callback) => {
  const sql = "SELECT * FROM delivery_partners";

  db.query(sql, (err, partners) => {
    if (err) return callback(err);
    if (partners.length === 0) return callback(null, []);

    let remaining = partners.length;

    partners.forEach((partner, index) => {
      const vehiculeSql = `
        SELECT DISTINCT v.* 
        FROM type_vehicule v
        INNER JOIN delivery_partner_vehicule pv ON v.IdVehicule = pv.vehicule_id
        WHERE pv.partner_id = ?`;

      db.query(vehiculeSql, [partner.id_partner], (errVehicules, vehicules) => {
        if (errVehicules) return callback(errVehicules);
        partners[index].vehicules = vehicules || [];

        // 🔹 Récupérer aussi les zones liées
        const zoneSql = `
          SELECT z.* 
          FROM zones z
          INNER JOIN delivery_partner_zones dpz ON z.id_zone = dpz.zone_id
          WHERE dpz.partner_id = ?`;

        db.query(zoneSql, [partner.id_partner], (errZones, zones) => {
          if (errZones) return callback(errZones);
          partners[index].zones = zones || [];

          if (partner.type_partner === "manual") {
            const livreursSql = `
              SELECT u.*, l.* 
              FROM livreurs l
              INNER JOIN users u ON u.id = l.user_id
              WHERE l.partner_id = ?`;

            db.query(livreursSql, [partner.id_partner], (errLivreurs, livreurs) => {
              if (errLivreurs) return callback(errLivreurs);
              partners[index].users = livreurs || [];
              remaining--;
              if (remaining === 0) callback(null, partners);
            });
          } else {
            partners[index].users = [];
            remaining--;
            if (remaining === 0) callback(null, partners);
          }
        });
      });
    });
  });
},

getByIdAsync: (id) => {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM delivery_partners WHERE id_partner = ?`;
    db.query(sql, [id], (err, results) => {
      if (err) return reject(err);
      if (results.length === 0) return resolve(null);

      const partner = results[0];

      const handleDetails = () => {
        const vehiculeSql = `
          SELECT DISTINCT v.* 
          FROM type_vehicule v
          INNER JOIN delivery_partner_vehicule pv ON v.IdVehicule = pv.vehicule_id
          WHERE pv.partner_id = ?`;

        db.query(vehiculeSql, [id], (errVehicules, vehicules) => {
          if (errVehicules) return reject(errVehicules);
          partner.vehicules = vehicules || [];

          if (partner.type_partner === "manual") {
            const livreursSql = `
              SELECT u.*, l.* 
              FROM livreurs l
              INNER JOIN users u ON u.id = l.user_id
              WHERE l.partner_id = ?`;

            db.query(livreursSql, [id], (errLivreurs, livreurs) => {
              if (errLivreurs) return reject(errLivreurs);
              partner.users = livreurs || [];
              resolve(partner);
            });
          } else {
            partner.users = [];
            resolve(partner);
          }
        });
      };

      if (partner.type_partner === "application") {
        db.query("SELECT * FROM application_partners WHERE id_partner = ?", [id], (err2, child) => {
          if (err2) return reject(err2);
          partner.details = child[0] || null;
          handleDetails();
        });
      } else if (partner.type_partner === "freelancer") {
        db.query("SELECT * FROM partner_freelancers WHERE id_partner = ?", [id], (err2, child) => {
          if (err2) return reject(err2);
          partner.details = child[0] || null;
          handleDetails();
        });
      } else if (partner.type_partner === "manual") {
        db.query("SELECT * FROM manual_partners WHERE id_partner = ?", [id], (err2, child) => {
          if (err2) return reject(err2);
          partner.details = child[0] || null;
          handleDetails();
        });
      } else {
        handleDetails();
      }
    });
  });
},
getById: async (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 1. Récupérer le partenaire principal
      const partner = await new Promise((res, rej) => {
        const sql = `SELECT * FROM delivery_partners WHERE id_partner = ?`;
        db.query(sql, [id], (err, results) => {
          if (err) return rej(err);
          if (results.length === 0) return res(null);
          res(results[0]);
        });
      });

      if (!partner) return resolve(null);

      // 2. Récupérer les détails selon le type
      let details = null;
      if (partner.type_partner === "manual") {
        details = await new Promise((res, rej) => {
          db.query("SELECT * FROM manual_partners WHERE id_partner = ?", [id], (err, rows) => {
            if (err) return rej(err);
            res(rows[0] || null);
          });
        });
      } else if (partner.type_partner === "application") {
        details = await new Promise((res, rej) => {
          db.query("SELECT * FROM application_partners WHERE id_partner = ?", [id], (err, rows) => {
            if (err) return rej(err);
            res(rows[0] || null);
          });
        });
      } else if (partner.type_partner === "freelancer") {
        details = await new Promise((res, rej) => {
          db.query("SELECT * FROM partner_freelancers WHERE id_partner = ?", [id], (err, rows) => {
            if (err) return rej(err);
            res(rows[0] || null);
          });
        });
      }
      partner.details = details;

      // 3. Récupérer les véhicules (LOGIQUE DIFFÉRENCIÉE)
      let vehicules = [];
      if (partner.type_partner === "freelancer" && partner.details?.id_vehicule) {
        vehicules = await new Promise((res, rej) => {
          const sql = `SELECT * FROM type_vehicule WHERE IdVehicule = ?`;
          db.query(sql, [partner.details.id_vehicule], (err, rows) => {
            if (err) return rej(err);
            res(rows || []);
          });
        });
      } else {
        vehicules = await new Promise((res, rej) => {
          const vehiculeSql = `
            SELECT DISTINCT v.* FROM type_vehicule v
            INNER JOIN delivery_partner_vehicule pv ON v.IdVehicule = pv.vehicule_id
            WHERE pv.partner_id = ?`;
          db.query(vehiculeSql, [id], (err, rows) => {
            if (err) return rej(err);
            res(rows || []);
          });
        });
      }
      partner.vehicules = vehicules;

      // 4. Récupérer les zones (LOGIQUE DIFFÉRENCIÉE) ✅ CORRECTION ICI
      let zones = [];
      if (partner.type_partner === "freelancer" && partner.details) {
        // Pour Freelancer, on va chercher dans la table 'livreurs' via son id_freelancer
        zones = await new Promise((res, rej) => {
          const zoneSql = `
            SELECT DISTINCT z.* FROM zones z
            INNER JOIN livreurs l ON (z.id_zone = l.id_zone_base OR z.id_zone = l.id_zone_couverte)
            WHERE l.user_id = ?`;
          db.query(zoneSql, [partner.details.id_freelancer], (err, rows) => {
            if (err) return rej(err);
            res(rows || []);
          });
        });
      } else {
        // Pour les autres, table pivot classique
        zones = await new Promise((res, rej) => {
          const zoneSql = `
            SELECT z.* FROM zones z
            INNER JOIN delivery_partner_zones dpz ON z.id_zone = dpz.zone_id
            WHERE dpz.partner_id = ?`;
          db.query(zoneSql, [id], (err, rows) => {
            if (err) return rej(err);
            res(rows || []);
          });
        });
      }
      partner.zones = zones;

      // 5. Récupérer les livreurs (Identité)
      let livreurs = [];
      if (partner.type_partner === "manual") {
        livreurs = await new Promise((res, rej) => {
          const sql = `
            SELECT u.id AS user_id, u.name, u.firstname, u.email, u.phone_number, u.image, u.city, u.country, l.*
            FROM livreurs l
            INNER JOIN users u ON u.id = l.user_id
            WHERE l.partner_id = ?`;
          db.query(sql, [id], (err, rows) => {
            if (err) return rej(err);
            res(rows || []);
          });
        });
      } else if (partner.type_partner === "freelancer" && partner.details) {
        livreurs = await new Promise((res, rej) => {
          const sql = `
            SELECT u.id AS user_id, u.name, u.firstname, u.email, u.phone_number, u.image, u.city, u.country, l.*
            FROM users u
            INNER JOIN livreurs l ON u.id = l.user_id
            WHERE u.id = ?`;
          db.query(sql, [partner.details.id_freelancer], (err, rows) => {
            if (err) return rej(err);
            res(rows || []);
          });
        });
      }
      partner.livreurs = livreurs;

      resolve(partner);
    } catch (error) {
      reject(error);
    }
  });
},

  update: (id, data, callback) => {
    const sql = `
      UPDATE delivery_partners
      SET nom_partner = ?, success_rate = ?, deadline = ?, type_partner = ?
      WHERE id_partner = ?
    `;
    db.query(sql, [data.nom_partner, data.success_rate, data.deadline, data.type_partner, id], callback);
  },

delete: (id, callback) => {
    const sql = "DELETE FROM delivery_partners WHERE id_partner = ?";
    db.query(sql, [id], (err, result) => {
      if (err) {
        console.error("❌ Erreur SQL delete:", err);
        return callback(err);
      }
      callback(null, result);
    });
  },


   addVehicules: (partnerId, vehiculeIds, callback) => {
    if (!vehiculeIds || vehiculeIds.length === 0) {
      return callback(null, []); // rien à insérer
    }

    const tasks = vehiculeIds.map(
      (vehiculeId) =>
        new Promise((resolve, reject) => {
          DeliveryPartnerVehicule.add(partnerId, vehiculeId, (err, result) => {
            if (err) return reject(err);
            resolve(result);
          });
        })
    );

    Promise.all(tasks)
      .then((results) => callback(null, results))
      .catch((err) => callback(err));
  },

  // 🔹 Mettre à jour les véhicules d’un partenaire
  updateVehicules: (partnerId, vehiculeIds, callback) => {
    DeliveryPartnerVehicule.getByPartner(partnerId, (err, currentVehicules) => {
      if (err) return callback(err);

      const currentIds = currentVehicules.map((v) => v.IdVehicule);

      const toAdd = vehiculeIds.filter((id) => !currentIds.includes(id));
      const toRemove = currentIds.filter((id) => !vehiculeIds.includes(id));

      const addTasks = toAdd.map(
        (id) =>
          new Promise((resolve, reject) => {
            DeliveryPartnerVehicule.add(partnerId, id, (err, result) => {
              if (err) return reject(err);
              resolve(result);
            });
          })
      );

      const removeTasks = toRemove.map(
        (id) =>
          new Promise((resolve, reject) => {
            DeliveryPartnerVehicule.remove(partnerId, id, (err, result) => {
              if (err) return reject(err);
              resolve(result);
            });
          })
      );

      Promise.all([...addTasks, ...removeTasks])
        .then(() => callback(null, { added: toAdd, removed: toRemove }))
        .catch((err2) => callback(err2));
    });
  },


  assignDelivery: async (partnerId, userId) => {
    return new Promise((resolve, reject) => {
      // Vérifier si le partner existe et est bien "manual"
      const sqlPartner = `SELECT * FROM delivery_partners WHERE id_partner = ? AND type_partner = 'manual' LIMIT 1`;
      db.query(sqlPartner, [partnerId], async (err, partners) => {
        if (err) return reject(err);
        if (partners.length === 0) return reject(new Error("❌ Partenaire manuel introuvable"));

        // Vérifier si l'user existe et est de rôle "delivery"
        User.findById(userId, async (errUser, users) => {
          if (errUser) return reject(errUser);
          if (!users || users.length === 0) return reject(new Error("❌ Utilisateur introuvable"));

          const user = users[0];
          if (user.role !== "delivery") return reject(new Error("⚠️ L'utilisateur doit avoir le rôle 'delivery'"));

          try {
            await Delivery.updatePartner(userId, partnerId);
            resolve({ success: true, message: "✅ Livreur assigné au partenaire manuel" });
          } catch (updateErr) {
            reject(updateErr);
          }
        });
      });
    });
  },


   getZones: (partnerId, callback) => {
    if (!partnerId) {
      return callback(new Error("❌ ID du partenaire manquant"));
    }

    const sql = `
      SELECT z.*
      FROM zones z
      INNER JOIN delivery_partner_zones dpz ON z.id_zone = dpz.zone_id
      WHERE dpz.partner_id = ?
    `;

    db.query(sql, [partnerId], (err, results) => {
      if (err) return callback(err);
      callback(null, results || []);
    });
  },

  getVehicules: (partnerId, callback) => {
    if (!partnerId) {
      return callback(new Error("❌ ID du partenaire manquant"));
    }

    const sql = `
      SELECT v.*
      FROM type_vehicule v
      INNER JOIN delivery_partner_vehicule dpv ON v.IdVehicule = dpv.vehicule_id
      WHERE dpv.partner_id = ?
    `;

    db.query(sql, [partnerId], (err, results) => {
      if (err) return callback(err);
      callback(null, results || []);
    });
  },


  // 🟩 Créer un tarif pour un partenaire
  createRate: async (req, res) => {
    try {
      const data = req.body;
      const { partnerId, zone_depart, zone_arrive, minPoids, maxPoids, minVolume, maxVolume } = data;

      if (!partnerId || !zone_depart || !zone_arrive) {
        return res.status(400).json({ message: "⚠️ Les champs partnerId, zone_depart et zone_arrive sont requis" });
      }

      // 1️⃣ Vérifier que les zones existent pour le partenaire
      const partnerZones = await new Promise((resolve, reject) => {
        DeliveryPartner.getZones(partnerId, (err, zones) => {
          if (err) reject(err);
          else resolve(zones);
        });
      });

      if (!partnerZones || partnerZones.length === 0)
        return res.status(404).json({ message: "❌ Aucune zone enregistrée pour ce partenaire" });

      // 2️⃣ Vérification de la validité géographique des zones
      const zoneDep = await validateLocation(zone_depart.country, zone_depart.city, zone_depart.address);
      const zoneArr = await validateLocation(zone_arrive.country, zone_arrive.city, zone_arrive.address);

      if (!zoneDep.success) return res.status(400).json({ message: `❌ Zone départ invalide : ${zoneDep.error}` });
      if (!zoneArr.success) return res.status(400).json({ message: `❌ Zone arrivée invalide : ${zoneArr.error}` });

      // 3️⃣ Vérifier que les zones existent parmi celles du partner
      const zoneDepartOk = partnerZones.find(z =>
        z.country.toLowerCase() === zone_depart.country.toLowerCase() &&
        z.city.toLowerCase() === zone_depart.city.toLowerCase()
      );

      const zoneArriveOk = partnerZones.find(z =>
        z.country.toLowerCase() === zone_arrive.country.toLowerCase() &&
        z.city.toLowerCase() === zone_arrive.city.toLowerCase()
      );

      if (!zoneDepartOk || !zoneArriveOk) {
        return res.status(400).json({ message: "❌ Les zones ne correspondent pas à celles du partenaire" });
      }

      // 4️⃣ Récupérer les véhicules du partenaire
      const vehicules = await new Promise((resolve, reject) => {
        DeliveryPartner.getVehicules(partnerId, (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      });

      if (!vehicules || vehicules.length === 0) {
        return res.status(400).json({ message: "❌ Ce partenaire n’a aucun véhicule enregistré" });
      }

      // 5️⃣ Vérifier compatibilité volume et poids
      const vehiculeCompatible = vehicules.find(v =>
        minPoids >= v.min_capacity &&
        maxPoids <= v.capacity &&
        minVolume >= v.min_volume &&
        maxVolume <= v.max_volume
      );

      if (!vehiculeCompatible) {
        return res.status(400).json({
          message: "❌ Aucun véhicule du partenaire ne supporte cette plage de volume ou de poids"
        });
      }

      // 6️⃣ Enregistrement du tarif
      const newRate = await DeliveryRate.create({
        ...data,
        zone_depart: zoneDepartOk.id_zone,
        zone_arrive: zoneArriveOk.id_zone
      });

      return res.status(201).json({
        message: "✅ Tarif créé avec succès",
        rate: newRate
      });

    } catch (err) {
      console.error("Erreur création tarif:", err);
      return res.status(500).json({ message: "Erreur interne du serveur", error: err.message });
    }
  },

  // 🟦 Lister les tarifs d’un partenaire
  listRates: (req, res) => {
    const { partnerId } = req.params;
    if (!partnerId) return res.status(400).json({ message: "partnerId requis" });

    DeliveryRate.getByPartner(partnerId, (err, rates) => {
      if (err) return res.status(500).json({ message: "Erreur serveur", error: err.message });
      return res.status(200).json(rates);
    });
  },

  // 🟨 Modifier un tarif
  updateRate: async (req, res) => {
    const { id } = req.params;
    const data = req.body;

    try {
      const result = await DeliveryRate.update(id, data);
      return res.status(200).json({ message: "✅ Tarif mis à jour", result });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  },

  // 🟥 Supprimer un tarif
  deleteRate: (req, res) => {
    const { id } = req.params;
    DeliveryRate.delete(id, (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      return res.status(200).json({ message: "✅ Tarif supprimé" });
    });
  },
getAllExpanded: async () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT dp.id_partner, dp.nom_partner, dp.success_rate, dp.deadline, dp.type_partner
      FROM delivery_partners dp
    `;

    db.query(sql, async (err, partners) => {
      if (err) return reject(err);
      if (partners.length === 0) return resolve([]);

      const result = [];

      for (const partner of partners) {
        try {
          // 🔹 Détails spécifiques selon le type de partenaire
          let details = null;
          if (partner.type_partner === "manual") {
            details = await new Promise((res, rej) => {
              db.query("SELECT * FROM manual_partners WHERE id_partner = ?", [partner.id_partner], (err2, rows) => {
                if (err2) return rej(err2);
                res(rows[0] || null);
              });
            });
          } else if (partner.type_partner === "freelancer") {
            details = await new Promise((res, rej) => {
              db.query("SELECT * FROM partner_freelancers WHERE id_partner = ?", [partner.id_partner], (err2, rows) => {
                if (err2) return rej(err2);
                res(rows[0] || null);
              });
            });
          } else if (partner.type_partner === "application") {
            details = await new Promise((res, rej) => {
              db.query("SELECT * FROM application_partners WHERE id_partner = ?", [partner.id_partner], (err2, rows) => {
                if (err2) return rej(err2);
                res(rows[0] || null);
              });
            });
          }

          // 🔹 Zones liées
          const zones = await new Promise((res, rej) => {
            const zoneSql = `
              SELECT z.* 
              FROM zones z
              INNER JOIN delivery_partner_zones dpz ON z.id_zone = dpz.zone_id
              WHERE dpz.partner_id = ?
            `;
            db.query(zoneSql, [partner.id_partner], (err2, rows) => {
              if (err2) return rej(err2);
              res(rows || []);
            });
          });

          // 🔹 Véhicules liés
          const vehicules = await new Promise((res, rej) => {
            const vehiculeSql = `
              SELECT v.* 
              FROM type_vehicule v
              INNER JOIN delivery_partner_vehicule dpv ON v.IdVehicule = dpv.vehicule_id
              WHERE dpv.partner_id = ?
            `;
            db.query(vehiculeSql, [partner.id_partner], (err2, rows) => {
              if (err2) return rej(err2);
              res(rows || []);
            });
          });

          // 🔹 Livreurs (uniquement si type = manual)
          let livreurs = [];
          if (partner.type_partner === "manual") {
            livreurs = await new Promise((res, rej) => {
              const livreursSql = `
                SELECT u.id AS user_id, u.name, u.firstname, u.email, u.phone_number, u.city, u.country,l.*
                FROM livreurs l
                INNER JOIN users u ON u.id = l.user_id
                WHERE l.partner_id = ?
              `;
              db.query(livreursSql, [partner.id_partner], (err2, rows) => {
                if (err2) return rej(err2);
                res(rows || []);
              });
            });
          }

          // 🔹 Construction de l’objet final
          result.push({
            ...partner,
            details,
            zones,
            vehicules,
            livreurs: livreurs.length > 0 ? livreurs : []
          });

        } catch (innerErr) {
          console.error("Erreur sur un partner:", innerErr);
        }
      }

      resolve(result);
    });
  });
},





};

export default DeliveryPartner;
