import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  HiOutlineArrowLeft, 
  HiOutlineMapPin, 
  HiOutlineTruck, 
  HiOutlineBuildingOffice, 
  HiOutlineBuildingStorefront, // Correction ici
  HiOutlineShieldCheck, 
  HiOutlineIdentification, 
  HiOutlineBriefcase,
  HiOutlineEnvelope,
  HiOutlinePhone
} from 'react-icons/hi2';
import DefaultImage from '../../assets/images/Default.png';
import { MapContainer, TileLayer, Marker } from "react-leaflet";

const View = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 📌 Logique de fiabilité (Logique originale préservée)
  const getFiabiliteLabel = (value) => {
    if (value === null || value === undefined) return 'Non défini';
    const num = parseFloat(value);
    if (num < 0.33) return <span className="text-red-500 font-bold">Faible 🔴</span>;
    if (num < 0.66) return <span className="text-amber-500 font-bold">Moyen 🟡</span>;
    return <span className="text-emerald-500 font-bold">Haut 🟢</span>;
  };

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:3000/api/users/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });

        if (response.data.success) {
          const userData = response.data.user;
          setUser(userData);
          if (userData.role === "delivery") fetchTasks(userData.id);
        } else {
          setError("Impossible de récupérer l'utilisateur.");
        }
      } catch (err) {
        console.error('Erreur fetch user:', err);
        setError('Erreur lors du chargement des données.');
      } finally {
        setLoading(false);
      }
    };

    const fetchTasks = async (userId) => {
      try {
        const res = await axios.get(`http://localhost:3000/api/users/delivery/${userId}/tasks`);
        if (res.data.success) setTasks(res.data.tasks);
      } catch (err) {
        console.error("Erreur fetch tasks:", err);
      }
    };

    fetchUser();
  }, [id]);

  if (loading) return <div className="p-20 text-center animate-pulse text-[#7c3aed] font-black font-outfit">CHARGEMENT DU PROFIL...</div>;
  if (error || !user) return <div className="p-20 text-center text-red-500 font-bold font-outfit">❌ {error || "Utilisateur introuvable"}</div>;

  return (
    <div className="p-8 bg-[#f8fafc] min-h-screen font-outfit">
      {/* Retour */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 font-bold mb-8 hover:text-[#7c3aed] transition-all group">
        <div className="p-2 rounded-xl group-hover:bg-purple-50 transition-all">
          <HiOutlineArrowLeft size={20} />
        </div>
        Retour
      </button>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER : PROFIL HERO (Dark Navy Style) */}
        <div className="bg-[#0f172a] rounded-[2.5rem] p-8 md:p-12 text-white flex flex-col md:flex-row items-center gap-10 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#7c3aed] rounded-full blur-[120px] opacity-20 -mr-32 -mt-32"></div>
            <img src={user.image || DefaultImage} className="w-48 h-48 rounded-[2rem] object-cover border-4 border-white/10 shadow-2xl relative z-10" alt="Profile"/>
            <div className="relative z-10 text-center md:text-left flex-1">
                <span className="px-4 py-1.5 bg-[#7c3aed] text-white text-[10px] font-black uppercase tracking-widest rounded-full">{user.role}</span>
                <h1 className="text-4xl font-black mt-4">{user.firstname} {user.name}</h1>
                <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-6 text-gray-400 font-medium">
                    <span className="flex items-center gap-2"><HiOutlineEnvelope className="text-[#7c3aed]"/> {user.email}</span>
                    <span className="flex items-center gap-2"><HiOutlinePhone className="text-[#7c3aed]"/> {user.phone_number}</span>
                    <span className="flex items-center gap-2"><HiOutlineMapPin className="text-[#7c3aed]"/> {user.city}, {user.country}</span>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* COLONNE GAUCHE : INFOS GÉNÉRALES & MAP */}
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-black text-[#1e293b] mb-8 flex items-center gap-2 uppercase tracking-widest">
                        <HiOutlineIdentification className="text-[#7c3aed]" size={22}/> Informations de résidence
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <InfoItem label="Adresse Complète" value={user.address} />
                        <InfoItem label="Ville" value={user.city} />
                        <InfoItem label="Pays / Région" value={user.country} />
                        <InfoItem label="Identifiant Système" value={`#USR-${user.id}`} />
                    </div>
                </div>

                {/* LOGIQUE SPÉCIFIQUE : AGENCY / GEOLOCALISATION */}
                {user.role === "agency" && user.details && (
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                        <h3 className="text-lg font-black text-[#1e293b] mb-6 flex items-center gap-2 uppercase tracking-widest">
                            <HiOutlineMapPin className="text-[#7c3aed]" size={22}/> Localisation Agence
                        </h3>
                        <div className="flex gap-4 mb-6">
                            <Badge label="Pickup" active={user.details.can_pickup} />
                            <Badge label="Réception" active={user.details.can_receive} />
                        </div>
                        {user.details.latitude && (
                            <div className="rounded-[2rem] overflow-hidden border-4 border-[#f0f5ff] h-[350px] shadow-inner">
                                <MapContainer center={[parseFloat(user.details.latitude), parseFloat(user.details.longitude)]} zoom={13} style={{ height: "100%", width: "100%" }}>
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    <Marker position={[parseFloat(user.details.latitude), parseFloat(user.details.longitude)]} />
                                </MapContainer>
                            </div>
                        )}
                    </div>
                )}

                {/* LOGIQUE SPÉCIFIQUE : DELIVERY TASKS */}
                {user.role === "delivery" && (
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 overflow-hidden">
                        <h3 className="text-lg font-black text-[#1e293b] mb-6 flex items-center gap-2 uppercase tracking-widest">
                            <HiOutlineBriefcase className="text-[#7c3aed]" size={22}/> Missions Assignées
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-[#f8fafc] text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                                        <th className="p-5">Référence</th>
                                        <th className="p-5">Tarif</th>
                                        <th className="p-5">Mode</th>
                                        <th className="p-5">Statut</th>
                                        <th className="p-5 text-right">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {tasks.map(t => (
                                        <tr key={t.task_id} className="text-sm font-medium text-gray-600 hover:bg-[#fcfdff] transition-colors">
                                            <td className="p-5 font-bold text-[#1e293b]">{t.reference}</td>
                                            <td className="p-5 font-black text-[#7c3aed]">{t.tarif} F</td>
                                            <td className="p-5 text-xs">{t.mode_livraison}</td>
                                            <td className="p-5">
                                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${t.task_status === 'Terminé' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                                    {t.task_status}
                                                </span>
                                            </td>
                                            <td className="p-5 text-right text-xs text-gray-400 font-bold">{new Date(t.date).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {tasks.length === 0 && <p className="text-center py-12 text-gray-400 italic font-medium">Aucun historique d'activité disponible.</p>}
                        </div>
                    </div>
                )}
            </div>

            {/* COLONNE DROITE : SPÉCIFICATIONS MÉTIER */}
            <div className="space-y-8">
                {user.details && (
                    <div className="bg-[#7c3aed] text-white rounded-[2.5rem] p-8 shadow-xl shadow-purple-500/20 relative overflow-hidden">
                        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <h3 className="font-black mb-8 uppercase text-xs tracking-[0.2em] border-b border-white/20 pb-4 flex items-center gap-2">
                             Détails {user.role}
                        </h3>
                        <div className="space-y-8 relative z-10">
                            {user.role === "seller" && (
                              <div className="flex items-start gap-4">
                                <HiOutlineBuildingStorefront size={24} className="mt-1 text-purple-200"/>
                                <InfoItemWhite label="Nom commercial" value={user.details.store_name} />
                              </div>
                            )}
                            
                            {user.role === "delivery" && (
                                <>
                                    <div className="flex items-start gap-4">
                                      <HiOutlineShieldCheck size={24} className="mt-1 text-emerald-300"/>
                                      <InfoItemWhite label="Caution déposée" value={`${user.details.caution} FCFA`} />
                                    </div>
                                    <div className="pl-10">
                                        <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-2">Indice de Fiabilité</p>
                                        <div className="text-sm bg-white/10 p-3 rounded-2xl inline-block border border-white/10 font-bold">
                                          {getFiabiliteLabel(user.details.niveau_fiabilite)}
                                        </div>
                                    </div>
                                    <div className="mt-6">
                                        <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-4 ml-1">Document d'identité (CNI)</p>
                                        <img src={user.details.cni} className="w-full rounded-2xl border-2 border-white/20 shadow-lg hover:scale-[1.02] transition-transform cursor-pointer" alt="CNI"/>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

// Sous-composants utilitaires pour la clarté
const InfoItem = ({ label, value }) => (
  <div className="space-y-2">
    <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.15em]">{label}</p>
    <p className="text-[#1e293b] font-extrabold text-sm border-b border-gray-50 pb-2">{value || 'Non renseigné'}</p>
  </div>
);

const InfoItemWhite = ({ label, value }) => (
  <div className="space-y-1">
    <p className="text-white/50 text-[10px] font-black uppercase tracking-widest">{label}</p>
    <p className="text-white font-black text-xl leading-tight">{value || 'N/A'}</p>
  </div>
);

const Badge = ({ label, active }) => (
  <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 ${active ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-500 border border-red-100'}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
    {label}: {active ? "OUI" : "NON"}
  </span>
);

export default View;