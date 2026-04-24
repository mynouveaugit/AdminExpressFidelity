import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  HiOutlineEllipsisVertical, HiOutlinePencilSquare, HiOutlineEye, 
  HiOutlineTrash, HiOutlineCheckCircle, HiOutlineXCircle 
} from "react-icons/hi2";
import { FaWhatsapp } from "react-icons/fa";

export const DeliveryButtons = ({ _id, status, onDeliveryUpdated }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) && 
          buttonRef.current && !buttonRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener("mousedown", handleOutside);
      window.addEventListener("scroll", () => setIsOpen(false), { passive: true });
    }
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("scroll", () => setIsOpen(false));
    };
  }, [isOpen]);

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const rect = buttonRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX - 160 
    });
    
    setIsOpen(!isOpen);
  };

  const goToAction = (e, path) => {
    e.stopPropagation();
    setIsOpen(false);
    navigate(path);
  };

  const handleToggleStatus = async (e) => {
    e.stopPropagation();
    setIsOpen(false);

    const action = status === 'active' ? 'désactiver' : 'activer';
    if (!window.confirm(`Voulez-vous ${action} le compte de ce livreur ?`)) return;

    try {
      await axios.put(`http://localhost:3000/api/users/toggle-status/${_id}`);
      alert(`✅ Compte livreur ${action === 'désactiver' ? 'désactivé' : 'activé'} avec succès !`);
      if (onDeliveryUpdated) onDeliveryUpdated();
    } catch (err) {
      console.error(err);
      alert("❌ Erreur lors de la modification du statut.");
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    setIsOpen(false);

    if(!window.confirm("🚨 Voulez-vous VRAIMENT supprimer ce livreur définitivement ? (La désactivation est recommandée)")) return;

    try {
      await axios.delete(`http://localhost:3000/api/users/${_id}`);
      alert("✅ Livreur supprimé avec succès !");
      if (onDeliveryUpdated) onDeliveryUpdated();
    } catch (err) {
      console.error(err);
      alert(`❌ Suppression impossible : ${err.response?.data?.error || "Erreur"}`);
    }
  };

  return (
    <div className="relative inline-block">
      <button 
        ref={buttonRef}
        onClick={handleToggle}
        className={`p-2 rounded-xl transition-all ${isOpen ? 'bg-[#C54897] text-[#FFFFFF]' : 'text-[#FFFFFF]/50 hover:text-[#FFFFFF]'}`}
      >
        <HiOutlineEllipsisVertical size={20} />
      </button>

      {isOpen && (
        <div 
          ref={menuRef}
          className="fixed bg-[#24224A] rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-[#FFFFFF]/10 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
          style={{ 
            top: `${coords.top}px`, 
            left: `${coords.left}px`,
            width: '180px',
            zIndex: 999999 
          }}
        >
          <div className="flex flex-col py-1">
            <button 
              onClick={(e) => goToAction(e, `/admin-dashboard/delivery/${_id}`)}
              className="flex items-center gap-3 px-4 py-2.5 text-[11px] font-normal text-[#FFFFFF]/80 hover:bg-[#C54897] hover:text-[#FFFFFF] transition-colors w-full text-left tracking-wide"
            >
              <HiOutlineEye size={16} /> DÉTAILS
            </button>
            
            <button 
              onClick={(e) => goToAction(e, `/admin-dashboard/delivery/edit/${_id}`)}
              className="flex items-center gap-3 px-4 py-2.5 text-[11px] font-normal text-[#FFFFFF]/80 hover:bg-[#C54897] hover:text-[#FFFFFF] transition-colors w-full text-left tracking-wide"
            >
              <HiOutlinePencilSquare size={16} className="text-[#FFB930]" /> MODIFIER
            </button>

            <button 
              onClick={handleToggleStatus}
              className={`flex items-center gap-3 px-4 py-2.5 text-[11px] font-normal transition-colors text-left w-full tracking-wide ${status === 'active' ? 'text-[#FFB930] hover:bg-[#FFB930]/10' : 'text-[#7CB888] hover:bg-[#7CB888]/10'}`}
            >
              {status === 'active' ? <><HiOutlineXCircle size={16} /> DÉSACTIVER</> : <><HiOutlineCheckCircle size={16} /> ACTIVER</>}
            </button>

            <div className="h-[1px] bg-[#FFFFFF]/5 mx-2 my-1"></div>
            
            <button 
              onClick={handleDelete}
              className="flex items-center gap-3 px-4 py-2.5 text-[11px] font-normal text-[#C54897] hover:bg-[#C54897]/10 transition-colors w-full text-left tracking-wide"
            >
              <HiOutlineTrash size={16} /> SUPPRIMER
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const deliveryColumns = [
  { 
    name: "Prénom", 
    selector: (row) => row.firstname, 
    sortable: true,
    cell: (row) => <span className="font-normal text-[13px] text-[#FFFFFF]/90">{row.firstname}</span>
  },
  { 
    name: "Nom", 
    selector: (row) => row.lastname, 
    sortable: true, 
    cell: (row) => <span className="font-normal text-[13px] text-[#FFFFFF]/90 uppercase">{row.lastname}</span> 
  },
  { 
    name: "Entreprise", 
    selector: (row) => row.entreprise, 
    cell: (row) => {
      const isFreelance = !row.entreprise || row.entreprise.toLowerCase().includes('freelance');
      return (
        <span className="text-[#FFFFFF]/60 italic text-[11px] font-normal leading-tight">
          {isFreelance ? (
            <>Indépendant<br/>(Freelance)</>
          ) : (
            row.entreprise
          )}
        </span>
      );
    } 
  },
  { 
    name: "Contact", 
    width: "160px",
    cell: (row) => (
      <div className="flex items-center gap-2 font-normal text-[13px] text-[#FFFFFF]/90">
        {row.telephone}
        <a href={`https://wa.me/${(row.telephone || '').replace(/\s+/g, '')}`} target="_blank" rel="noreferrer" className="text-[#7CB888] hover:scale-110 transition-transform">
          <FaWhatsapp size={16}/>
        </a>
      </div>
    )
  },
  { 
    name: "Pays & Ville", 
    selector: (row) => `${row.country}, ${row.city}`,
    cell: (row) => (
      <span className="font-normal text-[12px] text-[#FFFFFF]/70 leading-tight">
        {row.country},<br/>{row.city}
      </span>
    )
  },
  { 
    name: "Véhicule", 
    cell: (row) => (
      <span className="bg-transparent text-[#FFFFFF]/60 px-2.5 py-1 rounded-md text-[10px] font-normal uppercase border border-[#FFFFFF]/20 tracking-wider">
        {row.vehicule || 'N/A'}
      </span>
    ) 
  },
  { 
    name: "Statut", 
    cell: (row) => (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-normal uppercase tracking-wider ${
        row.status === 'active' 
          ? 'text-[#7CB888] border border-[#7CB888]/50' 
          : 'text-[#C54897] border border-[#C54897]/50'
      }`}>
        <span className={`w-1.5 h-1.5 rounded-full ${row.status === 'active' ? 'bg-[#7CB888]' : 'bg-[#C54897]'}`}></span>
        {row.status === 'active' ? 'ACTIF' : 'INACTIF'}
      </span>
    )
  },
  { 
    name: "Livraisons", 
    selector: (row) => row.total_deliveries, 
    center: true,
    cell: (row) => <span className="text-[#FFB930] font-normal text-[13px]">{row.total_deliveries}</span>
  },
  { 
    name: "Action", 
    selector: (row) => row.action, 
    center: true, 
    width: "80px", 
    style: { overflow: 'visible' } 
  },
];