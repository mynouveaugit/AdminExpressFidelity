import db from '../../db/db.js';

const Manager = {
  async create(data) {
    return new Promise((resolve, reject) => {
      db.query('INSERT INTO managers (user_id) VALUES (?)', [data.user_id], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  },

  findByUserId: (user_id, callback) => {
    db.query('SELECT * FROM managers WHERE user_id = ?', [user_id], callback);
  },


    // models/users/sellerModel.js
  updateByUserId: async (user_id, data) => {
    return new Promise((resolve, reject) => {
      const fields = [];
      const values = [];
      Object.keys(data).forEach((key) => {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      });
  
      if (fields.length === 0) return resolve(null);
  
      const sql = `UPDATE managers SET ${fields.join(", ")} WHERE user_id = ?`;
      db.query(sql, [...values, user_id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },
  
};

export default Manager;
