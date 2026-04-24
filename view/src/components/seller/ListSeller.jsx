import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineBuildingStorefront } from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { sellerColumns, SellerButtons } from '../../utils/SellerHelper';
import axios from 'axios';

const ListSeller = () => {
  const [sellers, setSellers] = useState([]);
  const [filteredSellers, setFilteredSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchSellers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/api/users/sellers/all', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      
      if (res.data.success) {
        const data = res.data.sellers.map(seller => {
          const paysVille = (seller.country && seller.city) ? `${seller.country}, ${seller.city}` : (seller.country || seller.city || 'N/A');
          const adresseDetail = (seller.quartier && seller.city) ? `${seller.quartier}, ${seller.city}` : (seller.address || 'Non renseigné');

          return {
            id: seller.id,
            firstname: seller.firstname || 'N/A',
            lastname: seller.lastname || 'N/A',
            store_name: seller.store_name || 'Sans Nom',
            telephone: seller.telephone || 'N/A',
            pays_ville: paysVille,
            adresse_detail: adresseDetail,
            total_orders: seller.total_orders || 0,
            last_delivery_date: seller.last_delivery_date || 'Aucune',
            shop_type: seller.shop_type || 'physique',
            status: seller.status || 'active',            
            action: <SellerButtons _id={seller.id} status={seller.status} onSellerUpdated={fetchSellers} />
          };
        });
        
        setSellers(data);
        setFilteredSellers(data);
      }
    } catch (err) { 
      console.error("Erreur lors de la récupération des vendeurs :", err); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchSellers(); }, []);

  useEffect(() => {
    let result = sellers;
    if (typeFilter !== "all") {
        result = result.filter(s => s.shop_type === typeFilter);
    }
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(s => 
        s.firstname.toLowerCase().includes(term) || 
        s.lastname.toLowerCase().includes(term) || 
        s.store_name?.toLowerCase().includes(term) || 
        s.telephone.includes(term)
      );
    }
    setFilteredSellers(result);
  }, [search, typeFilter, sellers]);

  // J'ai ajouté explicitement color: '#FFFFFF' pour les cellules
  const customStyles = {
    headRow: { style: { backgroundColor: '#C54897', minHeight: '56px', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' } },
    headCells: { style: { color: '#FFFFFF', fontSize: '11px', fontWeight: '900'} },
    rows: { style: { minHeight: '70px', backgroundColor: '#24224A', color: '#FFFFFF', '&:hover': { backgroundColor: '#C54897' } } },
    cells: { style: { color: '#FFFFFF', overflow: 'visible !important' } },
    pagination: { style: { backgroundColor: '#24224A', color: '#FFFFFF' } }
  };

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit relative">
      <style>{`.rdt_Table { overflow: visible !important; border-radius: 24px !important; }`}</style>

      <div className="flex justify-between items-end mb-10">
        <div>
          <div className="flex items-center gap-2 text-[#7CB888] mb-1">
            <HiOutlineBuildingStorefront size={20} />
            {/* Espace Commerce en Blanc */}
            <span className="text-xs font-black uppercase tracking-widest text-[#FFFFFF]">Espace Commerce</span>
          </div>
          {/* Gestion des Vendeurs en Jaune */}
          <h1 className="text-3xl font-extrabold text-[#FFB930]">Gestion des Vendeurs</h1>
        </div>
        <Link to="/admin-dashboard/add-seller" className="px-6 py-3 bg-[#7CB888] text-[#FFFFFF] font-bold rounded-xl shadow-lg hover:opacity-90 transition-all flex items-center gap-2">
          <HiOutlinePlus size={20}/> Ajouter un Vendeur
        </Link>
      </div>

      <div className="bg-[#24224A] p-4 rounded-2xl shadow-sm border border-[#FFFFFF]/20 mb-6 flex flex-col md:flex-row justify-between gap-4">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FFFFFF]/50" size={20} />
          <input type="text" className="w-full bg-transparent border border-[#FFFFFF]/20 rounded-xl py-3 pl-12 text-sm text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none focus:border-[#7CB888] font-bold" placeholder="Rechercher par nom, boutique..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        
        <div className="flex bg-[#24224A] border border-[#FFFFFF]/20 p-1 rounded-xl">
          {[
            {id: 'all', label: 'Tout'}, 
            {id: 'physique', label: 'Boutique physique'}, 
            {id: 'en_ligne', label: 'Boutique en ligne'}
          ].map(f => (
            <button 
              key={f.id} 
              onClick={() => setTypeFilter(f.id)} 
              className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${typeFilter === f.id ? 'bg-[#C54897] shadow-sm text-[#FFFFFF]' : 'text-[#FFFFFF]/50 hover:text-[#FFFFFF]'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#24224A] rounded-[24px] shadow-sm border border-[#FFFFFF]/20 pb-40">
        <DataTable 
          columns={sellerColumns} 
          data={filteredSellers} 
          progressPending={loading} 
          pagination 
          customStyles={customStyles} 
        />
      </div>
    </div>
  );
};

export default ListSeller;