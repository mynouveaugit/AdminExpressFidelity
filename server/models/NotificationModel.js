import db from '../db/db.js';
import { v4 as uuidv4 } from 'uuid';

const Notification = {

  create: (deliveryRequestId, newStatus, message, partner_id) => {
    return new Promise((resolve, reject) => {
      const id = uuidv4();
      const createdAt = new Date();

      const sql = `
        INSERT INTO notifications (id, delivery_request_id, new_status, partner_id, message, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      db.query(sql, [id, deliveryRequestId, newStatus, partner_id, message, createdAt], (err, result) => {
        if (err) return reject(err);
        resolve({ id, deliveryRequestId, newStatus, partner_id, message, createdAt });
      });
    });
  },
  getAll: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT id, delivery_request_id, new_status, message,partner_id, created_at
        FROM notifications
        ORDER BY created_at DESC
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },
  getById: (id) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT id, delivery_request_id, new_status, message, partner_id,created_at
      FROM notifications
      WHERE id = ?
    `;
    db.query(sql, [id], (err, results) => {
      if (err) return reject(err);
      if (results.length === 0) return resolve(null);
      resolve(results[0]);
    });
  });
},


};

export default Notification;
