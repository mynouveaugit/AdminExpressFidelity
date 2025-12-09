import db from "../db/db.js";

const Category = {
  create: (data) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO categories (id, nom_categorie) VALUES (?, ?)`;
      db.query(sql, [data.id, data.nom_categorie], (err, result) => {
        if (err) return reject(err);
        resolve({ id: data.id, nom_categorie: data.nom_categorie });
      });
    });
  },

  findAll: () => {
    return new Promise((resolve, reject) => {
      db.query(`SELECT * FROM categories`, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  findById: (id) => {
    return new Promise((resolve, reject) => {
      db.query(`SELECT * FROM categories WHERE id = ? LIMIT 1`, [id], (err, results) => {
        if (err) return reject(err);
        resolve(results[0] || null);
      });
    });
  },

  findByName: (name) => {
    return new Promise((resolve, reject) => {
      db.query(`SELECT * FROM categories WHERE nom_categorie = ? LIMIT 1`, [name], (err, results) => {
        if (err) return reject(err);
        resolve(results[0] || null);
      });
    });
  },

  updateById: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE categories SET nom_categorie = ? WHERE id = ?`;
      db.query(sql, [data.nom_categorie, id], (err, result) => {
        if (err) return reject(err);
        resolve({ id, nom_categorie: data.nom_categorie });
      });
    });
  },

  deleteById: (id) => {
    return new Promise((resolve, reject) => {
      db.query(`DELETE FROM categories WHERE id = ?`, [id], (err, result) => {
        if (err) return reject(err);
        resolve({ success: true });
      });
    });
  }
};

export default Category;
