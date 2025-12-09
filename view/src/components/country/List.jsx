import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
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
      console.log('Réponse de l\'API:', response.data);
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
    } catch (error) {
      console.error('Erreur chargement pays :', error);
      alert("Impossible de charger les pays");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const filterCountries = (e) => {
    const searchValue = e.target.value.toLowerCase();
    const filtered = countries.filter((c) =>
      c.name.toLowerCase().includes(searchValue) || c.code.toLowerCase().includes(searchValue)
    );
    setFilteredCountries(filtered);
  };

  return (
    <div className="p-6 font-outfit">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Gestion des Pays</h3>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center m-5 space-y-4 md:space-y-0">
        <div className="relative w-[60%] md:w-auto">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            className="w-full bg-transparent border border-slate-500 rounded-md pl-10 pr-10 py-2"
            placeholder="Rechercher un pays"
            onChange={filterCountries}
          />
        </div>

        <Link
          to="/admin-dashboard/add-country"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouveau Pays
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={filteredCountries}
        progressPending={loading}
        pagination
      />
    </div>
  );
};

export default ListCountry;
