import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineIdentification } from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { deliveryColumns, DeliveryButtons } from '../../utils/DeliveryHelper';
import axios from 'axios';

const ListDelivery = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/users/deliveries/all', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (response.data.success) {
        const data = response.data.deliveries.map(user => ({
          id: user.id,
          firstname: user.firstname || 'N/A',
          lastname: user.lastname || 'N/A',
          entreprise: user.statut === 'Entreprise' ? (user.nom_entreprise || 'Non renseignée') : 'Indépendant (Freelance)',
          telephone: user.telephone || 'N/A',
          city: user.city || 'N/A',
          country: user.country || 'N/A',
          vehicule: user.vehicule || 'Non assigné',
          total_deliveries: user.total_deliveries || 0,
          status: user.status || 'empty',
          action: <DeliveryButtons _id={user.id} status={user.status} onDeliveryUpdated={fetchDeliveries} />,
        }));
        setDeliveries(data);
        setFilteredDeliveries(data);
      }
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchDeliveries(); }, []);

  useEffect(() => {
    let result = deliveries;
    if (statusFilter !== "all") result = result.filter(d => d.status === statusFilter);
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(d => 
        d.firstname.toLowerCase().includes(term) || 
        d.lastname.toLowerCase().includes(term) || 
        d.telephone.includes(term) ||
        d.entreprise.toLowerCase().includes(term)
      );
    }
    setFilteredDeliveries(result);
  }, [search, statusFilter, deliveries]);

  const tableStyles = {
    table: { style: { overflow: 'visible', fontFamily: "'Outfit', sans-serif" } },
    headRow: { 
        style: { 
            backgroundColor: '#C54897', 
            minHeight: '56px',
            borderTopLeftRadius: '24px', 
            borderTopRightRadius: '24px',
        } 
    },
    headCells: { 
        style: { 
            color: '#ffffff', 
            fontSize: '14px', 
            fontWeight: '400', // STRICTEMENT NORMAL
            fontFamily: "'Outfit', sans-serif"
        } 
    },
    rows: { 
        style: { 
            minHeight: '64px', 
            backgroundColor: '#24224A',
            color: '#FFFFFF',
            fontWeight: '400', // STRICTEMENT NORMAL
            '&:hover': { backgroundColor: '#C54897' }
        } 
    },
    cells: { 
        style: { 
            color: '#FFFFFF', 
            fontSize: '14px',
            fontWeight: '400' 
        } 
    },
    pagination: { style: { backgroundColor: '#24224A', color: '#FFFFFF', fontWeight: '400' } }
  };

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit relative">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#7CB888] mb-1">
            <HiOutlineIdentification size={20} />
            <span className="text-sm text-[#FFFFFF] font-normal">Logistique</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#FFB930]">Gestion des livreurs</h1>
        </div>
        <Link to="/admin-dashboard/add-delivery" className="flex items-center gap-2 px-6 py-3 bg-[#7CB888] text-white rounded-xl shadow-lg hover:opacity-90 transition-all font-normal">
          <HiOutlinePlus size={18}/> Nouveau livreur
        </Link>
      </div>

      <div className="bg-[#24224A] p-4 rounded-2xl shadow-sm border border-[#FFFFFF]/20 mb-6 flex flex-col md:flex-row justify-between gap-4">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FFFFFF]/50" size={20} />
          <input 
            type="text" 
            className="w-full bg-transparent border border-[#FFFFFF]/20 rounded-xl py-3 pl-12 pr-4 text-[#FFFFFF] placeholder-[#FFFFFF]/50 focus:border-[#7CB888] outline-none font-normal" 
            placeholder="Nom, téléphone ou entreprise..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        <div className="flex bg-[#24224A] border border-[#FFFFFF]/20 p-1 rounded-xl">
          {['all', 'active', 'inactive'].map((f) => (
            <button 
                key={f} 
                onClick={() => setStatusFilter(f)} 
                className={`px-6 py-2 rounded-lg text-sm transition-all font-normal ${statusFilter === f ? 'bg-[#C54897] text-[#FFFFFF]' : 'text-[#FFFFFF]/50 hover:text-[#FFFFFF]'}`}
            >
              {f === 'all' ? 'Tout' : f === 'active' ? 'Actif' : 'Inactif'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#24224A] rounded-[24px] shadow-sm border border-white/10 overflow-hidden pb-4"> 
        <DataTable 
          columns={deliveryColumns} 
          data={filteredDeliveries} 
          progressPending={loading} 
          pagination 
          customStyles={tableStyles}
          noDataComponent={<div className="p-10 text-[#FFB930] font-normal">Aucun livreur trouvé</div>}
        />
      </div>
    </div>
  );
};

export default ListDelivery;