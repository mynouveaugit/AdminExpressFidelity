import db from '../db/db.js';
import { v4 as uuidv4 } from 'uuid';

const DeliveryRequest = {
  create: (
    id,
    partnerId,
    partnerName,
    orderId,
    clientAddress,
    clientCity,
    clientCountry,
    products,
    taskId,
    tarif,
    delais
  ) => {
    return new Promise((resolve, reject) => {
     const sql = `
  INSERT INTO delivery_requests 
  (id, partner_id, partner_name, order_id, client_address, client_city, client_country, 
   products, task_id, tarif, delais, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_cours')
`;

db.query(
  sql,
  [
    id,
    partnerId,
    partnerName,
    orderId,
    clientAddress,
    clientCity,
    clientCountry,
    JSON.stringify(products),
    taskId,   // correspond à task_id
    tarif,
    delais
  ],
  (err, result) => {
    if (err) return reject(err);
    resolve({ id, ...result });
  }
);
    });
  },

  updateStatus: (id, status) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE delivery_requests SET status = ? WHERE id = ?`;
      db.query(sql, [status, id], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  getById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM delivery_requests WHERE id = ?`;
      db.query(sql, [id], (err, results) => {
        if (err) return reject(err);
        const result = results[0] || null;
        if (result && result.products) {
          result.products = JSON.parse(result.products);
        }
        resolve(result);
      });
    });
  },

  findByOrderIdAndStatus: (orderId, statuses) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM delivery_requests 
        WHERE order_id = ? AND status IN (?)
        LIMIT 1
      `;
      db.query(sql, [orderId, statuses], (err, results) => {
        if (err) return reject(err);
        const result = results[0] || null;
        if (result && result.products) {
          result.products = JSON.parse(result.products);
        }
        resolve(result);
      });
    });
  },

  findAllByOrderId: (orderId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          dr.id,
          dr.status,
          dr.order_id,
          dr.client_address,
          dr.client_city,
          dr.client_country,
          dr.products,
          dr.partner_id,
          dr.partner_name,
          dr.taskId,
          dr.tarif,
          dr.delais
        FROM delivery_requests dr
        WHERE dr.order_id = ?
      `;
      db.query(sql, [orderId], (err, results) => {
        if (err) return reject(err);
        results.forEach(r => {
          if (r.products) r.products = JSON.parse(r.products);
        });
        resolve(results);
      });
    });
  },

  findAllByPartnerId: (partnerId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          dr.id,
          dr.status,
          dr.order_id,
          dr.client_address,
          dr.client_city,
          dr.client_country,
          dr.products,
          dr.partner_id,
          dr.partner_name,
          dr.taskId,
          dr.tarif,
          dr.delais
        FROM delivery_requests dr
        WHERE dr.partner_id = ?
      `;
      db.query(sql, [partnerId], (err, results) => {
        if (err) return reject(err);
        results.forEach(r => {
          if (r.products) r.products = JSON.parse(r.products);
        });
        resolve(results);
      });
    });
  },

  findAll: () => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM delivery_requests`;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        results.forEach(r => {
          if (r.products) r.products = JSON.parse(r.products);
        });
        resolve(results);
      });
    });
  },

  getPartnersInRequests: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT DISTINCT 
          dp.id, 
          dp.name, 
          dp.success_rate, 
          dp.deadline_respect
        FROM delivery_requests dr
        JOIN delivery_partners dp ON dr.partner_id = dp.id
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },
};

export default DeliveryRequest;
