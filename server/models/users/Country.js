import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const Country = {
  // Ajouter un pays
  create: ({ name, code }, callback) => {
    const id = uuidv4();
    const sql = "INSERT INTO Country (id, name, code) VALUES (?, ?, ?)";

    if (typeof callback !== "function") {
      return new Promise((resolve, reject) => {
        db.query(sql, [id, name, code], (err, result) => {
          if (err) return reject(err);
          resolve({ id, name, code });
        });
      });
    }

    db.query(sql, [id, name, code], (err, result) => {
      if (err) return callback(err, null);
      callback(null, { id, name, code });
    });
  },
  // Modifier
update: (id, { name, code }, callback) => {
  const sql = "UPDATE Country SET name = ?, code = ? WHERE id = ?";

  if (typeof callback !== "function") {
    return new Promise((resolve, reject) => {
      db.query(sql, [name, code, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows > 0);
      });
    });
  }

  db.query(sql, [name, code, id], (err, result) => {
    if (err) return callback(err, null);
    callback(null, result.affectedRows > 0);
  });
},



  delete: (id, callback) => {
    const sql = "DELETE FROM Country WHERE id = ?";

    if (typeof callback !== "function") {
      return new Promise((resolve, reject) => {
        db.query(sql, [id], (err, result) => {
          if (err) return reject(err);
          resolve(result.affectedRows > 0);
        });
      });
    }

    db.query(sql, [id], (err, result) => {
      if (err) return callback(err, null);
      callback(null, result.affectedRows > 0);
    });
  },

  // Trouver un pays par ID
 findById: (id, callback) => {
  const sql = "SELECT id, name, code FROM Country WHERE id = ?";
  
  // Si callback n'est pas une fonction → retourne une Promise
  if (typeof callback !== "function") {
    return new Promise((resolve, reject) => {
      db.query(sql, [id], (err, rows) => {
        if (err) return reject(err);
        resolve(rows.length ? rows[0] : null);
      });
    });
  }

  db.query(sql, [id], (err, rows) => {
    if (err) return callback(err, null);
    callback(null, rows.length ? rows[0] : null);
  });
},


  // Récupérer tous les pays
  findAll: (callback) => {
    const sql = "SELECT id, name, code FROM Country ORDER BY name ASC";
    db.query(sql, (err, rows) => {
      if (err) return callback(err, null);
      callback(null, rows);
    });
  },

    // Vérifier si un pays est utilisé par au moins un user
  hasUsers: (id, callback) => {
    const findCountrySql = "SELECT name FROM Country WHERE id = ?";

    if (typeof callback !== "function") {
      return new Promise((resolve, reject) => {
        db.query(findCountrySql, [id], (err, rows) => {
          if (err) return reject(err);
          if (rows.length === 0) return resolve(false);

          const countryName = rows[0].name;
          const checkUsersSql = "SELECT COUNT(*) AS count FROM users WHERE country = ?";

          db.query(checkUsersSql, [countryName], (err, result) => {
            if (err) return reject(err);
            resolve(result[0].count > 0);
          });
        });
      });
    }

    db.query(findCountrySql, [id], (err, rows) => {
      if (err) return callback(err, null);
      if (rows.length === 0) return callback(null, false);

      const countryName = rows[0].name;
      const checkUsersSql = "SELECT COUNT(*) AS count FROM users WHERE country = ?";

      db.query(checkUsersSql, [countryName], (err, result) => {
        if (err) return callback(err, null);
        callback(null, result[0].count > 0);
      });
    });
  },
};

export default Country;
