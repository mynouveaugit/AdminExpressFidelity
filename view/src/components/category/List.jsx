import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineTag } from "react-icons/hi2";
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, CategoryButtons } from '../../utils/CategoryHelper';
import axios from 'axios';

const ListCategory = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/products/categories', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (response.data.success) {
        const data = response.data.categories.map((cat, index) => ({
          id: cat.id,
          name: cat.nom_categorie,
          action: <CategoryButtons _id={cat.id} onCategoryDeleted={fetchCategories} />,
          sno: index + 1,
        }));
        setCategories(data);
        setFilteredCategories(data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    setFilteredCategories(categories.filter((cat) => cat.name.toLowerCase().includes(term)));
  }, [search, categories]);

  const customStyles = {
    table: { style: { backgroundColor: 'transparent', fontFamily: "'Outfit', sans-serif" } },
    headRow: {
      style: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        minHeight: '56px',
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      }
    },
    headCells: { style: { color: '#FFB930', fontSize: '14px', fontWeight: '600' } },
    rows: {
      style: {
        backgroundColor: 'transparent',
        minHeight: '64px',
        color: '#FFFFFF',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.03)' }
      }
    },
    pagination: {
      style: { backgroundColor: 'transparent', color: '#FFFFFF', borderTop: '1px solid rgba(255, 255, 255, 0.1)' },
      pageButtonsStyle: { fill: '#FFFFFF', '&:disabled': { fill: 'rgba(255, 255, 255, 0.3)' } }
    }
  };

  return (
    <div className="p-4 md:p-8 bg-[#24224A] min-h-screen font-outfit text-[#FFFFFF]">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6">
        <div>
          <div className="flex items-center gap-3 text-[#C54897] mb-1">
            <div className="p-2 bg-[#C54897]/20 rounded-lg"><HiOutlineTag size={24} /></div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FFFFFF]/50">Catalogue</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#FFB930]">Gestion des Catégories</h1>
        </div>
        <Link 
          to="/admin-dashboard/add-category" 
          className="flex items-center gap-2 px-8 py-4 bg-[#7CB888] text-white font-bold rounded-2xl shadow-lg hover:bg-[#689c73] transition-all"
        >
          <HiOutlinePlus size={20}/> Nouvelle Catégorie
        </Link>
      </div>

      <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mb-6 relative">
        <HiOutlineMagnifyingGlass className="absolute left-8 top-1/2 -translate-y-1/2 text-[#FFFFFF]/50" size={20} />
        <input 
          type="text" 
          className="w-full bg-white/10 border-none rounded-xl py-4 pl-14 pr-4 text-[#FFFFFF] focus:ring-2 focus:ring-[#C54897]/50 outline-none placeholder:text-white/20" 
          placeholder="Rechercher une catégorie..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white/5 rounded-[24px] border border-white/10 overflow-hidden">
        <DataTable 
          columns={columns} 
          data={filteredCategories} 
          progressPending={loading} 
          pagination 
          customStyles={customStyles}
          noDataComponent={<div className="p-10 text-[#FFFFFF]/40 italic">Aucune catégorie trouvée</div>}
        />
      </div>
    </div>
  );
};

export default ListCategory;