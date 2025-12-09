import DeliveryRequest from '../models/DeliveryRequestModel.js';
import Notification from '../models/NotificationModel.js';
import { io } from '../index.js'; // 🔁 Tu dois exporter `io` de ton serveur
let previousRequests = [];

const getStatusMessage = (status) => {
  switch (status) {
    case 'en_cours': return "La demande a été prise en charge.";
    case 'livré': return "La commande a été livrée.";
    case 'echec': return "La livraison a échoué.";
    default: return "Statut mis à jour.";
  }
};

const compareAndEmit = async () => {

 
  try {
    const currentRequests = await DeliveryRequest.findAll();

     

    if (currentRequests.length !== previousRequests.length) {
        
      previousRequests = currentRequests;
      io.emit("deliveryListChanged", currentRequests);
      return;
    }
    
    for (let i = 0; i < currentRequests.length; i++) {
        
      const current = currentRequests[i];
      const previous = previousRequests[i];

      if (current.id === previous.id && current.status !== previous.status) {
        // 🎯 Nouveau statut détecté
        const message = getStatusMessage(current.status);

        await Notification.create(current.id, current.status, message,current.partner_id);

        io.emit("deliveryStatusUpdated", {
          requestId: current.id,
          newStatus: current.status,
          message,
        });
      }
    }

    // Met à jour pour la prochaine comparaison
    previousRequests = currentRequests;

  } catch (err) {
    console.error("Erreur dans la surveillance des statuts :", err);
  }
};

export const startWatcher = () => {
  setInterval(compareAndEmit, 2000); // toutes les 10s
};
