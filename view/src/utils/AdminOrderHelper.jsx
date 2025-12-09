import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaArrowLeft } from 'react-icons/fa';




export const columns = [
    {
        name: "N°",
        selector: (row) => row.sno,
        width: "4rem",
    },

    {
        name: "Client",
        selector: (row) => row.user_name,
        width: "10rem",
    },
    {
        name: "Quantité",
        selector: (row) => row.quantity,
        width: "6rem",
    },
    {
        name: "Prix Total",
        selector: (row) => row.total_price,
        width: "8rem",
    },
       {
        name: "addresse",
        selector: (row) => row.user_address,
        width: "8rem",
    },
          {
        name: "Cité",
        selector: (row) => row.city_address,
        width: "8rem",
    },
  {        name: "Pays",
        selector: (row) => row.country_address,
        width: "6rem",
  },
    {
        name: "Poids Total",
        selector: (row) => row.total_weight,
        width: "5rem",
    },
    {
        name: "Statut",
        selector: (row) => row.statut,
        width: "7rem",
    },
    {
        name: "Action",
        selector: (row) => row.action,
        center: true,
    },
];




export const OrderButtons = ({ order, refreshOrders }) => {
  const navigate = useNavigate ();

  const [showPickupModal, setShowPickupModal] = useState(false);



   const handleView = () => {
    navigate(`/admin-dashboard/commande/${order.id}`, { state: { order } });
  };
const handleAssignLivreur = async () => {
 setShowPickupModal(true); // ✅ au lieu d’appeler directement l’API
  /*
  try {
    const response = await axios.post('http://localhost:3000/api/requestpartner/create', {
      orderId: order.id,
      point_pickup: {
        nom: "Boutique Amagana",
        prenom: "Aliou",
        contact: "+221770000000",
        address: "Dakar-Plateau, Dakar, Sénégal",
        city: "Dakar",
        country: "Senegal"
      },
      date: "2026-08-27",        // ou laisse vide pour demain
      heure: "10:30",            // ou laisse vide pour 09:00
      typeVehicule: "SCOOTER",
      infoSupple: "Fragile, manipuler avec soin",
      referenceColis: "CMD-20250821-001",
      typeTache: "pickup",
      description: "Livraison de produits alimentaires",
      entreprise:''
    });

    alert('✅ Demande envoyée. Partenaire : ' + response.data.partner.name);
  } catch (error) {

      alert(`ℹ️ ${error.response.data.message}`);

  }*/
};




  const handleViewRequest = async () => {
    try {
     
      const response = await axios.get(`http://localhost:3000/api/requestpartner/by-order/${order.id}`);
      const request = response.data;
      console.log('Request:', request);
      if (request) {
        navigate(`/admin-dashboard/${order.id}/livraison`);
      } else {
        alert('Aucune demande de livraison trouvée pour cette commande.');
      }
    } catch (err) {
  
      alert(`Erreur : ${err.response.data.message}`);

  }
  };

  return (
    <div className="flex flex-row space-x-1">
      <button
        className="px-2 py-1 bg-sky-600 text-white text-xs rounded"
        onClick={handleView}
      >
        Voir
      </button>


      <button
        className="px-2 py-1 bg-green-600 text-white text-xs rounded"
        onClick={handleAssignLivreur}
      >
        Choisir Livreur
      </button>

      <button
        className="px-2 py-1 bg-yellow-600 text-white text-xs rounded"
        onClick={handleViewRequest}
      >
        Livraison
      </button>

         {showPickupModal && (
        <PickupModal order={order} onClose={() => setShowPickupModal(false)} />
      )}
    </div>
  );
};
const PickupModal = ({ order, onClose }) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Charger les utilisateurs (agency ou seller)
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/users");
        const allUsers = response.data.Users;

        // on garde seulement les sellers et agencies
        const filtered = allUsers.filter(u => 
          u.role === "seller" || u.role === "agency"
        );

        setUsers(filtered);
      } catch (err) {
        console.error("Erreur récupération users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // ✅ Lorsqu’on choisit un user
  const handleSelectUser = (u) => {
 const point_pickup = {
  id: u.id,           // Ajoute cette ligne !
  nom: u.name,
  prenom: u.firstname,
  contact: u.phone_number,
  address: u.address,
  city: u.city,
  country: u.country,
};


    navigate(`/admin-dashboard/commande/${order.id}/pickup-details`, {
      state: { order, point_pickup }
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white w-3/4 max-w-3xl rounded-lg shadow-lg p-6 flex flex-col max-h-[80vh]">
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Sélectionner un utilisateur Pickup</h2>
          <button className="text-red-600 font-bold" onClick={onClose}>X</button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3">
          {loading ? (
            <p>Chargement...</p>
          ) : users.length === 0 ? (
            <p className="text-gray-500 text-center">Aucun utilisateur trouvé</p>
          ) : (
            users.map((u) => (
              <div key={u.id} className="border p-3 rounded flex justify-between items-center">
                <div>
                  <p className="font-bold">{u.name} {u.firstname}</p>
                  <p className="text-sm">{u.phone_number}</p>
                  <p className="text-sm">{u.address}</p>
                  <p className="text-xs italic text-gray-500">{u.role}</p>
                </div>
                <button 
                  className="bg-green-600 text-white px-3 py-1 rounded text-sm"
                  onClick={() => handleSelectUser(u)}
                >
                  Sélectionner
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};



const PickupDetailsForm = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { order, point_pickup } = state || {};
 console.log('Order:', order)
  const [vehicules, setVehicules] = useState([]);
const [agents, setAgents] = useState([]);
const [receptorId, setReceptorId] = useState(""); // id de l'agent récepteur
  const [formData, setFormData] = useState({
    date: "",
    heure: "",
    infoSupple: "",
    referenceColis: `${order?.order_id
 || ""}`,
    typeTache: "pickup",
    entreprise: "",
    modeLivraison: "agency",
    modePaiement: "mobilemoney",
    typeColis: "standard",
    fragile: false // ✅ nouveau champ
  });

  useEffect(() => {
  const fetchAgents = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/users");
      const allUsers = response.data.Users;
      // filtrer uniquement les agences
      const filteredAgents = allUsers.filter(u => u.role === "agency");
      setAgents(filteredAgents);
    } catch (err) {
      console.error("Erreur récupération agents:", err);
    }
  };
  fetchAgents();
}, []);

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    // Validation rapide
    if (!formData.date || !formData.heure) {
      alert("Veuillez remplir tous les champs obligatoires (date, heure).");
      return;
    }


    const payload = {
  reference: order.order_id,
  pickupId: point_pickup.id,
  date: formData.date,
  heure: formData.heure,
  infoSupple: formData.infoSupple,
  referenceColis: formData.referenceColis,
  typeTache: formData.typeTache,
  entreprise: formData.entreprise,
  modeLivraison: formData.modeLivraison,
  modePaiement: formData.modePaiement,
  typeColis: formData.typeColis,
  fragile: formData.fragile,
  receptorId: formData.modeLivraison === "agency" ? receptorId : "", // ✅ ajouté seulement si agency
};
    

    console.log("📦 Payload envoyé à l’API :", payload);

    const response = await axios.post("http://localhost:3000/api/tasks", payload);

    if (response.data.success) {
      alert("✅ Tâche pickup créée avec succès !");
      navigate("/admin-dashboard/commande");
    } else {
      alert("⚠️ Erreur : " + (response.data.message || "Impossible de créer la tâche."));
    }

  } catch (error) {
    console.error("Erreur création tâche :", error);
    alert(error.response?.data?.message || error.message);
  }
};


  // 🔹 Charger les types de véhicules
  useEffect(() => {
    const fetchVehicules = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/partners/vehicules");
        setVehicules(response.data.vehicules || []);
      } catch (err) {
        console.error("Erreur récupération véhicules:", err);
      }
    };
    fetchVehicules();
  }, []);

  if (!order || !point_pickup) {
    return <p className="p-4 text-red-600">⚠️ Données manquantes. Retournez à la sélection.</p>;
  }

  // 🔹 Gestion du changement des champs
  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };


  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-lg mt-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-xl text-red-500 hover:text-red-800 mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" /> Retour
      </button>

      <h2 className="text-xl font-bold mb-4">Détails de la Tâche Pickup</h2>

      <div className="bg-gray-100 p-3 rounded mb-4">
        <p><b>Nom :</b> {point_pickup.nom} {point_pickup.prenom}</p>
        <p><b>Contact :</b> {point_pickup.contact}</p>
        <p><b>Adresse :</b> {point_pickup.address}</p>
      </div>

      <form className="grid grid-cols-2 gap-4" onSubmit={handleSubmit}>
        {/* Date et Heure */}
        <input 
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="border p-2 rounded col-span-1"
        />
        <input 
          type="time"
          name="heure"
          value={formData.heure}
          onChange={handleChange}
          className="border p-2 rounded col-span-1"
        />


        {/* Référence commande */}
        <input
          name="referenceColis"
          placeholder="Référence Colis"
          value={formData.referenceColis}
          onChange={handleChange}
          className="border p-2 rounded col-span-2"
          readOnly
        />

        {/* ✅ Type de colis */}
        <select
          name="typeColis"
          value={formData.typeColis}
          onChange={handleChange}
          className="border p-2 rounded col-span-1"
        >
          <option value="standard">Colis standard</option>
          <option value="fragile">Colis fragile</option>
        </select>

        {/* ✅ Mode de livraison */}
        <select
          name="modeLivraison"
          value={formData.modeLivraison}
          onChange={handleChange}
          className="border p-2 rounded col-span-1"
        >
          <option value="agency">Livraison en agence</option>
          <option value="home">Livraison à domicile</option>
        </select>

        {/* ✅ Mode de paiement */}
        <select
          name="modePaiement"
          value={formData.modePaiement}
          onChange={handleChange}
          className="border p-2 rounded col-span-2"
        >
          <option value="cash">Paiement par cash</option>
          <option value="mobilemoney">Mobile Money</option>
        </select>

{formData.modeLivraison === "agency" && (
  <div className="col-span-2">
    <label className="block mb-1 font-semibold">Agent Récepteur</label>
    <select
      className="border p-2 rounded w-full"
      value={receptorId}
      onChange={(e) => setReceptorId(e.target.value)}
    >
      <option value="">Sélectionner un agent</option>
      {agents.map((agent) => (
        <option key={agent.id} value={agent.id}>
          {agent.name} {agent.firstname} - {agent.city}
        </option>
      ))}
    </select>
  </div>
)}

        {/* Infos supplémentaires */}
        <textarea
          name="infoSupple"
          placeholder="Informations supplémentaires"
          value={formData.infoSupple}
          onChange={handleChange}
          className="border p-2 rounded col-span-2"
        />
        <label className="col-span-2 flex items-center gap-2">
  <input 
    type="checkbox"
    checked={formData.fragile}
    onChange={(e) => setFormData({ ...formData, fragile: e.target.checked })}
  />
  Colis fragile ?
</label>


        <button 
          type="submit"
          className="bg-green-600 text-white py-2 px-4 rounded col-span-2"
        >
          ✅ Créer la tâche
        </button>
      </form>
    </div>
  );
};






export default PickupDetailsForm;