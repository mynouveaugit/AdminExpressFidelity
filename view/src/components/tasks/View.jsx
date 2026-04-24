import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    HiOutlineArrowLeft, HiOutlineArchiveBox, HiOutlineMapPin, 
    HiOutlineBuildingStorefront, HiOutlineTruck, HiOutlineCurrencyDollar 
} from 'react-icons/hi2';

const ViewLivraison = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/tasks/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setTask(res.data);
        console.log("Détails de la livraison récupérés :", res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#24224A] flex items-center justify-center font-outfit"><div className="animate-spin w-10 h-10 border-4 border-[#7CB888] border-t-transparent rounded-full"></div></div>;
  if (!task) return <div className="min-h-screen bg-[#24224A] flex items-start justify-center pt-20"><div className="text-center font-bold text-[#FFB930] font-outfit">Livraison introuvable.</div></div>;

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] font-bold mb-8 hover:text-[#FFB930] transition-all group">
        <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-all"><HiOutlineArrowLeft size={20} /></div>
        Retour
      </button>

      <div className="max-w-5xl mx-auto bg-[#24224A] rounded-[2.5rem] shadow-sm border border-[#FFFFFF]/20 p-8 md:p-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#FFFFFF]/20 pb-8 mb-8 gap-4">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#C54897] text-[#FFFFFF] rounded-2xl flex items-center justify-center shadow-sm">
                    <HiOutlineArchiveBox size={32} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-[#FFFFFF]">Commande #{task.reference?.substring(0,8).toUpperCase()}</h2>
                    <p className="text-sm text-[#FFB930] font-medium mt-1">Créée le {new Date(task.created_at || task.date).toLocaleDateString('fr-FR')}</p>
                </div>
            </div>
            <div className="bg-[#24224A] px-6 py-3 rounded-2xl border border-[#FFFFFF]/20 text-center">
                <p className="text-[10px] font-black text-[#FFFFFF] uppercase tracking-widest mb-1">Statut Actuel</p>
                <span className={`font-black uppercase tracking-wider ${task.statut === 'success' ? 'text-[#7CB888]' : task.statut === 'pending' ? 'text-[#FFB930]' : 'text-[#C54897]'}`}>
                    {task.statut}
                </span>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vendeur / Expéditeur */}
            <div className="p-6 bg-[#24224A] rounded-3xl border border-[#FFFFFF]/20">
                <h4 className="text-[11px] font-black text-[#7CB888] uppercase tracking-widest flex items-center gap-2 mb-4"><HiOutlineBuildingStorefront size={16}/> Informations Départ</h4>
                <div className="space-y-3">
                    <p><span className="text-xs text-[#FFFFFF]/70 font-bold w-24 inline-block">Contact:</span> <span className="font-black text-[#FFFFFF]">{task.contact_pickup || "N/A"}</span></p>
                    <p><span className="text-xs text-[#FFFFFF]/70 font-bold w-24 inline-block">Adresse:</span> <span className="font-bold text-[#FFFFFF]">{task.adresse_pickup}</span></p>
                </div>
            </div>

            {/* Client / Destinataire */}
            <div className="p-6 bg-[#24224A] rounded-3xl border border-[#FFFFFF]/20">
                <h4 className="text-[11px] font-black text-[#7CB888] uppercase tracking-widest flex items-center gap-2 mb-4"><HiOutlineMapPin size={16}/> Informations Destination</h4>
                <div className="space-y-3">
                    <p><span className="text-xs text-[#FFFFFF]/70 font-bold w-24 inline-block">Client:</span> <span className="font-black text-[#FFFFFF]">{task.nom_client} {task.prenom_client}</span></p>
                    <p><span className="text-xs text-[#FFFFFF]/70 font-bold w-24 inline-block">Téléphone:</span> <span className="font-black text-[#FFFFFF]">{task.telephone_client}</span></p>
                    <p><span className="text-xs text-[#FFFFFF]/70 font-bold w-24 inline-block">Adresse:</span> <span className="font-bold text-[#FFFFFF]">{task.adresse_livraison}</span></p>
                </div>
            </div>

            {/* Détails Financiers & Colis */}
            <div className="p-6 bg-[#24224A] rounded-3xl border border-[#FFFFFF]/20 md:col-span-2 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-4 bg-[#C54897] rounded-2xl shadow-sm text-[#FFFFFF]"><HiOutlineCurrencyDollar size={24}/></div>
                    <div>
                        <p className="text-[10px] font-black text-[#7CB888] uppercase tracking-widest mb-1">Montant à récupérer</p>
                        <p className="text-2xl font-black text-[#FFFFFF]">{task.montant} FCFA</p>
                    </div>
                </div>
                <div className="flex gap-8">
                    <div>
                        <p className="text-[10px] font-black text-[#7CB888] uppercase tracking-widest mb-1">Frais Livraison</p>
                        <p className="text-lg font-bold text-[#FFB930]">{task.tarif} FCFA</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-[#7CB888] uppercase tracking-widest mb-1">Paiement</p>
                        <p className="text-sm font-bold text-[#FFFFFF] capitalize">{task.mode_paiement}</p>
                    </div>
                </div>
            </div>

            {/* Livreur Assigné */}
            <div className="p-6 bg-[#24224A] text-[#FFFFFF] rounded-3xl border border-[#FFFFFF]/20 md:col-span-2 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-[#7CB888] rounded-xl text-[#FFFFFF]"><HiOutlineTruck size={24}/></div>
                    <div>
                        <h4 className="text-[10px] font-black text-[#7CB888] uppercase tracking-widest mb-1">Livreur en charge</h4>
                        <p className="text-lg font-bold">{task.id_delivery ? `Livreur ID: ${task.id_delivery}` : "Aucun livreur assigné (En attente)"}</p>
                    </div>
                </div>
                {!task.id_delivery && (
                    <span className="bg-[#FFB930]/20 text-[#FFB930] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider">En attente</span>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ViewLivraison;