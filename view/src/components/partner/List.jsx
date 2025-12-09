import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import DataTable from 'react-data-table-component';
import axios from 'axios';
import { columns } from '../../utils/AdminPartnerHelper';

const AdminPartnerList = () => {
  const [partners, setPartners] = useState([]);
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/partners', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      console.log('Partenaires récupérés: ', response.data);

 const data = response.data.map((partner, index) => ({
  sno: index + 1,
  id_partner: partner.id_partner,
  nom_partner: partner.nom_partner,
  success_rate: partner.success_rate,
  deadline: partner.deadline,
  type_partner: partner.type_partner,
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


  const fetchPartnersIntegre = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/requestpartner/partners/with-requests', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      console.log('Partenaires Integres récupérés: ', response.data);

  
    } catch (error) {
      console.error('Erreur lors de la récupération des partenaires:', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchPartners();
    fetchPartnersIntegre();
  }, []);

  const filterPartners = (e) => {
    const search = e.target.value.toLowerCase();
    const filtered = partners.filter((partner) =>
      partner.name.toLowerCase().includes(search)
    );
    setFilteredPartners(filtered);
  };

  return (
    <div className="font-outfit p-5">
      <h3 className="text-2xl font-bold text-center mb-4">Liste des Partenaires de Livraison</h3>

      <div className="flex flex-col md:flex-row justify-between items-center m-5 space-y-4 md:space-y-0">
        <div className="relative w-full md:w-1/3">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            placeholder="Recherche partenaire"
            onChange={filterPartners}
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none"
          />

          
        </div>
              <Link
                  to="/admin-dashboard/add-partner"
                  className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
                >
                  Nouveau partner
                </Link>

                 <Link
                  to="/admin-dashboard/vehicule"
                  className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
                >
                  Liste des Vehicules
                </Link>


                 <Link
                  to="/admin-dashboard/tasks"
                  className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
                >
                  Liste des Taches de livraisons
                </Link>
           
      </div>
      

      {loading ? (
        <p>Chargement des partenaires...</p>
      ) : (
        <DataTable
          columns={columns}
          data={filteredPartners}
          customStyles={customStyles}
          pagination
        />
      )}
    </div>
  );
};

const customStyles = {
  rows: { style: { fontSize: '14px' } },
  headCells: {
    style: { backgroundColor: '#ef4444', color: 'white', fontSize: '15px' },
  },
  cells: { style: { fontSize: '13px' } },
};

export default AdminPartnerList;

// Importez PartnerButtons :
import { PartnerButtons } from '../../utils/AdminPartnerHelper';import { Link } from 'react-router-dom';

