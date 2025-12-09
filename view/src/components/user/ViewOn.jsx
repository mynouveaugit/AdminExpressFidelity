import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import DefaultImage from '../../assets/images/Default.png'; 

const ViewOn = () => {
  const { id } = useParams(); // Récupère l'ID de l'utilisateur à partir des paramètres de l'URL.
  const [user, setUser] = useState(null); // État pour stocker les données de l'utilisateur.
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/user/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          setUser(response.data.user); // Adaptez selon la réponse réelle de votre API.
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        }
      }
    };

    fetchUser();
  }, [id]);

  const handleBack = () => {
    navigate(-1); // Retourne à la page précédente.
  };

  // Afficher un message de chargement pendant la récupération des données
  if (!user) {
    return <p>Chargement des informations de l'utilisateur...</p>;
  }

  return (
    <div className="font-outfit bg-sky-100 w-full min-h-screen pt-4 pb-20 px-6 ml-10 mt-5">
      <button
        onClick={handleBack}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a]"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      <div className="max-w-4xl shadow-lg mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit">
        <h2 className="text-2xl mb-6">Détails de l'utilisateur: {user._id}</h2>

        <div className="flex flex-col md:flex-row items-center mb-6">
          <img
         src={`http://localhost:3000/${user.profileImage||'Default.png'}`}

            className="w-[12.5rem] h-[12rem] rounded-full border border-gray-300 shadow-sm mb-4 md:mb-0 md:mr-6"
          />
          <div className="m-10">
            <h3 className="text-xl font-semibold text-gray-900">{user.name}</h3>
            <p className="text-gray-700">{user.email}</p>
            <p className="text-gray-700">{user.telephone}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-900">Nom:</label>
            <p className="mt-1 text-gray-600">{user.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Email:</label>
            <p className="mt-1 text-gray-600">{user.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Téléphone:</label>
            <p className="mt-1 text-gray-600">{user.telephone}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Adresse:</label>
            <p className="mt-1 text-gray-600">{user.adresse}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Rôle:</label>
            <p className="mt-1 text-gray-600">{user.role}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Profile:</label>
            <p className="mt-1 text-gray-600">{user.profil}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Competence:</label>
            <ul className="mt-1 text-gray-600 list-disc list-inside">
              {user.competences.map((hour, index) => (
                <li key={index}>{hour.competenceId.competence}</li>
              ))}
            </ul>
        </div>
          <div>
            <label className="block text-sm font-medium text-gray-900">Date Enregistrement</label>
            <p className="mt-1 text-gray-600">{ new Date(user.createAt).toLocaleDateString() }</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewOn;
