import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineGlobeAlt } from "react-icons/hi2";
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, CountryButtons } from '../../utils/CountryHelper';
import axios from 'axios';

const ListCountry = () => {
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCountries = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/users/country');
      if (response.data.success) {
        const data = response.data.countries.map((c, index) => ({
          id: c.id,
          name: c.name,
          code: c.code,
          action: <CountryButtons _id={c.id} onCountryDeleted={fetchCountries} />,
          sno: index + 1,
        }));
        setCountries(data);
        setFilteredCountries(data);
      }
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCountries(); }, []);

  const filterCountries = (e) => {
    const searchValue = e.target.value.toLowerCase();
    setFilteredCountries(countries.filter((c) =>
      c.name.toLowerCase().includes(searchValue) || c.code.toLowerCase().includes(searchValue)
    ));
  };

  const customStyles = {
    table: { style: { backgroundColor: 'transparent', fontFamily: "'Outfit', sans-serif" } },
    headRow: {
      style: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        minHeight: '56px',
        borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      }
    },
    headCells: { style: { color: '#FFB930', fontSize: '14px', fontWeight: '600', textTransform: 'uppercase' } },
    rows: {
      style: {
        backgroundColor: 'transparent', minHeight: '64px', color: '#FFFFFF',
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
            <div className="p-2 bg-[#C54897]/20 rounded-lg"><HiOutlineGlobeAlt size={24} /></div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FFFFFF]/50">Configuration</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#FFB930]">Gestion des Pays</h1>
        </div>
        
        <Link to="/admin-dashboard/add-country" className="flex items-center gap-2 px-8 py-4 bg-[#7CB888] text-white font-bold rounded-2xl shadow-lg hover:bg-[#689c73] transition-all">
          <HiOutlinePlus size={20} /> Nouveau Pays
        </Link>
      </div>

      <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mb-6 relative">
        <HiOutlineMagnifyingGlass className="absolute left-8 top-1/2 -translate-y-1/2 text-[#FFFFFF]/50" size={20} />
        <input
          type="text"
          className="w-full bg-white/10 border-none rounded-xl py-4 pl-14 pr-4 text-[#FFFFFF] focus:ring-2 focus:ring-[#C54897]/50 outline-none placeholder:text-white/20"
          placeholder="Rechercher par nom ou code ISO..."
          onChange={filterCountries}
        />
      </div>

      <div className="bg-white/5 rounded-[24px] border border-white/10 overflow-hidden shadow-xl">
        <DataTable
          columns={columns}
          data={filteredCountries}
          progressPending={loading}
          pagination
          customStyles={customStyles}
          noDataComponent={<div className="p-10 text-[#FFFFFF]/40 italic">Aucun pays trouvé</div>}
        />
      </div>
    </div>
  );
};

export default ListCountry;