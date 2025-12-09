import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft, FaGraduationCap, FaRoute } from 'react-icons/fa'; // Import de l'icône FaRoute pour représenter le competence

const ViewCompetence = () => {
  const { id } = useParams(); // Récupère l'ID du competence depuis l'URL
  const [competence, setcompetence] = useState(null); // État pour stocker les données du competence
  const navigate = useNavigate();

  useEffect(() => {
    const fetchcompetence = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/competence/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          setcompetence(response.data.competence); // Adaptez selon la structure de votre réponse API
          console.log(competence)
        }
      } catch (error) {
        if (error.response && error.response.data) {
          alert(error.response.data.message);
        } else {
          alert("Une erreur est survenue lors de la récupération du competence.");
        }
      }
    };

    fetchcompetence();
  }, [id]);

  const handleBack = () => {
    navigate(-1); // Retourne à la page précédente
  };

  // Afficher un message de chargement pendant la récupération des données
  if (!competence) {
    return <p>Chargement des informations du competence...</p>;
  }

  return (
    <div className="font-outfit bg-sky-100 w-full min-h-screen pt-4 pb-20 px-6">
      <button
        onClick={handleBack}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-sky-600"
      >
       
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      <div className="max-w-4xl shadow-lg mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit">
        <h2 className="text-2xl mb-6 font-bold text-gray-900">
          Détails du competence  N° : {competence._id}
        </h2>

        <div className="flex flex-col md:flex-row items-center mb-6  border-sky-300 bg-gray-300 shadow-sm">
          {/* Icône de competence */}
          <div className="w-[12.5rem] h-[12rem] flex items-center justify-center border  mb-4 md:mb-0 md:mr-6 ">
            <FaGraduationCap  size={60} className="text-[#ef4444]"  />

          </div>
          <div className="m-10">
            <h3 className="text-xl font-semibold text-gray-900">Competence : {competence.competence}</h3>
            <p className="text-gray-700">
              Réference : {competence.reference || 'Non spécifié'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewCompetence;
