import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, ServiceButtons } from '../../utils/EmpServicePostHelper';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/authContext'; 

const EmpServiceListPost = () => {
  const [Services, setServices] = useState([]);
  const [loading, setLoading] = useState(true); // Définir à true au début
  const [filteredServices, setFilteredServices] = useState([]);
  const { User} = useAuth();
  const [user, setUser] = useState(null); // État pour stocker les données de l'utilisateur.

  const fetchServices = async () => {
    if (!user) return; // Attendez que les données utilisateur soient chargées
  
    setLoading(true); // Charger les services

    try {
      const response = await axios.get("http://localhost:3000/api/servicepost", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
  
      if (response.data.success) {
        // Récupérer les compétences de l'utilisateur
        console.log("ffh",response.data.servicePosts)
        const userServices = response.data.servicePosts.filter(
          (servicePost) => servicePost.userId._id == User._id
        ); 
        console.log("ffh",userServices)

         // console.log("ffh",userServices)
        const data = userServices?.map((service, index) => ({
          _id: service._id,
          sno: index + 1,
          title: service.serviceId.title || 'N/A',
          competence: service.serviceId.competenceId.competence || 'N/A',
          phone: service.demandeur.telephone || 'N/A',
          updateAt: service.updateAt ? new Date(service.updateAt) : new Date(),         
          date: service.createAt ? new Date(service.createAt) : new Date(),
          action: (
            <ServiceButtons
              _id={service._id}
              onServiceDelete={handleDelete}
            />
          ),
        }));
  
        // Trier par date de mise à jour
        const sortedData = data.sort((a, b) => b.updateAt - a.updateAt);
  
        // Réattribuer les indices après le tri
        const indexedData = sortedData.map((service, index) => ({
          ...service,
          sno: index + 1, // Commence à 1
        }));
  
        setServices(indexedData);
        setFilteredServices(indexedData);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des services :', error);
    } finally {
      setLoading(false); // Fin du chargement
    }
  };
  
  const fetchUser = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/user/${User._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des informations utilisateur :', error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [User]);
  
  useEffect(() => {
    // Socket.IO pour les notifications en temps réel
    const socket = io('http://localhost:3000'); // Remplacez par votre backend URL

    // Écoute les événements de mise à jour des utilisateurs
    socket.on('Service_added', (newService) => {
      console.log('Nouvel Voyage reçu via socket:',newService);
      fetchServices(); // Met à jour les services après l'ajout
    });

    return () => socket.disconnect(); // Nettoyage
  }, []);

  useEffect(() => {
    if (user) {
      fetchServices();
    }
  }, [user]); // Dépendance sur "user"
  
  const handleDelete = (id) => {
    fetchServices();
  };

  const filterServices = (e) => {
    const search = e.target.value.toLowerCase();
    const filtered = Services.filter(
      (Service) =>
        Service.title.toLowerCase().includes(search) ||
        Service.competence.toLowerCase().includes(search)
    );
    setFilteredServices(filtered);
  };

  return (
    <div className="font-outfit p-5 relative z-[1]">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Management des Taches  </h3>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-5">
        <div className="relative w-[60%] md:w-auto">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 md:text-[16px] border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none hover:border-slate-700 shadow-sm focus:shadow text-[12px]"
            placeholder="Recherche Titre ou competence"
            onChange={filterServices}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center">Chargement...</div> // Afficher pendant le chargement
      ) : (
<div className="w-full px-4 py-4 overflow-x-auto max-h-[500px]">
  <DataTable
    columns={columns}
    data={filteredServices.length > 0 ? filteredServices : []}
    customStyles={customStyles}
    pagination
  />
</div>

      )}
    </div>
  );
};

// Styles personnalisés pour DataTable
const customStyles = {
  rows: {
    style: {
      fontSize: '15px',
    },
  },
  headCells: {
    style: {
      backgroundColor: '#ef4444',
      fontSize: '15px',
      color: 'white',
    },
  },
  cells: {
    style: {
      fontSize: '14px',
    },
  },
};

export default EmpServiceListPost;
