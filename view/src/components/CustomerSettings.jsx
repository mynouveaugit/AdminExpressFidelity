import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CustomerSettings = () => {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/auth/me', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (response.data.success) {
          setUserData(response.data.user);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des données utilisateur :', error);
      }
    };

    fetchUserData();
  }, []);

  const handleUpdate = async (key, value) => {
    setLoading(true);
    try {
      const updatedData = { [key]: value };
      const response = await axios.put(
        'http://localhost:3000/api/auth/update',
        updatedData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      if (response.data.success) {
        setUserData((prev) => ({ ...prev, [key]: value }));
        alert(`${key.charAt(0).toUpperCase() + key.slice(1)} mis à jour avec succès.`);
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour :', error);
      alert('Erreur lors de la mise à jour, veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };


  const handleUpdatePassword = async (currentPassword, newPassword) => {
    setLoading(true);
    try {
      const response = await axios.put(
        'http://localhost:3000/api/auth/update',
        { currentPassword, newPassword },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      if (response.data.success) {
        alert('Mot de passe mis à jour avec succès.');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du mot de passe :', error);
      alert("Erreur : mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };


  if (!userData) {
    return <div>Chargement des paramètres...</div>;
  }

  return (
    <div className="mt-1 ml-10 bg-sky-100 w-full min-h-screen p-10 pt-[3rem] rounded-md font-outfit">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 p-6 ">
        {/* Carte pour le Nom */}
        <Card
          title="Nom"
          value={userData.name}
          onUpdate={(newValue) => handleUpdate('name', newValue)}
          loading={loading}
        />

        {/* Carte pour l'Email */}
        <Card
  title="Email"
  value={userData.email.length > 8 ? `${userData.email.substring(0, 8)}...` : userData.email}
  onUpdate={(newValue) => handleUpdate('email', newValue)}
  loading={loading}
/>

<PasswordCard onUpdatePassword={handleUpdatePassword} loading={loading} />

      </div>
    </div>
  );
};

// Composant générique pour les cartes
const Card = ({ title, value, onUpdate, loading, placeholder = '', type = 'text' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  const handleSave = () => {
    if (inputValue && inputValue !== value) {
      onUpdate(inputValue);
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-6">
      <h3 className="text-lg font-bold mb-4">{title}</h3>
      {isEditing ? (
        <div className="flex items-center space-x-4">
          <input
            type={type}
            placeholder={placeholder || `Modifier votre ${title.toLowerCase()}`}
            className="border p-2 rounded-md w-full"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button
            className="bg-sky-600 text-white px-4 py-2 rounded-md hover:bg-sky-700"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-gray-700">{value}</span>
          <button
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300"
            onClick={() => setIsEditing(true)}
          >
            Modifier
          </button>
        </div>
      )}
    </div>
  );
};




const PasswordCard = ({ onUpdatePassword, loading }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSave = () => {
    if (currentPassword && newPassword) {
      onUpdatePassword(currentPassword, newPassword);
    } else {
      alert('Veuillez remplir tous les champs.');
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-6">
      <h3 className="text-lg font-bold mb-4">Modifier le mot de passe</h3>
      <input
        type="password"
        placeholder="Mot de passe actuel"
        className="border p-2 rounded-md w-full mb-2"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />
      <input
        type="password"
        placeholder="Nouveau mot de passe"
        className="border p-2 rounded-md w-full mb-2"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <button
        className="bg-sky-600 text-white px-4 py-2 rounded-md hover:bg-sky-700"
        onClick={handleSave}
        disabled={loading}
      >
        {loading ? 'Enregistrement...' : 'Enregistrer'}
      </button>
    </div>
  );
};
export default CustomerSettings;
