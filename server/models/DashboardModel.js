import db from '../db/db.js';

const DashboardModel = {
  getStatsAndDeliveries: (startDate, endDate) => {
    return new Promise((resolve, reject) => {
      // 1. Statistiques des livraisons de la période (basé sur votre Enum)
      const statsQuery = `
        SELECT 
          SUM(CASE WHEN statut = 'delivered' THEN 1 ELSE 0 END) as delivered,
          SUM(CASE WHEN statut IN ('pending', 'accepted', 'picked_up') THEN 1 ELSE 0 END) as inProgress,
          SUM(CASE WHEN statut IN ('failed', 'cancelled', 'refused') THEN 1 ELSE 0 END) as failed,
          SUM(CASE WHEN statut = 'delivered' THEN tarif ELSE 0 END) as revenue
        FROM task_delivery
        WHERE created_at BETWEEN ? AND ?
      `;

      // 2. Utilisateurs actifs (Indépendant des dates, on prend le total actuel)
      const usersQuery = `
        SELECT 
          SUM(CASE WHEN role = 'seller' AND status = 'active' THEN 1 ELSE 0 END) as activeSellers,
          SUM(CASE WHEN role = 'delivery' AND status = 'active' THEN 1 ELSE 0 END) as activeDrivers
        FROM users
      `;

      // 3. Liste des livraisons (Jointures correctes vers users et sellers)
      const deliveriesQuery = `
        SELECT 
          t.*,
          s.firstname as seller_firstname, 
          s.name as seller_lastname, 
          s.phone_number as seller_phone,
          s_details.store_name,
          d.firstname as delivery_firstname, 
          d.name as delivery_lastname, 
          d.phone_number as delivery_phone
        FROM task_delivery t
        LEFT JOIN users s ON t.id_pickup = s.id
        LEFT JOIN sellers s_details ON s.id = s_details.user_id
        LEFT JOIN users d ON t.id_delivery = d.id
        WHERE t.created_at BETWEEN ? AND ?
        ORDER BY t.created_at DESC
      `;

      db.query(statsQuery, [startDate, endDate], (err, statsResult) => {
        if (err) return reject(err);
        
        db.query(usersQuery, (err, usersResult) => {
          if (err) return reject(err);

          db.query(deliveriesQuery, [startDate, endDate], (err, deliveriesResult) => {
            if (err) return reject(err);

            // Calculs finaux pour le front
            const stats = {
              ...statsResult[0],
              ...usersResult[0],
              revenue: statsResult[0].revenue || 0,
              commission: (statsResult[0].revenue || 0) * 0.20 // 20% de commission
            };

            // Parse le JSON des produits si nécessaire
            const formattedDeliveries = deliveriesResult.map(task => {
              if (task.products) {
                try { task.products = JSON.parse(task.products); } 
                catch (e) { task.products = []; }
              }
              return task;
            });

            resolve({ stats, deliveries: formattedDeliveries });
          });
        });
      });
    });
  }
};

export default DashboardModel;