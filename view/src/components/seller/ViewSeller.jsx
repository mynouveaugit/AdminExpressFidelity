import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { HiOutlineArrowLeft, HiOutlineBuildingStorefront, HiOutlineShoppingBag, HiOutlineMapPin, HiOutlineTruck } from 'react-icons/hi2';

const ViewSeller = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:3000/api/users/${id}`).then(res => {
      if(res.data.success) {
          setUser(res.data.user);
      }
    }).catch(err => console.error("Erreur de récupération du vendeur:", err));
  }, [id]);
  
  if (!user) return <div className="p-20 text-center font-black animate-pulse text-[#7CB888] bg-[#24224A] min-h-screen">CHARGEMENT DES DONNÉES...</div>;

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit text-[#FFFFFF]">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-8 hover:text-[#FFB930] transition-all">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>
      
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* EN-TÊTE DU PROFIL */}
        <div className="bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] p-12 shadow-xl flex flex-col md:flex-row items-center gap-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C54897] blur-[120px] opacity-20"></div>
            <img src={user.image || '/default.png'} className="w-40 h-40 rounded-[2rem] object-cover border-4 border-[#FFFFFF]/10 relative z-10" alt="Seller"/>
            <div className="z-10 text-center md:text-left flex-1">
                <div className="flex flex-col md:flex-row items-center gap-4 mb-2">
                    {/* Titre Global */}
                    <h1 className="text-4xl font-black text-[#FFFFFF]">{user.details?.store_name || 'Boutique Sans Nom'}</h1>
                    
                    <span className="px-3 py-1 bg-[#FFFFFF]/10 rounded-full text-xs text-[#FFB930] uppercase tracking-wide border border-[#FFFFFF]/20">
                        {user.details?.type_boutique === 'en_ligne' ? '🛒 En Ligne' : '🏬 Physique'}
                    </span>
                </div>
                
                <p className="text-[#C54897] uppercase tracking-widest mt-2">{user.firstname} {user.name}</p>
                
                <div className="mt-6 flex flex-wrap gap-6 text-[#FFFFFF]/70 text-sm">
                    <span className="flex items-center gap-2 bg-[#C54897]/20 border border-[#C54897]/30 px-4 py-2 rounded-xl text-[#FFFFFF]">
                        <HiOutlineMapPin className="text-[#7CB888]" size={18}/> 
                        {user.quartier ? `${user.quartier}, ` : ''}{user.city}, {user.country}
                    </span>
                </div>
            </div>
        </div>

        {/* SECTION DÉTAILS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* STATISTIQUES */}
            <div className="bg-[#24224A] p-8 rounded-[2rem] shadow-sm border border-[#FFFFFF]/20 text-center flex flex-col justify-center">
                <HiOutlineShoppingBag size={40} className="mx-auto text-[#FFFFFF] bg-[#C54897] mb-4 p-2 rounded-2xl"/>
                <p className="text-[#FFB930] text-xs uppercase tracking-wider">Courses confiées</p>
                <p className="text-5xl mt-3">{user.details?.total_courses || 0}</p>
            </div>

            {/* INFORMATIONS COMPLÈTES */}
            <div className="md:col-span-2 bg-[#24224A] p-8 rounded-[2rem] shadow-sm border border-[#FFFFFF]/20">
                <h3 className="text-[#FFFFFF] uppercase text-xs tracking-widest mb-6 border-b border-[#FFFFFF]/20 pb-4 flex items-center gap-2">
                    <HiOutlineBuildingStorefront size={18} className="text-[#7CB888]"/> Informations de la Boutique
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[#FFFFFF]">
                    <div className="space-y-1 bg-[#24224A] p-4 rounded-2xl border border-[#FFFFFF]/20">
                        <p className="text-[#7CB888] text-[10px] uppercase">Téléphone</p>
                        <p className="text-lg">{user.phone_number}</p>
                    </div>
                    <div className="space-y-1 bg-[#24224A] p-4 rounded-2xl border border-[#FFFFFF]/20">
                        <p className="text-[#7CB888] text-[10px] uppercase">Email</p>
                        <p className="truncate">{user.email}</p>
                    </div>
                    
                    <div className="md:col-span-2 space-y-1 bg-[#24224A] p-4 rounded-2xl border border-[#FFFFFF]/20">
                        <p className="text-[#7CB888] text-[10px] uppercase">Adresse Complète</p>
                        <p>{user.address}</p>
                    </div>

                    <div className="md:col-span-2 mt-4 pt-6 border-t border-[#FFFFFF]/20">
                        <h3 className="text-[#FFFFFF] uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                            <HiOutlineTruck size={18} className="text-[#7CB888]"/> Logistique & Ramassage
                        </h3>
                        
                        <div className="flex items-center gap-4 mb-4">
                            <p className="text-[#FFFFFF]/70 text-sm">Le vendeur accepte-t-il le ramassage en boutique ?</p>
                            <span className={`px-4 py-1.5 rounded-full text-xs uppercase ${
                                user.details?.ramassage === 1 || user.details?.ramassage === true 
                                ? 'bg-[#7CB888]/20 text-[#7CB888] border border-[#7CB888]/30' 
                                : 'bg-[#C54897]/20 text-[#C54897] border border-[#C54897]/30'
                            }`}>
                                {user.details?.ramassage === 1 || user.details?.ramassage === true ? '✅ Oui, activé' : '❌ Non'}
                            </span>
                        </div>

                        {(user.details?.ramassage === 1 || user.details?.ramassage === true) && (
                            <div className="space-y-2 bg-[#24224A] p-4 rounded-2xl border border-[#FFB930]/30">
                                <p className="text-[#FFB930] text-[10px] uppercase">Indications pour les livreurs</p>
                                <p className="text-sm text-[#FFFFFF]">
                                    {user.details?.indication_ramassage || "Aucune indication spécifique fournie par ce vendeur."}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ViewSeller;