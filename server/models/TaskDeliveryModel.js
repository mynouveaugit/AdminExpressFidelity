import db from '../db/db.js';
import { v4 as uuidv4 } from 'uuid';

const TaskDelivery = {
 create: (
  taskId,
  nomClient,
  prenomClient,
  telephoneClient,
  adresseClient,
  adressePickup,
  contactPickup,
  adresseLivraison,
  poids,
  typeColis,
  montant,
  modePaiement,
  modeLivraison,
  nomPartner,
  idPartner,
  tarif,
  delai,
  cleTachePartner,
  typeDelivery,
  products,
  reference,
  hours,
  date
) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO task_delivery (
        id_task_delivery, nom_client, prenom_client, telephone_client, adresse_client,
        adresse_pickup, contact_pickup, adresse_livraison, poids, type_colis,
        montant, mode_paiement, mode_livraison, statut,
        nom_partner, id_partner, tarif, delai, cle_tache_partner,
        type_delivery, products, reference, hours, date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'waiting', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        taskId,
        nomClient,
        prenomClient,
        telephoneClient,
        adresseClient,
        adressePickup,
        contactPickup || null,
        adresseLivraison,
        poids || 0,
        typeColis || "standard",
        montant || 0,
        modePaiement || "home",
        modeLivraison || "home",
        nomPartner || null,
        idPartner || null,
        tarif || 0,
        delai || null,
        cleTachePartner || uuidv4(),
        typeDelivery || "application",
        JSON.stringify(products) || "[]",
        reference || uuidv4(),
        hours || null,
        date || null,
      ],
      (err, result) => {
        if (err) return reject(err);
        resolve({
          id_task_delivery: taskId,
          statut: "waiting",
          reference,
        });
      }
    );
  });
},


  updateStatus: (id_task_delivery, statut) => new Promise((resolve, reject) => {
    const sql = `UPDATE task_delivery SET statut = ? WHERE id_task_delivery = ?`;
    db.query(sql, [statut, id_task_delivery], (err, result) => err ? reject(err) : resolve(result));
  }),

  getById: (id_task_delivery) => new Promise((resolve, reject) => {
    const sql = `SELECT * FROM task_delivery WHERE id_task_delivery = ?`;
    db.query(sql, [id_task_delivery], (err, results) => {
      if (err) return reject(err);
      const result = results[0] || null;
      if (result && result.products) result.products = JSON.parse(result.products);
      resolve(result);
    });
  }),

  delete: (id_task_delivery) => new Promise((resolve, reject) => {
    const sql = `DELETE FROM task_delivery WHERE id_task_delivery = ?`;
    db.query(sql, [id_task_delivery], (err, result) => err ? reject(err) : resolve(result));
  }),

  getAll: () => new Promise((resolve, reject) => {
    const sql = `SELECT * FROM task_delivery ORDER BY created_at DESC`;
    db.query(sql, (err, results) => {
      if (err) return reject(err);
      results.forEach(r => { if (r.products) r.products = JSON.parse(r.products); });
      resolve(results);
    });
  }),

  findWaitingByPartnerId: (partnerId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM task_delivery
        WHERE id_partner = ? AND statut = 'waiting'
        LIMIT 1
      `;
      db.query(sql, [partnerId], (err, results) => {
        if (err) return reject(err);
        resolve(results[0] || null);
      });
    });
  },

checkExistingTaskByReference: (reference) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT statut 
      FROM task_delivery 
      WHERE reference = ? 
        AND (statut = 'waiting' OR statut = 'success')
      LIMIT 1
    `;
    db.query(sql, [reference], (err, results) => {
      if (err) return reject(err);
      resolve(results[0] || null);
    });
  });
},



};

export default TaskDelivery;
