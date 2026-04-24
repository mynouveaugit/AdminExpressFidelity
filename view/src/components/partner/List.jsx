import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineTruck, HiOutlineClipboardDocumentList } from "react-icons/hi2";
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import axios from 'axios';
// Importation des colonnes et des boutons depuis ton Helper original
import { columns, PartnerButtons } from '../../utils/AdminPartnerHelper';

const AdminPartnerList = () => {
  const [partners, setPartners] = useState([]);
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // 📌 Récupération des partenaires (Logique originale restaurée)
  const fetchPartners = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/partners', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      console.log('Partenaires récupérés: ', response.data);

      // ✅ RE-MAPPING COMPLET : On garde toutes les clés attendues par ton helper
      const data = response.data.map((partner, index) => ({
        sno: index + 1,
        id_partner: partner.id_partner,
        nom_partner: partner.nom_partner,
        success_rate: partner.success_rate, // ⚡ Crucial pour l'affichage
        deadline: partner.deadline,         // ⚡ Crucial pour l'affichage
        type_partner: partner.type_partner,
        // On passe l'objet partner complet aux boutons
        action: <PartnerButtons partner={partner} refreshPartners={fetchPartners} />
      }));

      setPartners(data);
      setFilteredPartners(data);
    } catch (error) {
      console.error('Erreur lors de la récupération des partenaires:', error);
    } finally {
      setLoading(false);
    }
  };

  // 📌 Appel à l'API intégrée (comme dans ton original)
  const fetchPartnersIntegre = async () => {
    try {
      await axios.get('http://localhost:3000/api/requestpartner/partners/with-requests', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
    } catch (error) {
      console.error('Erreur partners intégrés:', error);
    }
  };

  useEffect(() => {
    fetchPartners();
    fetchPartnersIntegre();
  }, []);

  // 🔎 Logique de filtrage corrigée (nom_partner)
  useEffect(() => {
    const result = partners.filter((partner) =>
      partner.nom_partner?.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredPartners(result);
  }, [search, partners]);

  // 🎨 Style du tableau (Adapté à la nouvelle charte)
  const customStyles = {
    headRow: {
      style: {
        backgroundColor: '#7CB888', // Couleur Objet/Bouton pour l'en-tête
        minHeight: '56px',
        borderBottomWidth: '0px',
      },
    },
    headCells: {
      style: {
        color: '#FFFFFF',
        fontSize: '13px',
        fontWeight: '700',
        letterSpacing: '0.05em',
      },
    },
    rows: {
      style: {
        fontSize: '14px',
        fontWeight: '500',
        color: '#FFFFFF',
        backgroundColor: '#24224A',
        minHeight: '60px',
        '&:not(:last-of-type)': { borderBottomColor: 'rgba(255,255,255,0.1)' },
        '&:hover': { backgroundColor: '#2d2a5a', transition: '0.2s' },
      },
    },
    pagination: {
      style: {
        backgroundColor: '#24224A',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        color: '#FFFFFF',
        fontWeight: 'bold',
      },
      pageButtonsStyle: {
        fill: '#FFFFFF',
        '&:disabled': { fill: 'rgba(255,255,255,0.3)' },
        '&:hover:not(:disabled)': { backgroundColor: '#7CB888' },
      }
    },
  };

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#FFB930] mb-1">
            <HiOutlineTruck size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Logistique globale</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#FFFFFF]">Partenaires de Livraison</h1>
        </div>
        
        <div className="flex flex-wrap gap-3">

            <Link to="/admin-dashboard/vehicule" className="flex items-center gap-2 px-5 py-3 bg-transparent border border-[#7CB888] text-[#FFFFFF] font-bold rounded-xl text-sm shadow-sm hover:bg-[#7CB888]/10 transition-all">
                Véhicules
            </Link>
            <Link to="/admin-dashboard/add-partner" className="flex items-center gap-2 px-5 py-3 bg-[#7CB888] text-white font-bold rounded-xl shadow-lg shadow-[#7CB888]/20 hover:opacity-90 transition-all text-sm">
                <HiOutlinePlus size={18}/> Nouveau Partenaire
            </Link>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="bg-[#2d2a5a] p-4 rounded-2xl shadow-sm border border-white/10 mb-6 flex items-center">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7CB888]" size={20} />
          <input 
            type="text" 
            className="w-full bg-[#24224A] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:ring-2 focus:ring-[#7CB888]/50 outline-none transition-all placeholder-gray-400 font-medium" 
            placeholder="Rechercher une flotte ou un partenaire..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
      </div>

      {/* Tableau de données */}
      <div className="bg-[#24224A] rounded-[24px] shadow-sm border border-white/10 overflow-hidden">
        <DataTable 
          columns={columns} 
          data={filteredPartners} 
          progressPending={loading} 
          pagination 
          customStyles={customStyles}
          noDataComponent={<div className="p-10 text-gray-400 italic font-medium">Aucun partenaire de livraison trouvé</div>}
        />
      </div>
    </div>
  );
};

export default AdminPartnerList;





