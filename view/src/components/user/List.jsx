import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, UserButtons } from '../../utils/UserHelper';
import axios from 'axios';

const List = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [userLoading, setUserLoading] = useState(false);


  const fetchUsers = async () => {
    setUserLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/users', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
console.log('Réponse de l\'API:', response.data);
      if (response.data.success) {
        const data = response.data.Users.map((user) => ({
          id: user.id,
          name: user.name || 'Unknown',
          city: user.city|| 'N/A',
          country: user.country || 'N/A',
          telephone: user.phone_number || 'N/A',
          email: user.email || 'N/A',
          address: user.address || 'N/A',
          role: user.role || 'N/A',
          image: user.image || 'https://i.ibb.co/bjTyLQP6/alexander-hipp-i-EEBWg-Y-6l-A-unsplash.jpg',
          type: user.type || 'N/A',
          action: <UserButtons _id={user.id} onUserDeleted={fetchUsers} />, // Rechargement après suppression
        }));



        const indexedData = data.map((user, index) => ({
          ...user,
          sno: index + 1,
        }));
        // Mettre à jour les états avec les données indexées
        setUsers(indexedData);
        setFilteredUsers(indexedData);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs :', error);
      if (error.response && !error.response.data.success) {
        alert(error.response.data.error);
      }
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filterUsers = (e) => {
    const searchValue = e.target.value.toLowerCase();
    const filtered = users.filter((user) => {
      const matchesName = user.name.toLowerCase().includes(searchValue);
      const matchesTelephone =
        user.telephone && user.telephone.toLowerCase().includes(searchValue);
      const matchesUpdateDate =
        user.updateAt &&
        new Date(user.updateAt).toLocaleDateString().includes(searchValue);

      return matchesName || matchesTelephone || matchesUpdateDate;
    });
    setFilteredUsers(filtered);
  };

  return (
    <div className="p-6 font-outfit">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Management Utilisateur</h3>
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
            placeholder="Recherche Nom-Numero-Note"
            onChange={filterUsers}
          />
        </div>
     

        <Link
          to="/admin-dashboard/add-user"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouveau Utilisateur
        </Link>
     


      </div>
      <div>
        <DataTable
          columns={columns}
          data={filteredUsers}
          progressPending={userLoading}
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

export default List;
