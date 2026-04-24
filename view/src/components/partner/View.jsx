import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { 
  HiOutlineArrowLeft, HiOutlineTruck, HiOutlineUserGroup, HiOutlineMapPin, 
  HiOutlineBanknotes, HiOutlineTrash, HiOutlinePencil, HiOutlineGlobeAlt,
  HiOutlineShieldCheck, HiOutlineInformationCircle, HiOutlineIdentification,
  HiOutlinePhone, HiOutlineEnvelope, HiOutlineCommandLine, HiOutlineKey,
  HiOutlineCheckCircle, HiOutlinePlusCircle, HiOutlineXMark, HiOutlineBell
} from "react-icons/hi2";

export default function PartnerView() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rates, setRates] = useState([]);
  const [allVehicules, setAllVehicules] = useState([]);
  const [allZones, setAllZones] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [newName, setNewName] = useState("");
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  useEffect(() => {
    fetchPartnerData();
    fetchResources();
  }, [id]);

  const showToast = (msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const fetchPartnerData = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/partners/${id}`);
      setPartner(res.data);
      setNewName(res.data.nom_partner);
      
      const resRates = await axios.get(`http://localhost:3000/api/partners/${id}/rates`);
      setRates(resRates.data || []);
      setLoading(false);
    } catch (err) {
      console.error("Erreur fetch partenaire:", err);
      setLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      const [resV, resZ] = await Promise.all([
        axios.get("http://localhost:3000/api/partners/vehicules"),
        axios.get("http://localhost:3000/api/zones")
      ]);
      if (resV.data.success) setAllVehicules(resV.data.vehicules);
      setAllZones(resZ.data || []);
    } catch (err) { console.error("Erreur ressources:", err); }
  };

  const handleUpdateName = async () => {
    try {
      await axios.put(`http://localhost:3000/api/partners/${id}`, { ...partner, nom_partner: newName });
      setPartner({ ...partner, nom_partner: newName });
      setEditMode(false);
      showToast("Nom mis à jour");
    } catch (err) { showToast("Erreur nom", "error"); }
  };

  const handleZoneUpdate = async (zoneId, type) => {
    try {
      if (partner.type_partner === 'freelancer') {
        const updateData = { ...partner.livreurs[0], statut: "Freelance" };
        if (type === 'base') updateData.id_zone_base = zoneId;
        if (type === 'couverte') updateData.id_zone_couverte = zoneId;
        await axios.put(`http://localhost:3000/api/partners/delivery/${partner.livreurs[0].user_id}`, updateData);
        showToast(`Zone ${type} mise à jour`);
      } else {
        await axios.post(`http://localhost:3000/api/partners/zones`, { partnerId: id, zoneId });
        showToast("Zone ajoutée");
      }
      fetchPartnerData();
    } catch (err) { showToast("Erreur zone", "error"); }
  };

  const handleRemoveZoneManual = async (zoneId) => {
    if (!window.confirm("Retirer cette zone ?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/partners/${id}/zones/${zoneId}`);
      showToast("Zone retirée");
      fetchPartnerData();
    } catch (err) { showToast("Erreur retrait zone", "error"); }
  };

  const handleVehicleUpdate = async (vId) => {
    try {
      if (partner.type_partner === 'freelancer') {
        await axios.put(`http://localhost:3000/api/partners/delivery/${partner.livreurs[0].user_id}`, {
            ...partner.livreurs[0],
            id_vehicule: vId,
            statut: "Freelance"
        });
        showToast("Véhicule modifié");
      } else {
        await axios.post(`http://localhost:3000/api/partners/vehicules`, { partner_id: id, vehicule_id: vId });
        showToast("Véhicule ajouté");
      }
      fetchPartnerData();
    } catch (err) { showToast("Erreur véhicule", "error"); }
  };

  const handleRemoveVehiculeManual = async (vId) => {
    if (!window.confirm("Retirer ce véhicule ?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/partners/manual/vehicules/${id}/${vId}`);
      showToast("Véhicule retiré");
      fetchPartnerData();
    } catch (err) { showToast("Erreur retrait", "error"); }
  };

  if (loading) return <div className="p-20 text-center animate-pulse text-[#7CB888] font-outfit">CHARGEMENT...</div>;
  if (!partner) return <div className="p-20 text-center text-[#FFB930] font-outfit">❌ Introuvable</div>;

  const isFreelance = partner.type_partner === 'freelancer';
  const isApp = partner.type_partner === 'application';
  const mainLivreur = isFreelance ? partner.livreurs?.[0] : null;

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit relative text-white/90">
      
      {toast.show && (
        <div className={`fixed top-10 right-10 z-50 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-slide-in-right border-l-4 
          ${toast.type === "success" ? "bg-[#7CB888] text-white border-white" : "bg-red-500 text-white border-white"}`}>
          <HiOutlineBell size={24}/>
          <span className="text-sm">{toast.message}</span>
        </div>
      )}

      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <button onClick={() => navigate("/admin-dashboard/partner")} className="flex items-center gap-2 text-white/60 mb-2 hover:text-[#7CB888] transition-all group">
            <HiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Retour
          </button>
          {editMode ? (
            <div className="flex gap-2 items-center">
              <input value={newName} onChange={(e) => setNewName(e.target.value)} className="text-3xl border-b-4 border-[#7CB888] outline-none bg-transparent text-white/90" />
              <button onClick={handleUpdateName} className="p-2 bg-[#7CB888] text-white rounded-xl hover:opacity-80 transition-all"><HiOutlineCheckCircle size={28}/></button>
              <button onClick={() => setEditMode(false)} className="p-2 bg-red-500/20 text-red-500 rounded-xl hover:bg-red-500/30 transition-all"><HiOutlineXMark size={28}/></button>
            </div>
          ) : (
            <h1 className="text-4xl text-white/90 flex items-center gap-4">
              {partner.nom_partner} 
              <HiOutlinePencil onClick={() => setEditMode(true)} className="cursor-pointer text-white/20 hover:text-[#7CB888] transition-colors" size={22}/>
            </h1>
          )}
        </div>
        <div className={`px-8 py-3 rounded-full text-[11px] uppercase tracking-[0.2em] shadow-sm border border-white/10 bg-[#7CB888]/10 text-[#7CB888]`}>
          Partenaire {partner.type_partner}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* --- COLONNE GAUCHE --- */}
        <div className="space-y-8">
          <div className="bg-[#2d2a5a] p-10 rounded-[3rem] shadow-2xl relative overflow-hidden border border-white/5">
             <div className="flex items-center gap-6 mb-10">
                <div className="w-20 h-20 bg-[#7CB888] rounded-[1.5rem] flex items-center justify-center text-3xl shadow-lg text-white">
                    {partner.nom_partner.charAt(0).toUpperCase()}
                </div>
                <div>
                   <p className="text-[#FFB930] text-[10px] uppercase tracking-widest">Performance</p>
                   <p className="text-sm text-[#7CB888]">Compte Actif</p>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-6 pt-8 border-t border-white/10">
                <div>
                    <p className="text-white/40 text-[10px] uppercase mb-1">Succès</p>
                    <p className="text-3xl text-[#FFB930]">{(partner.success_rate * 100).toFixed(0)}%</p>
                </div>
                <div>
                    <p className="text-white/40 text-[10px] uppercase mb-1">Ponctualité</p>
                    <p className="text-3xl text-[#FFB930]">{(partner.deadline * 100).toFixed(0)}%</p>
                </div>
             </div>
          </div>

          <div className="bg-[#2d2a5a] p-10 rounded-[3rem] shadow-sm border border-white/5">
             <h3 className="text-white/90 mb-8 flex items-center gap-3 uppercase text-[11px] tracking-[0.15em]">
                <HiOutlineInformationCircle className="text-[#7CB888]" size={22}/> Infos de Dossier
             </h3>
             {isFreelance && (
                <div className="space-y-8">
                    {mainLivreur?.cni && (
                        <div className="relative group overflow-hidden rounded-[2rem] shadow-lg border-4 border-[#24224A]">
                           <img src={mainLivreur.cni} className="w-full h-48 object-cover" alt="CNI"/>
                        </div>
                    )}
                    <div className="p-6 bg-[#7CB888]/10 rounded-[2rem] border border-[#7CB888]/20 text-center">
                        <p className="text-[10px] text-[#7CB888] uppercase mb-1">Fonds de Caution</p>
                        <p className="text-2xl text-[#FFB930]">{mainLivreur?.caution || 0} FCFA</p>
                    </div>
                    <div className="space-y-4 text-xs text-white/70 px-2">
                        <div className="flex items-center gap-4"><HiOutlineMapPin className="text-[#7CB888]" size={18}/> {partner.details?.adresse_structure || mainLivreur?.city}</div>
                        <div className="flex items-center gap-4"><HiOutlinePhone className="text-[#7CB888]" size={18}/> {partner.details?.contact_structure || mainLivreur?.phone_number}</div>
                    </div>
                </div>
             )}
             {!isFreelance && !isApp && partner.details && (
                <div className="space-y-6">
                    <div className="p-6 bg-[#24224A] rounded-[2rem] border border-white/5">
                        <p className="text-[10px] text-white/40 uppercase mb-2">Dénomination</p>
                        <p className="text-sm text-white/90">{partner.details.nom_structure}</p>
                    </div>
                    <div className="p-6 bg-[#24224A] rounded-[2rem] border border-white/5">
                        <p className="text-[10px] text-white/40 uppercase mb-2">Siège & Contact</p>
                        <p className="text-sm text-white/80">{partner.details.contact_structure}</p>
                        <p className="text-[11px] text-white/40 mt-2 italic">{partner.details.adresse_structure}</p>
                    </div>
                </div>
             )}
             {isApp && partner.details && (
                <div className="space-y-6">
                    <div className="p-6 bg-[#7CB888]/10 rounded-[2rem] border border-[#7CB888]/20">
                        <p className="text-[10px] text-[#7CB888] uppercase mb-3 flex items-center gap-2"><HiOutlineKey size={16}/> API Access Token</p>
                        <code className="text-[10px] break-all font-mono text-white/90 bg-black/20 p-4 rounded-xl block leading-relaxed">{partner.details.token}</code>
                    </div>
                </div>
             )}
          </div>
        </div>

        {/* --- COLONNE DROITE --- */}
        <div className="lg:col-span-2 space-y-8">
            {/* ZONES */}
            <div className="bg-[#2d2a5a] p-10 rounded-[3rem] shadow-sm border border-white/5">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <h3 className="text-2xl text-white/90 flex items-center gap-3">
                        <HiOutlineGlobeAlt className="text-[#7CB888]" size={26}/> Zones d'Opération
                    </h3>
                    {!isFreelance && (
                      <select onChange={(e) => handleZoneUpdate(e.target.value, 'manual')} className="text-[11px] uppercase text-white bg-[#7CB888] px-6 py-3 rounded-2xl border-none outline-none cursor-pointer">
                          <option value="">+ Ajouter Zone</option>
                          {allZones.filter(z => !partner.zones.some(pz => pz.id_zone === z.id_zone)).map(z => (
                              <option key={z.id_zone} value={z.id_zone} className="text-black">{z.city}</option>
                          ))}
                      </select>
                    )}
                </div>
                {isFreelance ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-[#24224A] rounded-[2rem] border border-white/10">
                      <p className="text-[10px] text-[#FFB930] uppercase mb-4">Zone de Base (Départ)</p>
                      <select value={mainLivreur?.id_zone_base || ""} onChange={(e) => handleZoneUpdate(e.target.value, 'base')} className="w-full bg-[#2d2a5a] text-sm p-3 rounded-xl border-none text-white/90 outline-none">
                        {allZones.map(z => <option key={z.id_zone} value={z.id_zone}>{z.city}</option>)}
                      </select>
                    </div>
                    <div className="p-6 bg-[#24224A] rounded-[2rem] border border-white/10">
                      <p className="text-[10px] text-[#FFB930] uppercase mb-4">Zone Couverte (Arrivée)</p>
                      <select value={mainLivreur?.id_zone_couverte || ""} onChange={(e) => handleZoneUpdate(e.target.value, 'couverte')} className="w-full bg-[#2d2a5a] text-sm p-3 rounded-xl border-none text-white/90 outline-none">
                        {allZones.map(z => <option key={z.id_zone} value={z.id_zone}>{z.city}</option>)}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-4">
                      {partner.zones?.map(zone => (
                          <div key={zone.id_zone} className="px-6 py-3 bg-[#24224A] rounded-full border border-white/10 flex items-center gap-4">
                              <HiOutlineMapPin className="text-[#7CB888]" size={18}/>
                              <span className="text-[11px] text-white/90 uppercase">{zone.city}</span>
                              <button onClick={() => handleRemoveZoneManual(zone.id_zone)} className="text-white/20 hover:text-red-500 transition-colors"><HiOutlineTrash size={18}/></button>
                          </div>
                      ))}
                  </div>
                )}
            </div>

            {/* VÉHICULES */}
            <div className="bg-[#2d2a5a] p-10 rounded-[3rem] shadow-sm border border-white/5">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl text-white/90 flex items-center gap-3"><HiOutlineTruck className="text-[#7CB888]" size={26}/> Parc Roulant</h3>
                    <select onChange={(e) => handleVehicleUpdate(e.target.value)} className="text-[11px] uppercase text-white bg-[#7CB888] px-6 py-3 rounded-2xl border-none outline-none cursor-pointer">
                        <option value="">Modifier Flotte</option>
                        {allVehicules.map(v => <option key={v.IdVehicule} value={v.IdVehicule} className="text-black">{v.NomVehicule}</option>)}
                    </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {partner.vehicules?.map(v => (
                        <div key={v.IdVehicule} className="p-6 bg-[#24224A] rounded-[2rem] border border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-5">
                                <div className="w-12 h-12 bg-[#7CB888] rounded-2xl flex items-center justify-center text-white"><HiOutlineTruck size={24}/></div>
                                <div>
                                    <p className="text-white/90 text-xs uppercase tracking-widest">{v.NomVehicule}</p>
                                    <p className="text-[10px] text-white/40 uppercase">{v.capacity}kg • {v.max_volume}m³</p>
                                </div>
                            </div>
                            {!isFreelance && (
                                <button onClick={() => handleRemoveVehiculeManual(v.IdVehicule)} className="p-2 text-white/20 hover:text-red-500 transition-colors"><HiOutlineTrash size={20}/></button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* LIVREURS */}
            {!isApp && (
                <div className="bg-[#2d2a5a] p-10 rounded-[3rem] shadow-sm border border-white/5">
                    <h3 className="text-2xl text-white/90 mb-8 flex items-center gap-3"><HiOutlineUserGroup className="text-[#7CB888]" size={26}/> Gestion</h3>
                    <div className="space-y-6">
                        {partner.livreurs?.map(livreur => (
                            <div key={livreur.user_id} className="p-6 bg-[#24224A] rounded-[2.5rem] flex items-center justify-between border border-white/5">
                                <div className="flex items-center gap-6">
                                    <img src={livreur.image || `https://ui-avatars.com/api/?name=${livreur.name}`} className="w-16 h-16 rounded-[1.2rem] object-cover border-2 border-[#7CB888]" alt=""/>
                                    <div>
                                        <p className="text-white/90 text-base">{livreur.firstname} {livreur.name}</p>
                                        <div className="flex items-center gap-3 mt-1 text-[10px] text-white/40 uppercase">
                                          <span><HiOutlineMapPin size={12}/> {livreur.city}</span>
                                          <span><HiOutlineEnvelope size={12}/> {livreur.email}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={() => navigate(`/admin-dashboard/delivery/edit/${livreur.user_id}`)} className="p-3 text-[#7CB888] bg-[#2d2a5a] rounded-xl"><HiOutlinePencil size={20}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TARIFS */}
            <div className="bg-[#2d2a5a] p-10 rounded-[3rem] shadow-sm border border-white/5">
                <h3 className="text-2xl text-white/90 mb-8 flex items-center gap-3"><HiOutlineBanknotes className="text-[#7CB888]" size={26}/> Grille Tarifaire</h3>
                <div className="space-y-4">
                    {rates.map(r => (
                        <div key={r.id_tarif} className="p-6 bg-[#24224A] rounded-[2.5rem] flex flex-col md:flex-row justify-between items-center border border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="px-5 py-2 bg-[#7CB888]/20 rounded-2xl text-[11px] text-[#7CB888] uppercase">{r.zone_depart}</div>
                                <div className="h-[2px] w-6 bg-white/10"></div>
                                <div className="px-5 py-2 bg-[#7CB888]/20 rounded-2xl text-[11px] text-[#7CB888] uppercase">{r.zone_arrivee}</div>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] text-white/40 uppercase">Prix</p>
                                <p className="text-2xl text-[#FFB930]">{r.tarif} FCFA</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}