import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../../context/authContext'; 

const CustomerViewService = () => {
  const { id } = useParams(); // Récupération de l'ID depuis l'URL
  const [service, setService] = useState(null); // Stocker les données du service
  const [employees, setEmployees] = useState([]); // Stocker les données des employés
  const [selectUser, setSelectUser] = useState(null); // Stocker l'utilisateur sélectionné
  const navigate = useNavigate();
  const { User} = useAuth();
  // Récupération des données du service et des employés associés
  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        // Charger les données du service
        const serviceResponse = await axios.get(`http://localhost:3000/api/service/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (serviceResponse.data.success) {
          const serviceData = serviceResponse.data.service;
          setService(serviceData);

          // Charger les utilisateurs après avoir le service
          fetchUsers(serviceData.competenceId.competence);
        }
      } catch (error) {
        const errorMessage =
          error.response?.data?.error || 'Erreur lors du chargement des données.';
        alert(errorMessage);
      }
    };

    fetchServiceData();
  }, [id]);

  // Récupérer et filtrer les utilisateurs en fonction de la compétence du service
  const fetchUsers = async (serviceCompetence) => {
    try {
      // Charger les utilisateurs
      const response = await axios.get('http://localhost:3000/api/user', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.data.success) {
        const allUsers = response.data.Users;

        // Filtrer les utilisateurs dont une compétence correspond au service
        const filteredUsers = allUsers.filter((user) =>
          user.competences.some(
            (competence) =>
              competence.competenceId?.competence === serviceCompetence
          )
        );

        setEmployees(filteredUsers); // Mettre à jour les utilisateurs affichés
      }
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs :', error);
      if (error.response && !error.response.data.success) {
        alert(error.response.data.error);
      }
    }
  };

  // Fonction pour gérer la sélection d'un utilisateur
  const handleUserSelect = (userId) => {
    setSelectUser(userId);
  };

  // Fonction pour gérer la demande de service
  const handleRequestService = async (_id) => {
    if (!selectUser) {
      alert('Veuillez sélectionner un agent traitant.');
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:3000/api/servicePost/',
        {
          serviceId: service._id,
          userId: selectUser,
          demandeur: User._id
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (response.data.success) {
        alert('Demande de service envoyée avec succès!');
        navigate('/customer-dashboard'); // Rediriger après la réussite
      } else {
        alert('Erreur lors de la demande de service.');
      }
    } catch (error) {
      console.error('Erreur lors de la demande de service :', error);
      alert('Une erreur est survenue. Veuillez réessayer.');
    }
  };
  const handleImageClick = (_id) => {
    navigate(`/customer-dashboard/service/user/${_id}`); // Redirige vers une page basée sur l'ID du service
  };
  // Retourner un message de chargement pendant la récupération
  if (!service) {
    return <p className="text-center mt-10 text-gray-600">Chargement des informations du service...</p>;
  }

  return (
    <div className="font-outfit bg-gray-100 w-full min-h-screen p-6 pt-20 ml-10">
      {/* Bouton de retour - Affiché en haut */}
      <div className="mb-4 flex justify-between items-center ml-20">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-xl text-red-500 hover:text-red-800"
        >
          <FaArrowLeft size={20} className="mr-2" />
          Retour
        </button>
      </div>

      {/* Détails du service */}
      <div className="max-w-4xl mx-auto bg-white p-8 shadow rounded-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">{service.title}</h2>

        <div className="flex flex-col md:flex-row gap-6">
          <div>
            <img
              src={`http://localhost:3000/${service.image}`}
              alt={service.title}
              className="w-full h-auto max-h-64 rounded-md shadow"
            />
          </div>

          <div className="flex-grow">
            <p className="text-gray-700">
              <strong>Référence:</strong> {service.ref}
            </p>
            <p className="text-gray-700">
              <strong>Prix:</strong> {service.price} FCFA
            </p>
            <p className="text-gray-700">
              <strong>Description:</strong> {service.description}
            </p>
            <p className="text-gray-700">
              <strong>Compétence associée:</strong>{' '}
              {service.competenceId?.competence || 'Non spécifiée'}
            </p>
          </div>
        </div>

        {/* Dates et informations complémentaires */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <label className="text-sm font-medium text-gray-600">Date de création:</label>
            <p className="mt-1 text-gray-800">
              {new Date(service.createAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Dernière mise à jour:</label>
            <p className="mt-1 text-gray-800">
              {new Date(service.updateAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Liste des employés */}
      <div className="max-w-4xl mx-auto mt-8 bg-white p-8 shadow rounded-xl">
        <h3 className="text-2xl font-semibold text-gray-800 mb-4">
          Les Agents pouvant effectuer ce service
        </h3>
        {employees.length > 0 ? (
          <ul className="space-y-4">
            {employees.map((employee) => (
              <li
                key={employee._id}
                className={`flex items-center gap-4 p-4 bg-gray-50 rounded-lg shadow ${
                  selectUser === employee._id ? 'bg-green-100' : ''
                }`}
              >
                <img
                  src={`http://localhost:3000/${employee.profileImage}` || "https://via.placeholder.com/50"}
                  alt={employee.name}
                  className="h-12 w-12 rounded-full object-cover shadow cursor-pointer"
                  onClick={()=>handleImageClick(employee._id)} 
                />
                <div>
                  <p className="text-lg font-semibold text-gray-800">{employee.name}</p>
                  <p className="text-sm text-gray-600">{employee.profil || 'Position non spécifiée'}</p>
                </div>
                <button
                  onClick={() => handleUserSelect(employee._id)}
                  className="px-4 py-2 ml-auto bg-blue-500 text-white rounded-md hover:bg-blue-700"
                >
                  Sélectionner
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600">Aucun employé disponible pour ce service.</p>
        )}
      </div>

      {/* Bouton de demande de service */}
      <div className="max-w-4xl mx-auto bg-white p-2 shadow rounded-xl">
        <div className='flex flex-col space-y-4'>

    
        <button
          onClick={handleRequestService}
          className="mx-10 bg-blue-500 mb-10 text-white px-6 py-2 rounded-lg hover:bg-blue-700" >
          Demander le service
        </button>

        </div>
      </div>
    </div>
  );
};

export default CustomerViewService;
