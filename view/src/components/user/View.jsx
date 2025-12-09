import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import DefaultImage from '../../assets/images/Default.png';
import { MapContainer, TileLayer, Marker } from "react-leaflet";

const View = () => {
  const getFiabiliteLabel = (value) => {
    if (value === null || value === undefined) return 'Non défini';
    const num = parseFloat(value);
    if (num < 0.33) return 'Faible 🔴';
    if (num < 0.66) return 'Moyen 🟡';
    return 'Haut 🟢';
  };

  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();


const [tasks, setTasks] = useState([]);

useEffect(() => {
  const fetchTasks = async () => {
    if (user?.role !== "delivery") return;
    try {
      const res = await axios.get(`http://localhost:3000/api/users/delivery/${user.id}/tasks`);
      if (res.data.success) {
        setTasks(res.data.tasks);
        console.log("Tâches récupérées :", res.data.tasks)
      }
    } catch (err) {
      console.error("Erreur récupération tâches :", err);
    }
  };
  fetchTasks();
}, [user]);



  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`http://localhost:3000/api/users/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          setUser(response.data.user);
          console.log(response.data.user)
        } else {
          setError("Impossible de récupérer l'utilisateur.");
        }
      } catch (err) {
        console.error('Erreur lors de la récupération de l\'utilisateur:', err);
        setError('Erreur lors du chargement des données utilisateur.');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const handleBack = () => navigate(-1);

  if (loading) return <p>Chargement des informations de l'utilisateur...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!user) return <p className="text-gray-600">Utilisateur introuvable.</p>;

  return (
    <div className="font-outfit bg-sky-100 w-full min-h-screen pt-4 pb-20 px-6">
      <button
        onClick={handleBack}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a]"
      >
        <FaArrowLeft size={20} className="mr-2" /> Retour
      </button>

      <div className="max-w-4xl shadow-lg mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit">
        <h2 className="text-2xl mb-6">
          Détails de l'utilisateur ({user.role})
        </h2>

        <div className="flex flex-col md:flex-row items-center mb-6">
          <img
            src={user.image || DefaultImage}
            alt="User profile"
            className="w-[12.5rem] h-[12rem] rounded-full border border-gray-300 shadow-sm mb-4 md:mb-0 md:mr-6"
          />
          <div className="m-10">
            <h3 className="text-xl font-semibold text-gray-900">{user.name} {user.firstname}</h3>
            <p className="text-gray-700">{user.email}</p>
            <p className="text-gray-700">{user.phone_number}</p>
          </div>
        </div>

        {/* Champs de base */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Detail label="Nom" value={user.name} />
          <Detail label="Prénom" value={user.firstname} />
          <Detail label="Email" value={user.email} />
          <Detail label="Téléphone" value={user.phone_number} />
          <Detail label="Adresse" value={user.address} />
          <Detail label="Pays" value={user.country} />
          <Detail label="Ville" value={user.city} />
          <Detail label="Rôle" value={user.role} />
        </div>

        {/* Champs spécifiques */}
        {user.details && (
          <div className="mt-8 p-4 border-t border-gray-300">
            <h3 className="text-xl font-semibold mb-4">Détails {user.role}</h3>

            {user.role === "admin" && (
              <p className="text-gray-700">👑 Administrateur système</p>
            )}

            {user.role === "seller" && (
              <Detail label="Nom de boutique" value={user.details.store_name || 'Non défini'} />
            )}

            {user.role === "delivery" && (
              <>
                <Detail label="Caution" value={user.details.caution || 'Non défini'} />
                <Detail
                  label="Niveau de Fiabilité"
                  value={
                    user.details?.niveau_fiabilite !== undefined
                      ? getFiabiliteLabel(user.details.niveau_fiabilite)
                      : 'Non défini'
                  }
                />
                <div>
                  <h3>Carte d’identité</h3>
                  <img 
                    src={user.details.cni} 
                    alt={`Carte d'identité de ${user.name}`} 
                    style={{ maxWidth: "400px", border: "1px solid #ddd", borderRadius: "8px" }} 
                  />
                </div>
              </>
            )}

            {user.role === "agency" && (
              <>
                <Detail label="Peut récupérer (pickup)" value={user.details.can_pickup ? "Oui ✅" : "Non ❌"} />
                <Detail label="Peut recevoir" value={user.details.can_receive ? "Oui ✅" : "Non ❌"} />
                <Detail label="Latitude" value={user.details.latitude || "Non définie"} />
                <Detail label="Longitude" value={user.details.longitude || "Non définie"} />

                {user.details.latitude && user.details.longitude && (
                  <div className="mt-4">
                    <h3 className="text-lg font-semibold mb-2">Localisation sur la carte</h3>
                    <MapContainer
                      center={[parseFloat(user.details.latitude), parseFloat(user.details.longitude)]}
                      zoom={13}
                      style={{ height: "300px", width: "100%", borderRadius: "8px" }}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[parseFloat(user.details.latitude), parseFloat(user.details.longitude)]} />
                    </MapContainer>
                  </div>
                )}
              </>
            )}
          </div>
        )}

{user.role === "delivery" && (
  <div className="mt-8">
    <h3 className="text-xl font-semibold mb-4">📦 Liste des tâches associées</h3>

    {tasks.length > 0 ? (
      <table className="w-full border border-gray-300 rounded-lg overflow-hidden">
        <thead className="bg-sky-100">
          <tr>
            <th className="py-2 px-4 text-left">Référence</th>
            <th className="py-2 px-4 text-left">Partenaire</th>
            <th className="py-2 px-4 text-left">Tarif</th>
            <th className="py-2 px-4 text-left">Mode Livraison</th>
            <th className="py-2 px-4 text-left">Mode Paiement</th>
            <th className="py-2 px-4 text-left">Date</th>
            <th className="py-2 px-4 text-left">Statut</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.task_id} className="border-t hover:bg-gray-50">
              <td className="py-2 px-4">{task.reference}</td>
              <td className="py-2 px-4">{task.nom_partner}</td>
              <td className="py-2 px-4">{task.tarif} FCFA</td>
              <td className="py-2 px-4">{task.mode_livraison}</td>
              <td className="py-2 px-4">{task.mode_paiement}</td>
              <td className="py-2 px-4">{new Date(task.date).toLocaleDateString()}</td>
              <td className="py-2 px-4">{task.task_status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    ) : (
      <p className="text-gray-500">Aucune tâche trouvée pour ce livreur.</p>
    )}
  </div>
)}






      </div>
    </div>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <label className="block text-sm font-medium text-gray-900">{label} :</label>
    <p className="mt-1 text-gray-600">{value || 'Non renseigné'}</p>
  </div>
);

export default View;
