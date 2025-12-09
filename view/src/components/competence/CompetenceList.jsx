import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, CompetenceButtons } from '../../utils/CompetenceHelper';
import axios from 'axios';

const CompetenceList = () => {
  const [competences,setcompetences] = useState([]);
  const [depLoading, setDepLoading] = useState(false);
  const [filteredcompetences, setFilteredcompetences] = useState([]);

  useEffect(() => {
    const oncompetencesDelete = async (id) => {
      // Recharge les départements après suppression
      fetchcompetences();
    };

    const fetchcompetences = async () => {
      setDepLoading(true); // Commence le chargement
      try {
        const response = await axios.get('http://localhost:3000/api/competence', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
    
        if (response.data.success) {
          // Créez le tableau de competences
          const data = response.data.Competences.map((traj) => ({
            _id: traj._id,
            competence: traj.competence || "N/A",
            reference: traj?.reference,
            createAt: traj.createAt ? new Date(traj.createAt) : new Date(),
            updateAt: traj.updateAt ? new Date(traj.updateAt) : new Date(),
            action: (
              <CompetenceButtons
                _id={traj._id}
                oncompetencesDelete={oncompetencesDelete}
              />
            ),
          }));
          
          console.log(data);
    
          // Trier les competences par date de mise à jour
          const sortedData = data.sort((a, b) => b.updateAt - a.updateAt);
    
          // Réattribuer l'index croissant après le tri
          const indexedData = sortedData.map((traj, index) => ({
            ...traj,
            sno: index + 1, // L'index commence à 1
          }));
    
          // Mettre à jour les états
          setcompetences(indexedData);
          setFilteredcompetences(indexedData);
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        } else {
          console.error('Erreur lors de la récupération des competences:', error);
        }
      } finally {
        setDepLoading(false); // Arrête le chargement
      }
    };
    

    fetchcompetences();
  }, []);
  const filterCompetence = (e) => {
    const records = competences.filter((traj) =>
      traj.competence.toLowerCase().includes(e.target.value.toLowerCase()));
    setFilteredcompetences(records);
  };
  

  return (
    <>
      <div className="font-outfit p-5 relative z-[1]">
        <div className="text-center">
          <h3 className="text-2xl font-bold">Manage Competences</h3>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-5">
          <div className="relative w-[60%] md:w-auto">
            <FaSearch
              size={18}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
            />
            <input
              type="text"
              className="w-full bg-transparent placeholder:text-slate-800 text-slate-700  md:text-[16px] border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none hover:border-slate-700 shadow-sm focus:shadow text-[12px]"
              placeholder="Recherche Départ ou Destination"
              onChange={filterCompetence}
            />
          </div>
          <Link
            to="/admin-dashboard/add-competence"
            className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
          >
            Nouveau Competence
          </Link>
        </div>
        {depLoading ? (
          <div className="flex justify-center">Chargement ...</div>
        ) : (
          <div className="w-full">
            <DataTable
              columns={columns}
              data={filteredcompetences}
              customStyles={customStyles}
              pagination
            />
          </div>
        )}
      </div>
    </>
  );
};

const customStyles = {
  rows: {
    style: {
      fontSize: '18px', // Taille du texte pour les lignes
      // Si vous voulez un texte plus épais
    },
  },
  headCells: {
    style: {
      backgroundColor: "#ef4444",
      fontSize: '20px', // Taille du texte pour les en-têtes
      // Texte en gras pour les en-têtes
      color: 'white', // Couleur du texte
    },
  },
  cells: {
    style: {
      fontSize: '14px', // Taille du texte pour les cellules
    },
  },
};

export default CompetenceList;
