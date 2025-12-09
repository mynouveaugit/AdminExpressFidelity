
/*
import DeliveryPartner from '../models/DeliveryPartnerModel.js';

const DeliveryPartnerController = {
  getAll: async (req, res) => {
    try {
      const partners = await DeliveryPartner.getAll();
      res.json(partners);
    } catch (error) {
      console.error('Erreur lors de la récupération des partenaires livreurs:', error);
      res.status(500).json({ error: 'Erreur serveur lors de la récupération des partenaires' });
    }
  },

  getOne: async (req, res) => {
    try {
      const { id } = req.params;
      const partner = await DeliveryPartner.getById(id);
      if (!partner) {
        return res.status(404).json({ error: 'Partenaire non trouvé' });
      }
      res.json(partner);
    } catch (error) {
      console.error('Erreur lors de la récupération du partenaire livreur:', error);
      res.status(500).json({ error: 'Erreur serveur lors de la récupération du partenaire' });
    }
  },

  demande: async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifie si le partenaire existe
    const partner = await DeliveryPartner.getById(id);
    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouvé' });
    }

    // Statut aléatoire
    const status = Math.random() < 0.5 ? 'accept' : 'inaccept';

    console.log(status)

    // Délai aléatoire entre 2 et 5 secondes
const delay = Math.floor(Math.random() * (5000 - 1000 + 1)) + 1000;

    // Attente
    setTimeout(() => {
      const message = `La demande est ${status === 'accept' ? 'acceptée' : 'refusée'} par le partner : ${id}`;
      res.json({ id, status, message });
    }, delay);

  } catch (error) {
    console.error('Erreur lors du traitement de la demande :', error);
    res.status(500).json({ error: 'Erreur serveur lors du traitement de la demande' });
  }
},

};

export default DeliveryPartnerController;


*/
