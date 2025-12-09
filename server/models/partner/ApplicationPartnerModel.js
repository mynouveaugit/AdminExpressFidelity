import db from "../../db/db.js";
import { v4 as uuidv4 } from "uuid";

const ApplicationPartner = {
  create: (data, callback) => {
    const id_application = uuidv4();
    const sql = `
      INSERT INTO application_partners
      (id_application, id_partner, create_request_task, fetch_request_task, get_order_request, tarif_request, webhook_url, requete_webhook, token)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [
      id_application,
      data.id_partner,
      data.create_request_task,
      data.fetch_request_task,
      data.get_order_request,
      data.tarif_request,
      data.webhook_url,
      data.requete_webhook,
      data.token
    ], (err) => {
      if (err) return callback(err);
      callback(null, { id_application, ...data });
    });
  },

  getByPartnerId: (id_partner, callback) => {
    db.query("SELECT * FROM application_partners WHERE id_partner = ?", [id_partner], (err, results) => {
      if (err) return callback(err);
      callback(null, results[0] || null);
    });
  },

  delete: (id_application, callback) => {
    db.query("DELETE FROM application_partners WHERE id_application = ?", [id_application], callback);
  }
};

export default ApplicationPartner;
