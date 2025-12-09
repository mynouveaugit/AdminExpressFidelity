import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, ZoneButtons } from '../../utils/ZoneHelper';
import axios from 'axios';

const ListZone = () => {
  const [zones, setZones] = useState([]);
  const [filteredZones, setFilteredZones] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchZones = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/zones');
      const data = response.data.map((z, index) => ({
        id_zone: z.id_zone,
        country: z.country,
        city: z.city,
        action: <ZoneButtons _id={z.id_zone} onZoneDeleted={fetchZones} />,
        sno: index + 1,
      }));
      setZones(data);
      console.log('Zones chargées :',response.data)
      setFilteredZones(data);
    } catch (error) {
      console.error('Erreur chargement zones :', error);
      alert("Impossible de charger les zones");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  const filterZones = (e) => {
    const searchValue = e.target.value.toLowerCase();
    const filtered = zones.filter(
      (z) =>
        z.country.toLowerCase().includes(searchValue) ||
        z.city.toLowerCase().includes(searchValue)
    );
    setFilteredZones(filtered);
  };

  return (
    <div className="p-6 font-outfit">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Gestion des Zones</h3>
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
            placeholder="Rechercher une zone"
            onChange={filterZones}
          />
        </div>

        <Link
          to="/admin-dashboard/add-zone"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouvelle Zone
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={filteredZones}
        progressPending={loading}
        pagination
      />
    </div>
  );
};

export default ListZone;
