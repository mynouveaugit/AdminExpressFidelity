import db from '../../db/db.js';

const Seller = {
async create(data) {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO sellers 
        (user_id, store_name, type_boutique, ramassage, indication_ramassage) 
        VALUES (?, ?, ?, ?, ?)
      `;
      db.query(sql, [
        data.user_id, 
        data.store_name,
        data.type_boutique || null,
        data.ramassage || 0, // 0 = Non, 1 = Oui
        data.indication_ramassage || null
      ], (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  },

  findByUserId: (user_id, callback) => {
    db.query('SELECT * FROM sellers WHERE user_id = ?', [user_id], callback);
  },


  // models/users/sellerModel.js
// models/users/sellerModel.js
updateByUserId: async (user_id, data) => {
    return new Promise((resolve, reject) => {
      const fields = [];
      const values = [];
      
      // 🛡️ Whitelist pour les vendeurs
      const allowed = ['store_name', 'type_boutique', 'ramassage', 'indication_ramassage'];

      Object.keys(data).forEach((key) => {
        if (allowed.includes(key) && data[key] !== undefined && data[key] !== null) {
          fields.push(`${key} = ?`);
          values.push(data[key]);
        }
      });

      if (fields.length === 0) return resolve(null);

      const sql = `UPDATE sellers SET ${fields.join(", ")} WHERE user_id = ?`;
      db.query(sql, [...values, user_id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

};

export default Seller;
