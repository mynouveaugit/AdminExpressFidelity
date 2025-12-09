// models/Mission.js
import db from "../db/db.js";

const Mission = {
  /**
   * 🔹 Crée une nouvelle mission
   */
  create: (id_mission, id_task_delivery, id_livreur, instruction, callback) => {
    const sql = `
      INSERT INTO mission (id_mission, id_task_delivery, id_livreur, instruction)
      VALUES (?, ?, ?, ?)
    `;
    db.query(sql, [id_mission, id_task_delivery, id_livreur, instruction], callback);
  },

  /**
   * 🔹 Récupère toutes les missions
   */
  getAll: (callback) => {
    const sql = "SELECT * FROM mission";
    db.query(sql, callback);
  },

  /**
   * 🔹 Récupère les missions liées à une tâche
   */
  getByTaskId: (taskId, callback) => {
    const sql = "SELECT * FROM mission WHERE id_task_delivery = ?";
    db.query(sql, [taskId], callback);
  },

  /**
   * 🔹 Supprime une mission
   */
  deleteById: (missionId, callback) => {
    const sql = "DELETE FROM mission WHERE id_mission = ?";
    db.query(sql, [missionId], callback);
  },
   findByLivreurId: (livreurId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT m.*, td.statut AS task_delivery_status
        FROM mission m
        LEFT JOIN task_delivery td ON m.id_task_delivery = td.id_task_delivery
        WHERE m.id_livreur = ?
      `;
      db.query(sql, [livreurId], (err, results) => {
        if (err) return reject(err);
        resolve(results || []);
      });
    });
  }
};

export default Mission;




