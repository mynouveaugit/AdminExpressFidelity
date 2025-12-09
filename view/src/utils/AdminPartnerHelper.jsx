import { useNavigate } from "react-router-dom";
import axios from "axios";

export const columns = [
  { name: "N°", selector: (row) => row.sno, width: "4rem" },
  { name: "ID", selector: (row) => row.id_partner, width: "18rem" },
  { name: "Nom", selector: (row) => row.nom_partner, width: "12rem" },
  { 
    name: "Taux de Réussite", 
    selector: (row) => `${Math.round(row.success_rate * 100)}%`, 
    width: "10rem" 
  },
  { 
    name: "Respect Délais", 
    selector: (row) => `${Math.round(row.deadline * 100)}%`, 
    width: "10rem" 
  },
  { name: "Type", selector: (row) => row.type_partner, width: "10rem" },
  {
    name: "Action",
    selector: (row) => row.action,
    center: true,
  }
];

export const PartnerButtons = ({ partner, refreshPartners }) => {
  const navigate = useNavigate();

  const handleViewPartner = () => {
    navigate(`/admin-dashboard/partner/${partner.id_partner}`);
  };

  const handleViewDeliveries = () => {
    navigate(`/admin-dashboard/partner/${partner.id_partner}/deliveries`);
  };

  const handleUpdatePartner = () => {
    navigate(`/admin-dashboard/partner/${partner.id_partner}/edit`);
  };

  const handleDeletePartner = async () => {
    if (window.confirm("⚠️ Voulez-vous vraiment supprimer ce partenaire ?")) {
      try {
        await axios.delete(`http://localhost:3000/api/partners/${partner.id_partner}`);
        alert("✅ Partenaire supprimé avec succès");
        if (refreshPartners) refreshPartners(); 
      } catch (error) {
        console.error("Erreur suppression:", error);
        alert("❌ Échec suppression partenaire");
      }
    }
  };

  const handleAddVehicule = () => {
    navigate(`/admin-dashboard/partner/addVehicule/${partner.id_partner}/`);
  };


  const handleAddDelivery = () => {
    navigate(`/admin-dashboard/partner/addDelivery/${partner.id_partner}`);
  };

  const handleAddZone = () => {
    navigate(`/admin-dashboard/add-zone/${partner.id_partner}`);
  };


  const handleAddTarif = () => {
    navigate(`/admin-dashboard/add-rate/${partner.id_partner}`);
  };


  return (
    <div className="flex space-x-2">
      <button className="px-2 py-1 bg-sky-600 text-white text-xs rounded" onClick={handleViewPartner}>
        Voir
      </button>
      <button className="px-2 py-1 bg-green-600 text-white text-xs rounded" onClick={handleViewDeliveries}>
        Livraisons
      </button>
      <button className="px-2 py-1 bg-yellow-500 text-white text-xs rounded" onClick={handleUpdatePartner}>
        Modifier
      </button>
      <button className="px-2 py-1 bg-red-600 text-white text-xs rounded" onClick={handleDeletePartner}>
        Supprimer
      </button>
      <button className="px-2 py-1 bg-indigo-600 text-white text-xs rounded" onClick={handleAddVehicule}>
        + Véhicule
      </button>
         <button className="px-2 py-1 bg-indigo-600 text-white text-xs rounded" onClick={handleAddDelivery}>
        +livreur
      </button>
            <button className="px-2 py-1 bg-indigo-600 text-white text-xs rounded" onClick={handleAddZone}>
        +zone
      </button>
          <button className="px-2 py-1 bg-indigo-600 text-white text-xs rounded" onClick={handleAddTarif}>
        + tarification
      </button>
    </div>
  );
};
