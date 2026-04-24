import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineUsers } from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, UserButtons } from '../../utils/UserHelper';
import axios from 'axios';

const List = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [userLoading, setUserLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    setUserLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/users', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (response.data.success) {
        console.log("Utilisateurs récupérés :", response.data.Users);
        const data = response.data.Users.map((user, index) => ({
          id: user.id,
          sno: index + 1,
          name: user.name || 'Inconnu',
          city: user.city || 'N/A',
          country: user.country || 'N/A',
          telephone: user.phone_number || 'N/A',
          email: user.email || 'N/A',
          address: user.address || 'N/A',
          role: user.role || 'N/A',
          status: user.status || 'empty',
          image: user.image || 'https://i.ibb.co/bjTyLQP6/alexander-hipp-i-EEBWg-Y-6l-A-unsplash.jpg',
        action: <UserButtons _id={user.id} status={user.status} onUserUpdated={fetchUsers} />,
        }));
        setUsers(data);
        setFilteredUsers(data);
      }
    } catch (error) {
      console.error('Erreur chargement utilisateurs :', error);
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  // Filtrage intégral (Nom, Téléphone, Email)
  useEffect(() => {
    const term = search.toLowerCase();
    setFilteredUsers(users.filter(u => 
      u.name.toLowerCase().includes(term) || 
      u.telephone.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    ));
  }, [search, users]);

  const customStyles = {
    headRow: { style: { backgroundColor: '#0f172a', minHeight: '56px', borderBottomWidth: '0px' } },
    headCells: { style: { color: '#ffffff', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' } },
    rows: { style: { fontSize: '14px', fontWeight: '500', color: '#475569', minHeight: '60px', '&:hover': { backgroundColor: '#f8fafc' } } },
  };

  return (
    <div className="p-8 bg-[#f8fafc] min-h-full font-outfit">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#7c3aed] mb-1">
            <HiOutlineUsers size={20} />
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Annuaire Système</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1e293b]">Management Utilisateur</h1>
        </div>
        <Link to="/admin-dashboard/add-user" className="flex items-center gap-2 px-6 py-3 bg-[#7c3aed] text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:bg-[#6d28d9] transition-all text-sm">
          <HiOutlinePlus size={18}/> Nouveau Utilisateur
        </Link>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex items-center">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none transition-all placeholder-gray-400 font-medium" 
            placeholder="Chercher par nom, téléphone, email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
        <DataTable 
          columns={columns} 
          data={filteredUsers} 
          progressPending={userLoading} 
          pagination 
          customStyles={customStyles}
          noDataComponent={<div className="p-10 text-gray-400 italic">Aucun utilisateur trouvé</div>}
        />
      </div>
    </div>
  );
};

export default List;