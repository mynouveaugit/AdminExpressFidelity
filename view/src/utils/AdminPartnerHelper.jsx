import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  HiOutlineEye, 
  HiOutlineTruck, 
  HiOutlinePencil, 
  HiOutlineTrash, 
  HiOutlineMapPin, 
  HiOutlineBanknotes,
  HiOutlineQueueList
} from "react-icons/hi2";

/**
 * Colonnes pour la DataTable
 */
export const columns = [
  { 
    name: "N°", 
    selector: (row) => row.sno, 
    width: "70px", 
    sortable: true 
  },
  { 
    name: "Nom", 
    selector: (row) => row.nom_partner, 
    sortable: true, 
    grow: 2,
    cell: (row) => <span className="text-white/90">{row.nom_partner}</span>
  },
  { 
    name: "Succès", 
    selector: (row) => `${Math.round(row.success_rate * 100)}%`, 
    sortable: true,
    width: "100px",
    cell: (row) => <span className="text-[#FFB930]">{Math.round(row.success_rate * 100)}%</span>
  },
  { 
    name: "Ponctualité", 
    selector: (row) => `${Math.round(row.deadline * 100)}%`, 
    sortable: true,
    width: "120px",
    cell: (row) => <span className="text-[#FFB930]">{Math.round(row.deadline * 100)}%</span>
  },
  { 
    name: "Type", 
    selector: (row) => (row.type_partner=='manual'?'structure':row.type_partner), 
    sortable: true,
    width: "130px",
    cell: (row) => (
      <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${
        row.type_partner === 'freelancer' 
        ? 'bg-transparent border-[#7CB888] text-[#7CB888]' 
        : 'bg-[#7CB888] border-[#7CB888] text-white/90'
      }`}>
        {row.type_partner=='manual'?'structure':row.type_partner}
      </span>
    )
  },
  {
    name: "Actions",
    selector: (row) => row.action,
    center: true,
    width: "550px", // Légèrement augmenté pour le confort
  }
];

export const PartnerButtons = ({ partner, refreshPartners }) => {
  const navigate = useNavigate();
  const isFreelancer = partner.type_partner === 'freelancer';

  const handleViewPartner = () => navigate(`/admin-dashboard/partner/${partner.id_partner}`);
  const handleViewTasks = () => navigate(`/admin-dashboard/tasks?partner=${partner.id_partner}`);
  const handleUpdatePartner = () => navigate(`/admin-dashboard/partner/${partner.id_partner}/edit`);

  const handleDeletePartner = async () => {
    if (window.confirm(`⚠️ Supprimer définitivement "${partner.nom_partner}" ?`)) {
      try {
        const res = await axios.delete(`http://localhost:3000/api/partners/${partner.id_partner}`);
        if (res.data.success) {
          alert("✅ " + res.data.message);
          if (refreshPartners) refreshPartners();
        }
      } catch (error) {
        console.error("Erreur:", error);
        alert("❌ Erreur : " + (error.response?.data?.message || "Impossible de supprimer"));
      }
    }
  };

  const handleAddVehicule = () => navigate(`/admin-dashboard/partner/addVehicule/${partner.id_partner}/`);
  const handleAddZone = () => navigate(`/admin-dashboard/add-zone/${partner.id_partner}`);
  const handleAddTarif = () => navigate(`/admin-dashboard/add-rate/${partner.id_partner}`);

  return (
    <div className="flex flex-col gap-2 py-3 w-full items-center justify-center pl-6">
      
      {/* LIGNE 1 : INFOS & MODIFICATION GÉNÉRALE */}
      <div className="flex gap-1.5 justify-center">
        <button 
          onClick={handleViewPartner}
          className="flex items-center gap-1 px-4 py-1.5 bg-[#24224A] border border-[#7CB888] text-white/90 text-[10px] rounded-lg hover:bg-[#7CB888] transition-all"
        >
          <HiOutlineEye size={14} className="text-[#7CB888] group-hover:text-white"/> VOIR
        </button>

        <button 
          onClick={handleUpdatePartner}
          className="flex items-center gap-1 px-4 py-1.5 bg-[#FFB930] text-[#24224A] text-[10px] rounded-lg hover:opacity-90 transition-all"
        >
          <HiOutlinePencil size={14}/> MODIF. PROFIL
        </button>

        <button 
          onClick={handleDeletePartner}
          className="flex items-center gap-1 px-4 py-1.5 bg-red-600 text-white/90 text-[10px] rounded-lg hover:bg-red-700 transition-all"
        >
          <HiOutlineTrash size={14}/> SUPPR.
        </button>
      </div>

      {/* LIGNE 2 : GESTION DES PARAMÈTRES (CRAYONS) */}
      <div className="flex gap-1.5 justify-center">
        <button 
          onClick={handleAddVehicule}
          title="Gérer les véhicules"
          className="flex items-center gap-1 px-2.5 py-1.5 bg-[#7CB888] text-white/90 text-[10px] rounded-lg hover:opacity-90 transition-all"
        >
          <HiOutlinePencil size={12}/> VÉHICULE
        </button>

        <button 
          onClick={!isFreelancer ? handleAddZone : null}
          title={isFreelancer ? "Non disponible pour les freelancers" : "Gérer les zones"}
          disabled={isFreelancer}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] rounded-lg transition-all ${
            isFreelancer 
            ? 'bg-gray-600/30 text-white/20 cursor-not-allowed border border-white/5' 
            : 'bg-[#7CB888] text-white/90 hover:opacity-90'
          }`}
        >
          <HiOutlinePencil size={12}/> ZONE
        </button>

        <button 
          onClick={handleAddTarif}
          title="Gérer les tarifs"
          className="flex items-center gap-1 px-2.5 py-1.5 bg-[#7CB888] text-white/90 text-[10px] rounded-lg hover:opacity-90 transition-all"
        >
          <HiOutlinePencil size={12}/> TARIF
        </button>
        
        <button 
          onClick={handleViewTasks}
          className="flex items-center gap-1 px-2.5 py-1.5 bg-[#24224A] border border-white/20 text-white/90 text-[10px] rounded-lg hover:bg-white/10 transition-all"
        >
          <HiOutlineQueueList size={14} className="text-[#FFB930]"/> MISSIONS
        </button>
      </div>
    </div>
  );
};