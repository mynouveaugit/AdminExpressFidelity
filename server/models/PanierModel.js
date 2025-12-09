import db from "../db/db.js";
import { v4 as uuidv4 } from "uuid";

/**
 * panier table columns:
 * - id_panier VARCHAR PK
 * - order_id VARCHAR (FK -> orders.id_order)
 * - product_id VARCHAR (FK -> products.id)
 * - quantite INT
 */

const Panier = {
  create: (data, callback) => {
    const id_panier = data.id_panier || uuidv4();
    const sql = `INSERT INTO panier (id_panier, order_id, product_id, quantite) VALUES (?, ?, ?, ?)`;
    db.query(sql, [id_panier, data.order_id, data.product_id, data.quantite], callback);
  },

  /**
   * Insert multiple panier rows en une seule query (bulk insert).
   * items: [{ order_id, product_id, quantite, id_panier? }, ...]
   */
  createMany: (items, callback) => {
    if (!items || items.length === 0) return callback(null, { affectedRows: 0 });

    const values = items.map(i => [
      i.id_panier || uuidv4(),
      i.order_id,
      i.product_id,
      i.quantite
    ]);

    const sql = `INSERT INTO panier (id_panier, order_id, product_id, quantite) VALUES ?`;
    db.query(sql, [values], callback); // mysql accepts array-of-arrays with VALUES ?
  },

  getByOrderId: (order_id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT pa.*, 
               p.nom_produit AS product_name, 
               p.price AS product_price, 
               p.category AS product_category
        FROM panier pa
        JOIN products p ON pa.product_id = p.id
        WHERE pa.order_id = ?
      `;
      db.query(sql, [order_id], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },
    getFullDetailsById: (itemId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          pa.id AS panier_id,
          pa.quantite,
          o.id AS order_id,
          o.status,
          o.payed,
          
          -- Client
          u.id AS client_id,
          u.name AS client_name,
          u.email AS client_email,
          u.address AS client_address,
          u.city AS client_city,
          u.country AS client_country,

          -- Produit
          p.id AS product_id,
          p.nom_produit AS product_name,
          p.price AS product_price,
          p.category AS product_category,
          p.description AS product_description,
          p.poids AS product_weight,

          -- Vendeur
          s.id AS seller_id,
          s.name AS seller_name,
          s.email AS seller_email,
          s.address AS seller_address,
          s.city AS seller_city,
          s.country AS seller_country

        FROM panier pa
        JOIN orders o ON pa.order_id = o.id
        JOIN users u ON o.user_id = u.id
        JOIN products p ON pa.product_id = p.id
        JOIN users s ON p.seller_id = s.id
        WHERE pa.id = ?
      `;
      db.query(sql, [itemId], (err, results) => {
        if (err) return reject(err);
        resolve(results[0] || null);
      });
    });
  },

  deleteById: (id, callback) => {
    db.query(`DELETE FROM panier WHERE id_panier = ?`, [id], callback);
  },

 
};

export default Panier;

