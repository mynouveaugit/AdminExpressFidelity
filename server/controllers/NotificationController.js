import Notification from '../models/NotificationModel.js';

const NotificationController = {
  getAll: async (req, res) => {
    try {
      const notifications = await Notification.getAll();
      res.json(notifications);
    } catch (error) {
      console.error("Erreur lors de la récupération des notifications :", error);
      res.status(500).json({ error: "Erreur serveur." });
    }
  },
  getById: async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.getById(id);

    if (!notification) {
      return res.status(404).json({ error: "Notification non trouvée." });
    }

    res.json(notification);
  } catch (error) {
    console.error("Erreur lors de la récupération de la notification :", error);
    res.status(500).json({ error: "Erreur serveur." });
  }
}

};

export default NotificationController;
