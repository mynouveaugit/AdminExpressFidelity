import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { partnerColumns, customStyles } from '../../utils/PartnerDeliveryHelper.jsx';
import { FaSearch } from 'react-icons/fa';

const AdminPartnerRequests = () => {
  const { id } = useParams(); // partner ID
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/requestpartner/by-partner/${id}`);
      const data = Array.isArray(res.data) ? res.data : [res.data];
     console.log('Demandes récupérées:', data);
      const formatted = data.map((request, index) => ({
        sno: index + 1,
        ...request
      }));

      setRequests(formatted);
      setFilteredRequests(formatted);
    } catch (error) {
      console.error('Erreur chargement demandes :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [id]);

  const handleFilter = (e) => {
    const query = e.target.value.toLowerCase();
    setFilteredRequests(
      requests.filter(req =>
        req.product_name.toLowerCase().includes(query) ||
        req.client_city.toLowerCase().includes(query)
      )
    );
  };

  return (
    <div className="font-outfit p-5">
      <h3 className="text-2xl font-bold text-center mb-4">Demandes pour le Partenaire #{id}</h3>

      <div className="mb-4">
        <div className="relative w-full md:w-1/3">
          <FaSearch size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800" />
          <input
            type="text"
            placeholder="Recherche produit / ville"
            onChange={handleFilter}
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none"
          />
        </div>
      </div>

      {loading ? <p>Chargement...</p> : (
        <DataTable
          columns={partnerColumns}
          data={filteredRequests}
          customStyles={customStyles}
          pagination
        />
      )}
    </div>
  );
};

export default AdminPartnerRequests;
