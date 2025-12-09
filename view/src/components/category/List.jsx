import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, CategoryButtons } from '../../utils/CategoryHelper';
import axios from 'axios';

const ListCategory = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/products/categories', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.data.success) {
        const data = response.data.categories.map((cat, index) => ({
          id: cat.id,
          name: cat.nom_categorie,
          action: <CategoryButtons _id={cat.id} onCategoryDeleted={fetchCategories} />,
          sno: index + 1,
        }));

        setCategories(data);
        setFilteredCategories(data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des catégories :', error);
      alert("Impossible de charger les catégories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filterCategories = (e) => {
    const searchValue = e.target.value.toLowerCase();
    const filtered = categories.filter((cat) =>
      cat.name.toLowerCase().includes(searchValue)
    );
    setFilteredCategories(filtered);
  };

  return (
    <div className="p-6 font-outfit">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Gestion des Catégories</h3>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center m-5 space-y-4 md:space-y-0">
        <div className="relative w-[60%] md:w-auto">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 md:text-[16px] border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none hover:border-slate-700 shadow-sm focus:shadow text-[12px]"
            placeholder="Rechercher une catégorie"
            onChange={filterCategories}
          />
        </div>

        <Link
          to="/admin-dashboard/add-category"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouvelle Catégorie
        </Link>
      </div>

      <div>
        <DataTable
          columns={columns}
          data={filteredCategories}
          progressPending={loading}
          customStyles={customStyles}
          progressComponent={<div>Chargement...</div>}
          pagination
        />
      </div>
    </div>
  );
};

const customStyles = {
  headCells: {
    style: {
      backgroundColor: '#ef4444',
      fontSize: '20px',
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
    },
  },
  rows: {
    style: {
      fontSize: '18px',
    },
  },
  cells: {
    style: {
      fontSize: '14px',
    },
  },
};

export default ListCategory;
