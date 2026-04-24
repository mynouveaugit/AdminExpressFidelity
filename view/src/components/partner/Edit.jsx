import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  HiOutlineArrowLeft, HiOutlineBuildingOffice, HiOutlineUser,
  HiOutlineMapPin, HiOutlineTruck, HiOutlineEnvelope,
  HiOutlinePhone, HiOutlineCommandLine, HiOutlineShieldCheck,
  HiOutlineIdentification
} from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";

const EditPartner = () => {
  const navigate = useNavigate();
  const { id } = useParams(); 
  const [loading, setLoading] = useState(false);
  const [partnerLoaded, setPartnerLoaded] = useState(false);

  // --- ÉTATS GÉNÉRAUX (delivery_partners) ---
  const [nomPartner, setNomPartner] = useState("");
  const [typePartner, setTypePartner] = useState("");

  // --- ÉTATS SPÉCIFIQUES (Détails Enfant) ---
  const [detailsId, setDetailsId] = useState(""); // Stocke id_manual, id_freelancer ou id_application
  
  // Pour MANUAL & FREELANCER
  const [adresseStructure, setAdresseStructure] = useState("");
  const [contactStructure, setContactStructure] = useState("");
  
  // Uniquement pour MANUAL
  const [nomStructure, setNomStructure] = useState("");
  const [numeroImmatricule, setNumeroImmatricule] = useState("");

  // Uniquement pour FREELANCER (Infos User/Livreur)
  const [idVehicule, setIdVehicule] = useState("");
  const [allVehicules, setAllVehicules] = useState([]);

  // Uniquement pour APPLICATION
  const [token, setToken] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resV, resP] = await Promise.all([
          axios.get("http://localhost:3000/api/partners/vehicules"),
          axios.get(`http://localhost:3000/api/partners/${id}`)
        ]);

        setAllVehicules(resV.data.vehicules || []);
        const p = resP.data;

        setNomPartner(p.nom_partner || "");
        setTypePartner(p.type_partner || "");

        // Mapping des données selon le type renvoyé par ton backend (p.details)
        if (p.type_partner === "manual" && p.details) {
          setDetailsId(p.details.id_manual);
          setNomStructure(p.details.nom_structure || "");
          setAdresseStructure(p.details.adresse_structure || "");
          setContactStructure(p.details.contact_structure || "");
          setNumeroImmatricule(p.details.numero_immatricule || "");
        } 
        else if (p.type_partner === "freelancer" && p.details) {
          setDetailsId(p.details.id_freelancer);
          setAdresseStructure(p.details.adresse_structure || "");
          setContactStructure(p.details.contact_structure || "");
          setIdVehicule(p.details.id_vehicule || "");
        }
        else if (p.type_partner === "application" && p.details) {
          setDetailsId(p.details.id_application);
          setToken(p.details.token || "");
          setWebhookUrl(p.details.webhook_url || "");
        }

        setPartnerLoaded(true);
      } catch (err) { 
        console.error(err);
        navigate("/admin-dashboard/partner"); 
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Construction du payload selon les besoins de ton UPDATE backend
    const payload = {
      nom_partner: nomPartner,
      type_partner: typePartner,
    };

    if (typePartner === "manual") {
      payload.id_manual = detailsId;
      payload.nom_structure = nomStructure;
      payload.adresse_structure = adresseStructure;
      payload.contact_structure = contactStructure;
      payload.numero_immatricule = numeroImmatricule;
    } else if (typePartner === "freelancer") {
      payload.id_freelancer = detailsId;
      payload.id_vehicule = idVehicule;
      payload.adresse_structure = adresseStructure;
      payload.contact_structure = contactStructure;
    }

    try {
      await axios.put(`http://localhost:3000/api/partners/${id}`, payload);
      alert("✅ Partenaire et détails mis à jour !");
      navigate(`/admin-dashboard/partner`);
    } catch (err) {
      alert("❌ Erreur : " + (err.response?.data?.message || "Mise à jour impossible"));
    } finally { setLoading(false); }
  };

  if (!partnerLoaded) return (
    <div className="min-h-screen bg-[#1a1938] flex items-center justify-center font-black text-[#7CB888] animate-pulse">
      CHARGEMENT DU PROFIL...
    </div>
  );

  return (
    <div className="bg-[#1a1938] min-h-screen p-4 md:p-8 font-outfit text-white">
      <div className="max-w-4xl mx-auto mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-[#7CB888] font-bold transition-all">
          <HiOutlineArrowLeft size={20} /> Retour
        </button>
      </div>

      <div className="max-w-4xl mx-auto bg-[#24224A] rounded-[2rem] shadow-2xl border border-white/5 overflow-hidden">
        <div className="bg-[#7CB888] p-6 text-[#24224A]">
          <h1 className="text-xl font-black uppercase tracking-widest text-center">Configuration {typePartner}</h1>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* SECTION COMMUNE : NOM DU PARTENAIRE */}
          <div className="space-y-4">
            <h3 className="text-[#7CB888] text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
              <HiOutlineShieldCheck size={18}/> Information Principale
            </h3>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold ml-1 uppercase">Nom d'affichage partenaire</label>
              <input 
                value={nomPartner} 
                onChange={(e) => setNomPartner(e.target.value)}
                className="w-full bg-[#1a1938] border-none rounded-xl py-4 px-6 text-white font-black text-lg focus:ring-2 focus:ring-[#7CB888] outline-none transition-all"
              />
            </div>
          </div>

          {/* SECTION DYNAMIQUE : MANUAL */}
          {typePartner === "manual" && (
            <div className="space-y-6 pt-4 border-t border-white/5">
              <h3 className="text-[#FFB930] text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                <HiOutlineBuildingOffice size={18}/> Détails de la Structure (Manual)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Nom de la Structure" value={nomStructure} onChange={setNomStructure} />
                <Field label="N° Immatriculation" value={numeroImmatricule} onChange={setNumeroImmatricule} icon={<HiOutlineIdentification/>}/>
                <Field label="Contact (Téléphone)" value={contactStructure} onChange={setContactStructure} icon={<HiOutlinePhone/>}/>
                <Field label="Adresse Siège" value={adresseStructure} onChange={setAdresseStructure} icon={<HiOutlineMapPin/>}/>
              </div>
            </div>
          )}

          {/* SECTION DYNAMIQUE : FREELANCER */}
          {typePartner === "freelancer" && (
            <div className="space-y-6 pt-4 border-t border-white/5">
              <h3 className="text-[#FFB930] text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                <HiOutlineUser size={18}/> Détails du Freelance
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase ml-1">Véhicule de service</label>
                  <select 
                    value={idVehicule} 
                    onChange={(e) => setIdVehicule(e.target.value)}
                    className="w-full bg-[#1a1938] border-none rounded-xl py-4 px-6 text-white font-bold focus:ring-2 focus:ring-[#FFB930] outline-none"
                  >
                    {allVehicules.map(v => <option key={v.IdVehicule} value={v.IdVehicule}>{v.NomVehicule}</option>)}
                  </select>
                </div>
                <Field label="Contact direct" value={contactStructure} onChange={setContactStructure} icon={<HiOutlinePhone/>}/>
                <Field label="Adresse Résidence" value={adresseStructure} onChange={setAdresseStructure} icon={<HiOutlineMapPin/>} />
              </div>
            </div>
          )}

          {/* SECTION DYNAMIQUE : APPLICATION */}
          {typePartner === "application" && (
            <div className="space-y-6 pt-4 border-t border-white/5">
              <h3 className="text-[#7CB888] text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                <HiOutlineCommandLine size={18}/> Configuration API
              </h3>
              <div className="space-y-4">
                <Field label="Token d'authentification" value={token} onChange={setToken} />
                <Field label="URL Webhook" value={webhookUrl} onChange={setWebhookUrl} icon={<HiOutlineCommandLine/>} />
              </div>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#7CB888] hover:bg-[#6ca877] text-[#24224A] font-black py-5 rounded-2xl shadow-xl transition-all transform active:scale-95 uppercase tracking-widest text-xs"
          >
            {loading ? "Mise à jour en cours..." : "Sauvegarder les modifications"}
          </button>
        </form>
      </div>
    </div>
  );
};

// Petit composant interne pour les champs répétitifs
const Field = ({ label, value, onChange, icon, type = "text" }) => (
  <div className="space-y-1">
    <label className="text-[10px] text-gray-400 font-bold uppercase ml-1">{label}</label>
    <div className="relative">
      <input 
        type={type}
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#1a1938] border-none rounded-xl py-4 px-6 text-white font-bold focus:ring-2 focus:ring-[#FFB930]/50 outline-none transition-all"
      />
      {icon && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600">{icon}</div>}
    </div>
  </div>
);

export default EditPartner;