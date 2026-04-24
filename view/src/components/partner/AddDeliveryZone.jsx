import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { 
  HiOutlineArrowLeft, HiOutlineMap, HiOutlineTrash, 
  HiOutlineCheckBadge, HiOutlineMagnifyingGlass, HiOutlineMapPin,
  HiOutlineBell
} from "react-icons/hi2";

export default function LinkZoneToPartner() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // 1. États calqués sur PartnerView
  const [partner, setPartner] = useState(null);
  const [allZones, setAllZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  // États spécifiques à la recherche
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchPartnerData();
    fetchAllZones();
  }, [id]);

  // 2. Système de Toast de PartnerView
  const showToast = (msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  // 3. Récupération exacte comme dans PartnerView
  const fetchPartnerData = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/partners/${id}`);
      setPartner(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Erreur fetch partenaire:", err);
      setLoading(false);
    }
  };

  const fetchAllZones = async () => {
    try {
      const resZ = await axios.get("http://localhost:3000/api/zones");
      setAllZones(resZ.data || []);
    } catch (err) {
      console.error("Erreur ressources:", err);
    }
  };

  // 4. Logique d'ajout EXACTE de PartnerView (pour Agence/App)
  const handleAddZone = async (zoneId) => {
    // Sécurité : on empêche l'ajout multiple si c'est un freelance 
    // car les freelances gèrent ça via zone_base et zone_couverte dans le PartnerView
    if (partner?.type_partner === 'freelancer') {
      showToast("Les zones d'un freelance se modifient dans son profil", "error");
      return;
    }

    try {
      // La même requête POST que dans ton PartnerView
      await axios.post(`http://localhost:3000/api/partners/zones`, { 
        partnerId: id, 
        zoneId: zoneId 
      });
      
      showToast("Zone ajoutée");
      setSearchTerm("");
      setShowDropdown(false);
      
      // On rafraîchit l'objet partner complet
      fetchPartnerData(); 
    } catch (err) {
      showToast("Erreur lors de l'ajout de la zone", "error");
    }
  };

  // 5. Logique de retrait EXACTE de PartnerView
  const handleRemoveZone = async (zoneId) => {
    if (!window.confirm("Retirer cette zone ?")) return;
    try {
      // La même requête DELETE que dans ton PartnerView
      await axios.delete(`http://localhost:3000/api/partners/${id}/zones/${zoneId}`);
      showToast("Zone retirée");
      
      // On rafraîchit
      fetchPartnerData();
    } catch (err) {
      showToast("Erreur retrait zone", "error");
    }
  };

  if (loading) return <div className="p-20 text-center animate-pulse text-[#7CB888] font-outfit">CHARGEMENT...</div>;
  if (!partner) return <div className="p-20 text-center text-[#FFB930] font-outfit">❌ Partenaire introuvable</div>;

  // Filtrage : Exclure les zones déjà dans partner.zones
  const filteredOptions = allZones.filter(z => 
    z.city.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !(partner.zones || []).some(pz => pz.id_zone === z.id_zone)
  );

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white/90 relative">
      
      {/* Toast repris de PartnerView */}
      {toast.show && (
        <div className={`fixed top-10 right-10 z-50 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-slide-in-right border-l-4 
          ${toast.type === "success" ? "bg-[#7CB888] text-white border-white" : "bg-red-500 text-white border-white"}`}>
          <HiOutlineBell size={24}/>
          <span className="text-sm">{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/60 mb-2 hover:text-[#7CB888] transition-all group">
            <HiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Retour
          </button>
          <h1 className="text-3xl text-white/90 flex items-center gap-4">
            Couverture : {partner.nom_partner}
          </h1>
        </div>
        <div className={`px-8 py-3 rounded-full text-[11px] uppercase tracking-[0.2em] shadow-sm border border-white/10 bg-[#7CB888]/10 text-[#7CB888]`}>
          Partenaire {partner.type_partner}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-6xl mx-auto mt-10">
        
        {/* PANNEAU DE RECHERCHE */}
        <div className="bg-[#2d2a5a] rounded-[3rem] shadow-sm border border-white/5 p-10 h-fit">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 bg-[#7CB888]/10 text-[#7CB888] rounded-[1.5rem] flex items-center justify-center mb-4 border border-[#7CB888]/20">
              <HiOutlineMap size={32} />
            </div>
            <h2 className="text-2xl font-bold">Lier une Zone</h2>
            <p className="text-white/40 mt-2 text-[10px] uppercase tracking-widest">Recherchez une ville à ajouter</p>
          </div>

          <div className="relative space-y-2">
            <div className="relative">
              <HiOutlineMagnifyingGlass className="absolute left-5 top-1/2 -translate-y-1/2 text-[#7CB888]" size={20}/>
              <input 
                type="text"
                placeholder="Ex: Bamako..."
                className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:ring-2 focus:ring-[#7CB888]/50 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
              />
            </div>

            {/* Résultats de recherche */}
            {showDropdown && searchTerm && (
              <div className="absolute top-full left-0 w-full mt-3 bg-[#2d2a5a] border border-white/10 rounded-2xl shadow-2xl z-50 max-h-60 overflow-y-auto">
                {filteredOptions.length > 0 ? (
                  filteredOptions.map(z => (
                    <button 
                      key={z.id_zone}
                      onClick={() => handleAddZone(z.id_zone)}
                      className="w-full text-left px-6 py-4 hover:bg-[#7CB888] hover:text-white transition-all flex justify-between items-center group border-b border-white/5 last:border-none"
                    >
                      <span className="font-medium">{z.city}</span>
                      <span className="text-[10px] opacity-40 group-hover:opacity-100 uppercase tracking-widest">{z.country}</span>
                    </button>
                  ))
                ) : (
                  <div className="p-6 text-center text-white/40 text-sm italic">Aucune zone correspondante</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* LISTE DES ZONES */}
        <div className="bg-[#2d2a5a] rounded-[3rem] shadow-sm border border-white/5 p-10">
          <div className="flex items-center gap-4 mb-8 border-b border-white/5 pb-6">
            <div className="p-3 bg-[#7CB888]/10 rounded-xl">
              <HiOutlineCheckBadge className="text-[#7CB888]" size={24}/>
            </div>
            <div>
              <h3 className="text-xl font-bold">Zones Assignées</h3>
              <p className="text-white/40 text-[10px] uppercase">{(partner.zones || []).length} Zone(s) active(s)</p>
            </div>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {(partner.zones || []).length > 0 ? (
              partner.zones.map((pz) => (
                <div key={pz.id_zone} className="flex justify-between items-center bg-[#24224A] p-5 rounded-[1.5rem] border border-white/5 group hover:border-[#7CB888]/30 transition-all">
                  <div className="flex items-center gap-4">
                    <HiOutlineMapPin className="text-[#7CB888]" size={20}/>
                    <div>
                      <p className="text-white font-bold text-sm uppercase tracking-wide">{pz.city}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRemoveZone(pz.id_zone)}
                    className="p-2 text-white/20 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <HiOutlineTrash size={20}/>
                  </button>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center opacity-20">
                <HiOutlineMap size={48} className="mb-4"/>
                <p className="italic text-sm">Aucune zone liée</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {showDropdown && (
        <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)}></div>
      )}
    </div>
  );
}