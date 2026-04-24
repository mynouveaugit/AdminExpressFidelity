import DashboardModel from "../models/DashboardModel.js";

// ✅ FONCTION MAGIQUE : Convertit la date JS en format MySQL strict
const formatForMySQL = (dateString) => {
  const d = new Date(dateString);
  const pad = (n) => (n < 10 ? '0' + n : n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const DashboardController = {
  getSummary: async (req, res) => {
    try {
      let { startDate, endDate } = req.query;

      // Par défaut : aujourd'hui (de 00:00 à 23:59)
      if (!startDate || !endDate) {
        const today = new Date();
        startDate = new Date(today.setHours(0, 0, 0, 0)).toISOString();
        endDate = new Date(today.setHours(23, 59, 59, 999)).toISOString();
      }

      // 🚨 ON FORMATE LES DATES POUR MYSQL AVANT D'APPELER LE MODÈLE
      const mysqlStart = formatForMySQL(startDate);
      const mysqlEnd = formatForMySQL(endDate);

      const data = await DashboardModel.getStatsAndDeliveries(mysqlStart, mysqlEnd);

      res.status(200).json({ success: true, data });
    } catch (error) {
      console.error("Erreur Dashboard getSummary:", error);
      res.status(500).json({ success: false, error: "Erreur lors du chargement du tableau de bord" });
    }
  }
};

export default DashboardController;