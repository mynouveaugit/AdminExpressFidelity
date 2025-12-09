import db from "../db/db.js";
import { v4 as uuidv4 } from "uuid";

const allowedStatus = ["en_attente", "valide", "echec"];

const Order = {
  create: (data, callback) => {
    const id_order = data.id_order || uuidv4();
    const statut = allowedStatus.includes(data.statut) ? data.statut : "en_attente";
    const payed = data.payed !== undefined ? !!data.payed : true;

    const sql = `INSERT INTO orders (id_order, user_id, statut, payed) VALUES (?, ?, ?, ?)`;
    db.query(sql, [id_order, data.user_id, statut, payed], (err, result) => {
      if (err) return callback(err);
      callback(null, { id_order, result });
    });
  },
  // ✅ Récupérer toutes les commandes d’un utilisateur (avec produits)
 // ✅ Récupérer toutes les commandes d’un utilisateur (avec produits)
findByUserId: (user_id, callback) => {
  const sql = `
    SELECT 
      o.id_order AS order_id,
      o.statut,
      o.payed,
      p.id AS product_id,
      p.nom_produit AS product_name,
      p.price AS product_price,
      p.category AS product_category,
      p.poids AS product_weight,
      pa.quantite AS quantity,
      (p.price * pa.quantite) AS total_price,
      (p.poids * pa.quantite) AS total_weight
    FROM orders o
    JOIN panier pa ON o.id_order = pa.order_id
    JOIN products p ON pa.product_id = p.id
    WHERE o.user_id = ?
  `;
  db.query(sql, [user_id], callback);
},


  // ✅ Récupérer toutes les commandes (admin / backoffice)
getAll: (callback) => {
  const sql = `
    SELECT 
      o.id_order AS order_id,
      o.statut,
      o.payed,

      -- Infos client
      u.id AS user_id,
      u.name AS user_name,
      u.firstname AS user_firstname,
      u.address AS user_address,
      u.city AS user_city,
      u.country AS user_country,
      u.phone_number AS user_phone,

      -- Infos produits / paniers
      pa.id_panier AS panier_id,
      pa.quantite,
      p.id AS product_id,
      p.nom_produit AS product_name,
      p.price AS product_price,
      p.category AS product_category,
      p.poids AS product_weight
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN panier pa ON o.id_order = pa.order_id
    LEFT JOIN products p ON pa.product_id = p.id
    ORDER BY o.id_order DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return callback(err);

    // ✅ Regrouper les produits par commande
    const ordersMap = {};

    results.forEach((row) => {
      if (!ordersMap[row.order_id]) {
        ordersMap[row.order_id] = {
          order_id: row.order_id,
          statut: row.statut,
          payed: row.payed,
          user: {
            id: row.user_id,
            name: row.user_name,
            firstname: row.user_firstname,
            address: row.user_address,
            city: row.user_city,
            country: row.user_country,
            phone: row.user_phone,
          },
          products: [],
        };
      }

      if (row.product_id) {
        ordersMap[row.order_id].products.push({
          panier_id: row.panier_id,
          product_id: row.product_id,
          product_name: row.product_name,
          product_price: row.product_price,
          product_category: row.product_category,
          product_weight: row.product_weight,
          quantity: row.quantite,
          total_price: row.product_price * row.quantite,
          total_weight: row.product_weight * row.quantite,
        });
      }
    });

    callback(null, Object.values(ordersMap));
  });
},


  // ✅ Récupérer une commande par ID
getById: (id) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        o.id_order AS order_id,
        o.statut AS status,
        o.payed,
        pa.quantite,
        p.id AS product_id,
        p.nom_produit AS product_name,
        p.price AS product_price,
        p.category AS product_category,
        p.poids AS product_weight,
        (p.price * pa.quantite) AS total_price,
        (p.poids * pa.quantite) AS total_weight,
        u.id AS client_id,
        u.name AS client_name,
        u.firstname AS client_firstname,
        u.phone_number AS client_contact,
        u.email AS client_email,
        u.address AS client_address,
        u.city AS client_city,
        u.country AS client_country,
        s.id AS seller_id,
        s.name AS seller_name,
        s.firstname AS seller_firstname,
        s.email AS seller_email,
        s.phone_number AS seller_phone
      FROM orders o
      JOIN panier pa ON o.id_order = pa.order_id
      JOIN products p ON pa.product_id = p.id
      JOIN users u ON o.user_id = u.id       -- client
      JOIN users s ON p.seller_id = s.id     -- vendeur
      WHERE o.id_order = ?
    `;
    db.query(sql, [id], (err, results) => {
      if (err) return reject(err);
      if (results.length === 0) return resolve(null);
      resolve(results);
    });
  });
},


  // ✅ Récupérer les produits d’une commande
  getProductsByOrderId: (orderId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          pa.order_id,
          pa.quantite,
          p.id AS product_id,
          p.nom_produit AS product_name,
          p.price AS product_price,
          p.description AS description,
          p.category AS product_category,
          p.poids AS product_weight,
          (p.price * pa.quantite) AS total_price,
          (p.poids * pa.quantite) AS total_weight
        FROM panier pa
        JOIN products p ON pa.product_id = p.id
        WHERE pa.order_id = ?
      `;
      db.query(sql, [orderId], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // ✅ Récupérer les vendeurs liés à une commande
  getSellersByOrderId: (orderId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT DISTINCT 
          s.id AS seller_id,
          s.name AS seller_name,
          s.firstname AS seller_firstname,
          s.email AS seller_email,
          s.phone_number AS seller_number,
          s.address AS seller_address,
          s.city AS seller_city,
          s.country AS seller_country
        FROM panier pa
        JOIN products p ON pa.product_id = p.id
        JOIN users s ON p.seller_id = s.id
        WHERE pa.order_id = ?
      `;
      db.query(sql, [orderId], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // ✅ Mettre à jour le statut
  updateStatus: (order_id, status, callback) => {
    db.query('UPDATE orders SET status = ? WHERE id = ?', [status, order_id], callback);
  },

  // ✅ Supprimer une commande
  deleteById: (id, callback) => {
    db.query('DELETE FROM orders WHERE id = ?', [id], callback);
  },

  // ✅ Récupérer toutes les commandes validées et payées
getValidatedAndPayedOrdersWithDetails: () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        o.id_order AS order_id,
        o.statut,
        o.payed,
        pa.quantite,
        p.id AS product_id,
        p.nom_produit AS product_name,
        p.price AS product_price,
        p.category,
        p.poids,
        c.id AS client_id,
        c.name AS client_name,
        c.email AS client_email,
        c.address AS client_address,
        c.city AS client_city,
        c.country AS client_country,
        s.id AS seller_id,
        s.name AS seller_name,
        s.email AS seller_email,
        s.address AS seller_address,
        s.city AS seller_city,
        s.country AS seller_country
      FROM orders o
      JOIN panier pa ON o.id_order = pa.order_id
      JOIN products p ON pa.product_id = p.id
      JOIN users c ON o.user_id = c.id       -- client
      JOIN users s ON p.seller_id = s.id     -- vendeur
      WHERE o.statut = 'valide' AND o.payed = true
    `;
    db.query(sql, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
}


};



export default Order;
