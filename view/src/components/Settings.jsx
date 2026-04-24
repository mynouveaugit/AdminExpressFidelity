import React, { useState, useEffect } from 'react';
import axios from 'axios';
// Remplacement de HiOutlineMail par HiOutlineEnvelope
import { HiOutlineUser, HiOutlineEnvelope, HiOutlineLockClosed, HiOutlineCheckCircle } from "react-icons/hi2";

const Settings = () => {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/auth/me', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        if (response.data.success) setUserData(response.data.user);
      } catch (error) {
        console.error('Erreur fetch user:', error);
      }
    };
    fetchUserData();
  }, []);

  const handleUpdate = async (key, value) => {
    setLoading(true);
    try {
      const res = await axios.put('http://localhost:3000/api/auth/update', { [key]: value }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.data.success) {
        setUserData(prev => ({ ...prev, [key]: value }));
        alert("Mis à jour avec succès ✅");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors de la mise à jour");
    } finally { setLoading(false); }
  };

  const handleUpdatePassword = async (currentPassword, newPassword) => {
    setLoading(true);
    try {
      const res = await axios.put('http://localhost:3000/api/auth/update', { currentPassword, newPassword }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.data.success) alert('Mot de passe modifié ! 🔐');
    } catch (err) {
      alert(err.response?.data?.message || "Erreur mot de passe");
    } finally { setLoading(false); }
  };

  if (!userData) return <div className="bg-[#24224A] min-h-screen flex items-center justify-center text-[#FFB930] font-bold">Chargement...</div>;

  return (
    <div className="bg-[#24224A] min-h-screen p-6 md:p-12 font-outfit text-[#FFFFFF]">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-black text-[#FFB930]">Paramètres du compte</h1>
          <p className="text-[#FFFFFF]/40">Gérez vos informations personnelles et votre sécurité</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card 
            icon={<HiOutlineUser size={24}/>}
            title="Nom Complet" 
            value={userData.name} 
            onUpdate={(val) => handleUpdate('name', val)} 
            loading={loading}
          />
          <Card 
            icon={<HiOutlineEnvelope size={24}/>} /* Modification ici */
            title="Adresse Email" 
            value={userData.email} 
            onUpdate={(val) => handleUpdate('email', val)} 
            loading={loading}
          />
          <div className="md:col-span-2">
            <PasswordCard onUpdatePassword={handleUpdatePassword} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Card = ({ title, value, onUpdate, loading, icon }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  return (
    <div className="bg-[#FFFFFF]/5 border border-[#FFFFFF]/10 rounded-[2rem] p-8 transition-all hover:border-[#7CB888]/30">
      <div className="flex items-center gap-3 mb-6 text-[#7CB888]">
        {icon}
        <h3 className="text-lg font-bold text-[#FFFFFF]/80">{title}</h3>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <input
            className="w-full bg-[#FFFFFF]/10 border-none rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-[#7CB888] text-[#FFFFFF]"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <div className="flex gap-2">
            <button onClick={() => { onUpdate(inputValue); setIsEditing(false); }} className="bg-[#7CB888] text-[#FFFFFF] px-4 py-2 rounded-xl font-bold flex-1">Enregistrer</button>
            <button onClick={() => setIsEditing(false)} className="bg-[#FFFFFF]/5 text-[#FFFFFF]/40 px-4 py-2 rounded-xl font-bold">Annuler</button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-xl font-semibold truncate max-w-[200px]">{value}</span>
          <button onClick={() => setIsEditing(true)} className="text-[#FFB930] hover:underline font-bold text-sm">Modifier</button>
        </div>
      )}
    </div>
  );
};

const PasswordCard = ({ onUpdatePassword, loading }) => {
  const [passwords, setPasswords] = useState({ current: '', new: '' });

  return (
    <div className="bg-[#FFFFFF]/5 border border-[#FFFFFF]/10 rounded-[2.5rem] p-8">
      <div className="flex items-center gap-3 mb-6 text-[#FFB930]">
        <HiOutlineLockClosed size={24}/>
        <h3 className="text-xl font-bold">Sécurité du compte</h3>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <input
          type="password"
          placeholder="Mot de passe actuel"
          className="bg-[#FFFFFF]/10 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-[#FFB930] text-[#FFFFFF]"
          onChange={(e) => setPasswords({...passwords, current: e.target.value})}
        />
        <input
          type="password"
          placeholder="Nouveau mot de passe"
          className="bg-[#FFFFFF]/10 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-[#FFB930] text-[#FFFFFF]"
          onChange={(e) => setPasswords({...passwords, new: e.target.value})}
        />
      </div>
      
      <button
        onClick={() => onUpdatePassword(passwords.current, passwords.new)}
        disabled={loading}
        className="w-full bg-[#7CB888] hover:opacity-90 text-[#FFFFFF] font-black py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
      >
        {loading ? "Traitement..." : <><HiOutlineCheckCircle size={22}/> Mettre à jour le mot de passe</>}
      </button>
    </div>
  );
};

export default Settings;