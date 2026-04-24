import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  HiOutlineArrowLeft, 
  HiOutlineMapPin, 
  HiOutlineTruck, 
  HiOutlineShieldCheck, 
  HiOutlineIdentification, 
  HiOutlineBriefcase, 
  HiOutlinePhone, 
  HiOutlineCalendar,
  HiOutlineArchiveBox 
} from 'react-icons/hi2';
import DefaultImage from '../../assets/images/Default.png';

const ViewDelivery = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const resUser = await axios.get(`http://localhost:3000/api/users/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        
        if (resUser.data.success) {
          const userData = Array.isArray(resUser.data.user) ? resUser.data.user[0] : resUser.data.user;
          setUser(userData);

          const resTasks = await axios.get(`http://localhost:3000/api/users/delivery/${id}/tasks`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          
          if (resTasks.data.success || Array.isArray(resTasks.data)) {
            const tasksData = resTasks.data.success ? resTasks.data.tasks : resTasks.data;
            const sortedTasks = [...tasksData].sort((a, b) => new Date(b.date) - new Date(a.date));
            setTasks(sortedTasks);
          }
        }
      } catch (err) { 
        console.error(err); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchAll();
  }, [id]);

  if (loading) return <div className="p-20 text-center text-[#7CB888] font-black animate-pulse bg-[#24224A] min-h-screen">CHARGEMENT...</div>;
  if (!user) return <div className="p-20 text-center font-bold text-[#FFB930] bg-[#24224A] min-h-screen">Livreur introuvable.</div>;

  const quartierCommune = user.quartier ? `${user.quartier}, ${user.city}` : user.address;
  const lastDeliveryDate = tasks.length > 0 ? new Date(tasks[0].date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : "Aucune livraison";
  const registrationDate = user.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : "Non renseignée";

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] mb-8 hover:text-[#FFB930] transition-colors">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLONNE GAUCHE */}
        <div className="lg:col-span-1 space-y-8">
            
            {/* Profil Principal */}
            <div className="bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] p-8 text-center text-[#FFFFFF] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-[#C54897]"></div>
                <img src={user.image || DefaultImage} className="w-32 h-32 rounded-3xl mx-auto object-cover border-4 border-[#FFFFFF]/10 mb-4" alt="Profile"/>
                <h2 className="text-2xl font-black text-[#FFB930]">{user.firstname} {user.name}</h2>
                <p className="text-[#C54897] text-xs uppercase tracking-widest mt-1">
                  {user.details?.statut === 'Freelance' ? 'Livreur Freelance' : 'Livreur Agence'}
                </p>
                <p className="text-[#FFFFFF]/50 text-xs mt-1">{user.email}</p>
                
                <div className="mt-8 space-y-4 text-left border-t border-[#FFFFFF]/20 pt-6">
                    <div className="flex items-center gap-3 text-sm text-[#FFFFFF]">
                        <HiOutlinePhone className="text-[#7CB888]"/> {user.phone_number}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[#FFFFFF]">
                        <HiOutlineTruck className="text-[#7CB888]"/> 
                        <span className="truncate" title={user.details?.id_vehicule}>
                          {user.details?.nomVehicule || (user.details?.id_vehicule ? `Véhicule assigné` : 'Véhicule non assigné')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Détails & Activité */}
            <div className="bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] p-8 shadow-sm">
                <h3 className="font-black uppercase text-xs tracking-widest mb-6 border-b border-[#FFFFFF]/20 pb-4 text-[#FFFFFF] flex items-center gap-2">
                    <HiOutlineMapPin className="text-[#7CB888]" size={18}/> Détails & Activité
                </h3>
                <div className="space-y-5">
                    <div>
                        <p className="text-[#FFFFFF]/50 text-[10px] uppercase tracking-wider mb-1">Adresse (Quartier & Commune)</p>
                        <p className="text-[#FFFFFF] text-sm">{quartierCommune}</p>
                        <p className="text-xs text-[#FFFFFF]/50">{user.country}</p>
                    </div>
                    <div>
                        <p className="text-[#FFFFFF]/50 text-[10px] uppercase tracking-wider mb-1">Dernière Livraison</p>
                        <div className="flex items-center gap-2 text-[#FFFFFF] text-sm">
                          <HiOutlineBriefcase className="text-[#C54897]"/> {lastDeliveryDate}
                        </div>
                    </div>
                    <div>
                        <p className="text-[#FFFFFF]/50 text-[10px] uppercase tracking-wider mb-1">Date d'inscription</p>
                        <div className="flex items-center gap-2 text-[#FFFFFF] text-sm">
                          <HiOutlineCalendar className="text-[#C54897]"/> {registrationDate}
                        </div>
                    </div>
                </div>
            </div>

            {/* Garantie & Caution */}
            <div className="bg-[#C54897] rounded-[2.5rem] p-8 text-[#FFFFFF] shadow-lg">
                <h3 className="font-black uppercase text-xs tracking-widest mb-6 border-b border-[#FFFFFF]/20 pb-4 flex items-center gap-2">
                  <HiOutlineShieldCheck size={18}/> Garantie & Caution
                </h3>
                <div className="space-y-6">
                    <div>
                        <p className="text-[#FFFFFF]/60 text-[10px] uppercase">Montant Caution</p>
                        <p className="text-2xl font-black">{user.details?.caution || 0} FCFA</p>
                    </div>
                    <div>
                        <p className="text-[#FFFFFF]/60 text-[10px] uppercase">Score Fiabilité</p>
                        <p className="text-sm bg-[#24224A]/50 inline-block px-3 py-1 rounded-full mt-1">
                            {user.details?.niveau_fiabilite ? `${(user.details.niveau_fiabilite * 100).toFixed(0)}%` : 'Non évalué'}
                        </p>
                    </div>
                    {user.details?.cni && (
                        <div className="mt-4">
                            <p className="text-[#FFFFFF]/60 text-[10px] uppercase mb-2 flex items-center gap-2">
                              <HiOutlineIdentification size={14}/> Pièce d'Identité (CNI)
                            </p>
                            <a href={user.details.cni} target="_blank" rel="noopener noreferrer">
                              <img src={user.details.cni} className="w-full rounded-xl border-2 border-[#FFFFFF]/20 hover:opacity-80 transition-opacity cursor-pointer" alt="CNI"/>
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* COLONNE DROITE : TABLEAU DES MISSIONS */}
        <div className="lg:col-span-2 space-y-8">
            <div className="bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] p-8 shadow-sm overflow-hidden h-full">
                <h3 className="text-xl font-black text-[#FFB930] mb-6 flex items-center gap-3 tracking-tighter uppercase">
                    <HiOutlineBriefcase className="text-[#C54897]"/> Missions effectuées
                </h3>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-[#C54897] text-[10px] font-black text-[#FFFFFF] uppercase tracking-widest">
                                <th className="p-4 rounded-tl-xl rounded-bl-xl">Référence</th>
                                <th className="p-4">Tarif</th>
                                <th className="p-4">Statut</th>
                                <th className="p-4 rounded-tr-xl rounded-br-xl">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#FFFFFF]/10">
                            {tasks.map(t => (
                                <tr key={t.task_id || t.mission_id} className="text-sm hover:bg-[#FFFFFF]/5 transition-colors">
                                    <td className="p-4 text-[#FFFFFF]">
                                      {t.reference ? t.reference.substring(0, 8).toUpperCase() : 'N/A'}
                                    </td>
                                    <td className="p-4 text-[#7CB888] font-bold">{t.tarif} F</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${
                                          t.task_status === 'delivered' ? 'bg-[#7CB888]/20 text-[#7CB888] border-[#7CB888]/50' :
                                          t.task_status === 'pending' ? 'bg-[#FFB930]/20 text-[#FFB930] border-[#FFB930]/50' :
                                          t.task_status === 'failed' ? 'bg-red-500/20 text-red-500 border-red-500/50' :
                                          'bg-[#C54897]/20 text-[#C54897] border-[#C54897]/50'
                                        }`}>
                                          {t.task_status === 'delivered' ? 'Livrée' : t.task_status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-xs text-[#FFFFFF]/70">
                                      {new Date(t.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {tasks.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-20 text-[#FFFFFF]/50">
                        <HiOutlineArchiveBox size={48} className="mb-4 opacity-50 text-[#C54897]" />
                        <p className="italic text-sm">Aucune mission enregistrée pour le moment.</p>
                      </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ViewDelivery;