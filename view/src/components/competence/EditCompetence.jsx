import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';

const EditCompetence = () => {
  const { id } = useParams(); // Récupération de l'ID
  const [competence, setCompetence] = useState({
    competence: '',
    reference: '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/competence/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          const { competence, reference } = response.data.competence;
          setCompetence({ competence, reference });
        }
      } catch (error) {
        alert('Erreur lors de la récupération des données. Veuillez réessayer.');
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCompetence({ ...competence, [name]: value });
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation locale
    if (!competence.competence || !competence.reference) {
      alert('Veuillez remplir tous les champs.');
      return;
    }

    try {
      const response = await axios.put(
        `http://localhost:3000/api/competence/${id}`,
        { ...competence },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (response.data.success) {
        alert('Compétence modifiée avec succès !');
        navigate('/admin-dashboard/competence');
      } else {
        alert('Échec de la modification de la compétence.');
      }
    } catch (error) {
      alert('Une erreur s\'est produite. Veuillez réessayer.');
    }
  };

  return (
    <div className="bg-sky-100 w-full h-screen pt-2 font-outfit">
      <button
        onClick={handleBack}
        className="m-5 flex text-xl items-center text-sky-800 hover:text-sky-800 mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>
      <div className="max-w-3xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-96 font-outfit">
        <h2 className="text-2xl font-bold mb-6">Modifier la compétence</h2>
        <form onSubmit={handleSubmit}>
          <div className="mt-3">
            <label htmlFor="competence" className="text-xl font-medium text-gray-700">
              Nom de la compétence
            </label>
            <input
              type="text"
              placeholder="Nom de la compétence"
              className="mt-1 w-full p-2 border border-gray-600 rounded-md"
              name="competence"
              value={competence.competence}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mt-3">
            <label htmlFor="reference" className="text-xl font-medium text-gray-700">
              Référence
            </label>
            <input
              type="text"
              placeholder="Référence"
              className="mt-1 w-full p-2 border border-gray-600 rounded-md"
              name="reference"
              value={competence.reference}
              onChange={handleChange}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full mt-6 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-md shadow-md"
          >
            Modifier
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditCompetence;
