import db from "../db/db.js";

const Product = {
  /**
   * Crée un produit
   */
 create: (data, callback) => {
    const sql = `
      INSERT INTO products 
      (id, nom_produit, category, price, image, description, poids, seller_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      data.id || uuidv4(), // ⚡️ Générer un UUID si pas fourni
      data.nom_produit,
      data.category,
      data.price,
      data.image,
      data.description,
      data.poids || null,
      data.seller_id
    ], callback);
  },
  /**
   * Récupère tous les produits avec infos vendeur
   */
  findAll: (callback) => {
    const sql = `
      SELECT p.*, u.id as seller_id, u.name as seller_name, u.firstname as seller_firstname,
             u.email as seller_email, u.phone_number as seller_phone, u.role as seller_role
      FROM products p
      JOIN users u ON p.seller_id = u.id
    `;
    db.query(sql, callback);
  },

  /**
   * Récupère un produit avec infos vendeur
   */
  findById: (id, callback) => {
    const sql = `
      SELECT p.*, u.id as seller_id, u.name as seller_name, u.firstname as seller_firstname,
             u.email as seller_email, u.phone_number as seller_phone, u.role as seller_role
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.id = ? LIMIT 1
    `;
    db.query(sql, [id], callback);
  },

  /**
   * Met à jour un produit
   */
  updateById: (id, data, callback) => {
    const fields = [];
    const values = [];

    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null && data[key] !== "") {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    });

    if (fields.length === 0) return callback(null, { message: "Aucune donnée à mettre à jour" });

    const sql = `UPDATE products SET ${fields.join(", ")} WHERE id = ?`;
    db.query(sql, [...values, id], callback);
  },

  /**
   * Supprime un produit
   */
  deleteById: (id, callback) => {
    db.query(`DELETE FROM products WHERE id = ?`, [id], callback);
  },

  /**
   * Récupère les produits par nom de catégorie
   */
  findByCategory: (categoryName, callback) => {
    const sql = `
      SELECT p.*, u.id as seller_id, u.name as seller_name, u.firstname as seller_firstname
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.category = ?
    `;
    db.query(sql, [categoryName], callback);
  },

  /**
   * Récupère les produits d’un vendeur
   */
  findBySellerId: (sellerId, callback) => {
    const sql = `
      SELECT p.*, u.id as seller_id, u.name as seller_name, u.firstname as seller_firstname
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.seller_id = ?
    `;
    db.query(sql, [sellerId], callback);
  }
};

export default Product;
