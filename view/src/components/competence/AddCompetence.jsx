import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const AddCompetence = () => {
  const [competence, setcompetence] = useState({
    competence:'',
    reference: '',
  });

  const navigate = useNavigate();


  const handleChange = (e) => {
    const { name, value } = e.target;
    setcompetence({ ...competence, [name]: value });
  };

  const handleBack = () => {
    window.history.back();
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation locale
    if (!competence.competence || !competence.reference) {
      alert('Veuillez remplir tous les champs.');
      return;
    }
    try {
      const response = await axios.post(
        'http://localhost:3000/api/competence/add',
        { ...competence },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (response.data.success) {
        alert('Compétence ajoutée avec succès !');
        navigate('/admin-dashboard/competence');
      } else {
        alert('Échec de l\'ajout de la compétence.');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        alert(error.response.data.error); // Message d'erreur spécifique du serveur
      } else {
        alert('Une erreur s\'est produite. Veuillez réessayer.');
      }
    }
};

  return (
    <div className="bg-sky-100 w-full h-screen pt-2 font-outfit">
      <button
        onClick={handleBack}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>
      <div className="max-w-3xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-96 font-outfit">
        <h2 className="text-2xl font-bold mb-6">Ajouter un competence</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="competence" className="text-xl font-medium text-gray-700">
              Competence
            </label>
            <input
              type="text"
              placeholder="Entrer la competence"
              className="mt-1 w-full p-2 border border-gray-600 rounded-md"
              name="competence"
              onChange={handleChange}
              required
            />
           
          </div>
          <div>
            <label htmlFor="reference" className="text-xl font-medium text-gray-700">
              Reference
            </label>
            <input
              type="text"
              placeholder="Entrer la reference"
              className="mt-1 w-full p-2 border border-gray-600 rounded-md"
              name="reference"
              onChange={handleChange}
              required
            />
           
          </div>
         
          <button
            type="submit"
            className="w-full mt-6 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md shadow-md"
          >
            Ajouter competence
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddCompetence;
