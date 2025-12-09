import db from './db/db.js';
import { v4 as uuidv4 } from 'uuid';
import DeliveryPartner from './models/DeliveryPartnerModel.js';

const insertPapsPartner = async () => {
  const id = uuidv4();
  const name = 'Paps Api 4';
  const success_rate = 0.79;          // par exemple
  const deadline_respect = 0.68;      // par exemple

  const delivery_zones = [
    { country: 'Côte d\'Ivoire', city: null, quartier: null, prix: null },
    { country: 'Senegal', city: null, quartier: null, prix: null }
  ];

  const create_request_task = 'https://api.papslogistics.com/tasks/';
  const fetch_request_task = 'https://api.papslogistics.com/tasks/fetch/';
  const get_order_request = 'https://api.papslogistics.com/tasks/fetch-order/';
  const webhook_url = 'https://api.papslogistics.com/webhook';
   const requete_webhook = 'https://api.papslogistics.com/webhook';
   const tarif_request = 'https://api.papslogistics.com/marketplace/price-of-multiple-parcels/';
  const token= "jwt_66059161-f93a-4a76-aaf4-a28489400f05"
  const type_livraison = ['DROPOFF', 'PICKUP'];
  const type_vehicule = ['SCOOTER', 'MINIVAN', 'VAN', 'CAMION'];

  try {
    await DeliveryPartner.create(
      id,
      name,
      success_rate,
      deadline_respect,
      delivery_zones,
      create_request_task,
      fetch_request_task,
      get_order_request,
      tarif_request,
      webhook_url,
      requete_webhook,
      type_livraison,
      type_vehicule,
      token
    );

    console.log(`✅ Partenaire "${name}" ajouté avec succès`);
  } catch (err) {
    console.error('❌ Erreur lors de l’insertion du partenaire Paps Api :', err);
  } finally {
    db.end();
  }
};

insertPapsPartner();

