import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  HiOutlineArrowLeft, HiOutlineMapPin, 
  HiOutlineTruck, HiOutlineBuildingOffice, HiOutlineCommandLine, 
  HiOutlinePhoto, HiOutlineShieldCheck, HiOutlineLink,
  HiOutlineIdentification
} from 'react-icons/hi2';
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

// Gestionnaire de clic sur la carte
function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) { if (onClick) onClick(e.latlng); }
  });
  return null;
}

const AddPartner = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(null);
  const [typePartner, setTypePartner] = useState(""); 
  const [imagePreview, setImagePreview] = useState(null); 
  
  const [partners, setPartners] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [countries, setCountries] = useState([]);
  const [zones, setZones] = useState([]);
  const [managers, setManagers] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);

  // États pour la recherche (Modèle Delivery)
  const [searchZoneBase, setSearchZoneBase] = useState("");
  const [showZoneBaseList, setShowZoneBaseList] = useState(false);
  const [searchZoneCouverte, setSearchZoneCouverte] = useState("");
  const [showZoneCouverteList, setShowZoneCouverteList] = useState(false);

  const countryCodes = [
    { code: "+223", label: "Mali (+223)", name: "Mali" },
    { code: "+221", label: "Sénégal (+221)", name: "Sénégal" },
    { code: "+225", label: "Côte d'Ivoire (+225)", name: "Côte d'Ivoire" },
    { code: "+226", label: "Burkina Faso (+226)", name: "Burkina Faso" },
    { code: "+224", label: "Guinée (+224)", name: "Guinée" },
    { code: "+227", label: "Niger (+227)", name: "Niger" },
    { code: "+228", label: "Togo (+228)", name: "Togo" },
    { code: "+229", label: "Bénin (+229)", name: "Bénin" },
    { code: "+233", label: "Ghana (+233)", name: "Ghana" },
    { code: "+234", label: "Nigeria (+234)", name: "Nigeria" },
  ];

  const [formData, setFormData] = useState({
    // Champs Communs & Application/Manual
    nom_partner: "", 
    nom_structure: "", 
    numero_immatricule: "", 
    adresse_structure: "",
    contact_structure: "",
    user_id: "", 
    webhook_url: "",
    token: "",
    // Champs Freelancer (Issus de Delivery)
    name: "",
    firstname: "",
    email: "",
    country_code: "+223",
    number: "",
    country: "Mali",
    city: "", 
    quartier: "",
    password: "",
    role: "delivery", 
    image: null,
    cni: null,
    statut: "Freelance",
    id_vehicule: "",
    id_zone_base: "", 
    id_zone_couverte: "", 
    caution: "",
    niveau_fiabilite: "0.3"
  });

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [resPartners, resVehicules, resCountries, resZones, resUsers] = await Promise.all([
          axios.get('http://localhost:3000/api/partners', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get("http://localhost:3000/api/partners/vehicules"),
          axios.get("http://localhost:3000/api/users/country"),
          axios.get("http://localhost:3000/api/zones"),
          axios.get("http://localhost:3000/api/users", { headers: { Authorization: `Bearer ${token}` } })
        ]);

        setPartners(resPartners.data);
        if (resVehicules.data.success) setVehicules(resVehicules.data.vehicules);
        setCountries(resCountries.data.countries || []);
        setZones(resZones.data || []);
        setManagers(resUsers.data.Users?.filter(u => u.role === 'manager') || []);
      } catch (err) {
        console.error("Erreur ressources:", err);
      }
    };
    fetchAllData();
  }, []);

  useEffect(() => {
    if (formData.country) {
      const filtered = zones
        .filter(z => z.country.toLowerCase() === formData.country.toLowerCase())
        .map(z => z.city);
      setFilteredCities([...new Set(filtered)]);
    }
  }, [formData.country, zones]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files && files[0]) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
      if (name === "image") {
        setImagePreview(URL.createObjectURL(files[0])); 
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();

    if (typePartner === "freelancer") {
      // LOGIQUE FREELANCER (Routage vers Users)
      if (!formData.id_zone_base || !formData.id_zone_couverte) {
          setLoading(false);
          return alert("❌ Erreur : Zones d'intervention invalides.");
      }

      const fullNumber = `${formData.country_code}${formData.number}`;
      const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;

      Object.keys(formData).forEach(key => {
        // Exclure les champs de l'autre logique et les temporaires
        if (["number", "country_code", "nom_partner", "nom_structure", "numero_immatricule", "adresse_structure", "contact_structure", "user_id", "webhook_url", "token"].includes(key)) return;
        
        if (formData[key] !== null && formData[key] !== "") {
          data.append(key, formData[key]);
        }
      });

      data.append("number", fullNumber);
      data.append("address", fullAddress);

      if (position) {
        data.append("latitude", position.lat || position[0]);
        data.append("longitude", position.lng || position[1]);
      }

      try {
        const res = await axios.post("http://localhost:3000/api/users/add", data, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        if (res.data.success) {
          alert("✅ Partenaire Freelancer créé avec succès !");
          navigate("/admin-dashboard/partner");
        }
      } catch (err) {
        alert(err.response?.data?.error || "Erreur serveur");
      }
    } 
    else {
      // LOGIQUE MANUAL & APPLICATION (Routage vers Partners)
      data.append("nom_partner", formData.nom_partner);
      data.append("type_partner", typePartner);
      
      if (typePartner === "manual") {
        data.append("user_id", formData.user_id);
        data.append("nom_structure", formData.nom_structure);
        data.append("adresse_structure", formData.adresse_structure);
        data.append("contact_structure", formData.contact_structure);
        data.append("numero_immatricule", formData.numero_immatricule);
      } else {
        data.append("webhook_url", formData.webhook_url);
        data.append("token", formData.token);
      }
      
      try {
        await axios.post("http://localhost:3000/api/partners", data, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        alert("✅ Partenaire créé avec succès !");
        navigate("/admin-dashboard/partner");
      } catch (err) {
        alert(err.response?.data?.message || "Erreur lors de la création");
      }
    }
    setLoading(false);
  };

  // Filtrage pour les zones (Mode Freelancer)
  const filteredZonesBase = zones
    .filter(z => z.country === formData.country)
    .filter(z => z.city.toLowerCase().includes(searchZoneBase.toLowerCase()));

  const filteredZonesCouverte = zones
    .filter(z => z.country === formData.country)
    .filter(z => z.city.toLowerCase().includes(searchZoneCouverte.toLowerCase()));

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit text-white">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#7CB888] font-medium mb-8 hover:opacity-80 transition-all">
        <HiOutlineArrowLeft size={18} />
        Retour
      </button>

      <div className="max-w-5xl mx-auto bg-[#24224A] rounded-[2rem] border border-white/10 p-6 md:p-10 shadow-2xl mb-4">
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="w-16 h-16 bg-[#7CB888]/10 text-[#7CB888] rounded-2xl flex items-center justify-center mb-4">
            <HiOutlineTruck size={32} />
          </div>
          <h2 className="text-4xl font-black text-white">Nouveau Partenaire</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-12" autoComplete="off">
          
          {/* SÉLECTION TYPE & NOM GLOBAL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 p-8 rounded-3xl border border-white/5">
            <div className="space-y-2">
              <label className="text-[10px] text-[#FFB930] uppercase tracking-widest ml-1">Type de Partenariat</label>
              <select onChange={(e) => setTypePartner(e.target.value)} className="w-full bg-[#7CB888] text-[#24224A] font-medium rounded-xl py-4 px-6 outline-none cursor-pointer shadow-lg" required>
                <option value="">-- Choisir un type --</option>
                <option value="freelancer">Freelancer (Livreur Indépendant)</option>
                <option value="manual">Manual (Structure avec Manager)</option>
                <option value="application">Application (API)</option>
              </select>
            </div>
            {/* On masque le nom de la structure si c'est un freelancer pur (qui a nom/prénom) */}
            {typePartner !== "freelancer" && (
              <div className="space-y-2">
                <label className="text-[10px] text-[#FFB930] uppercase tracking-widest ml-1">Nom du Partenaire</label>
                <input name="nom_partner" placeholder="Ex: Flash Delivery" onChange={handleChange} className="w-full bg-[#24224A] text-white rounded-xl py-4 px-6 outline-none border border-white/10 focus:border-[#7CB888] transition-all" required />
              </div>
            )}
          </div>

          {/* SECTION FREELANCER (Réplique Exacte Delivery) */}
          {typePartner === "freelancer" && (
            <div className="space-y-10 animate-in fade-in slide-in-from-top-4">
              <div className="space-y-6">
                <h4 className="text-lg text-[#7CB888] flex items-center gap-3">
                   <span className="w-10 h-[2px] bg-[#7CB888] rounded-full"></span> Informations personnelles
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Prénom</label>
                        <input name="firstname" value={formData.firstname} onChange={handleChange} placeholder="Prénom du livreur" className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Nom</label>
                        <input name="name" value={formData.name} onChange={handleChange} placeholder="Nom de famille" className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Email</label>
                        <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Adresse email" className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required autoComplete="new-password"/>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Téléphone</label>
                        <div className="flex gap-2">
                            <select name="country_code" value={formData.country_code} onChange={handleChange} className="w-1/3 bg-[#24224A] border border-[#FFFFFF]/20 rounded-2xl py-4 px-2 text-[#FFFFFF] outline-none cursor-pointer focus:border-[#7CB888]">
                                {countryCodes.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                            </select>
                            <input name="number" value={formData.number} onChange={handleChange} placeholder="Numéro sans l'indicatif" className="w-2/3 bg-[#24224A] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none focus:border-[#7CB888]" required />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Pays</label>
                        <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 text-[#FFFFFF] outline-none focus:border-[#7CB888] cursor-pointer" required>
                            {countries.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Ville</label>
                        <div className="relative">
                            <input list="cities-list" name="city" value={formData.city} onChange={handleChange} placeholder="Sélectionnez la ville" className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                            <datalist id="cities-list">
                                {filteredCities.map((city, idx) => <option key={idx} value={city} />)}
                            </datalist>
                        </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Quartier exact (Obligatoire)</label>
                        <input name="quartier" value={formData.quartier} onChange={handleChange} placeholder="Ex: ACI 2000, Faladié..." className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 focus:border-[#7CB888] rounded-2xl py-4 px-6 outline-none transition-all" required autoComplete="new-string" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm text-[#FFFFFF] ml-1 block">Mot de passe provisoire</label>
                        <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Créez le mot de passe du livreur" className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required autoComplete="new-password" />
                    </div>

                    <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-6 bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-[2rem] border-dashed">
                        <div className="shrink-0">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Aperçu" className="w-20 h-20 rounded-2xl object-cover border-2 border-[#FFFFFF] shadow-sm" />
                            ) : (
                                <div className="w-20 h-20 bg-[#7CB888]/20 rounded-2xl text-[#7CB888] flex items-center justify-center border-2 border-transparent shadow-sm">
                                    <HiOutlinePhoto size={32} />
                                </div>
                            )}
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                            <label className="text-sm text-[#FFFFFF] block mb-2">Photo de profil (Optionnelle)</label>
                            <input name="image" type="file" accept="image/*" onChange={handleChange} className="block mt-2 mx-auto sm:mx-0 text-sm text-[#FFFFFF]/70 cursor-pointer transition-colors" />
                        </div>
                    </div>
                </div>
              </div>

              <div className="p-8 bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] space-y-8">
                <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineShieldCheck size={20}/> Accréditation logistique</h4>
                
                <div className="space-y-4 bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-2xl">
                  <div className="flex justify-between items-center">
                    <label className="text-sm text-[#FFFFFF]">Fiabilité initiale</label>
                    <span className="bg-[#FFFFFF]/10 text-[#FFFFFF] px-4 py-1 rounded-full text-sm">{(formData.niveau_fiabilite * 100).toFixed(0)}%</span>
                  </div>
                  <input type="range" name="niveau_fiabilite" min="0" max="1" step="0.1" value={formData.niveau_fiabilite} onChange={handleChange} className="w-full h-2 bg-[#FFFFFF]/30 rounded-lg appearance-none cursor-pointer accent-[#7CB888]" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2 space-y-2 mt-2">
                    <label className="text-sm text-[#FFFFFF] ml-2 block">Véhicule attitré</label>
                    <select name="id_vehicule" value={formData.id_vehicule} onChange={handleChange} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 text-[#FFFFFF] outline-none focus:border-[#7CB888] cursor-pointer transition-colors" required>
                        <option value="">-- Choisir véhicule --</option>
                        {vehicules.map(v => <option key={v.IdVehicule} value={v.IdVehicule}>{v.NomVehicule}</option>)}
                    </select>
                  </div>

                  {/* Recherche Zone Base */}
                  <div className="space-y-2 relative">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Zone de base (Recherche)</label>
                      <div className="relative">
                        <input type="text" placeholder="Chercher ville..." value={searchZoneBase} onFocus={() => setShowZoneBaseList(true)} onChange={(e) => setSearchZoneBase(e.target.value)} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 pl-10 pr-4 text-[#FFFFFF] outline-none focus:border-[#7CB888]" />
                      </div>
                      {showZoneBaseList && (
                        <div className="absolute z-50 w-full mt-1 bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                          {filteredZonesBase.length > 0 ? filteredZonesBase.map(z => (
                            <div key={z.id_zone} onClick={() => { setFormData(prev => ({ ...prev, id_zone_base: z.id_zone })); setSearchZoneBase(z.city); setShowZoneBaseList(false); }} className="px-4 py-3 hover:bg-[#7CB888]/20 cursor-pointer text-[#FFFFFF] border-b border-[#FFFFFF]/5">
                              {z.city}
                            </div>
                          )) : <div className="px-4 py-3 text-[#FFFFFF]/40">Aucun résultat</div>}
                        </div>
                      )}
                  </div>

                  {/* Recherche Zone Couverte */}
                  <div className="space-y-2 relative">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Zone couverte (Recherche)</label>
                      <div className="relative">
                      
                        <input type="text" placeholder="Chercher ville..." value={searchZoneCouverte} onFocus={() => setShowZoneCouverteList(true)} onChange={(e) => setSearchZoneCouverte(e.target.value)} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 pl-10 pr-4 text-[#FFFFFF] outline-none focus:border-[#7CB888]" />
                      </div>
                      {showZoneCouverteList && (
                        <div className="absolute z-50 w-full mt-1 bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                          {filteredZonesCouverte.length > 0 ? filteredZonesCouverte.map(z => (
                            <div key={z.id_zone} onClick={() => { setFormData(prev => ({ ...prev, id_zone_couverte: z.id_zone })); setSearchZoneCouverte(z.city); setShowZoneCouverteList(false); }} className="px-4 py-3 hover:bg-[#7CB888]/20 cursor-pointer text-[#FFFFFF] border-b border-[#FFFFFF]/5">
                              {z.city}
                            </div>
                          )) : <div className="px-4 py-3 text-[#FFFFFF]/40">Aucun résultat</div>}
                        </div>
                      )}
                  </div>

                  <div className="space-y-2 bg-[#24224A] border border-[#FFFFFF]/20 p-4 rounded-xl mt-2">
                    <label className="flex items-center gap-2 text-sm text-[#FFFFFF] mb-2"><HiOutlineIdentification size={16}/> Copie CNI / identité</label>
                    <input name="cni" type="file" accept="image/*" onChange={handleChange} className="w-full text-sm text-[#FFFFFF]/70 cursor-pointer transition-colors" required />
                  </div>
                  
                  <div className="space-y-2 flex flex-col justify-center mt-2">
                    <label className="text-sm text-[#FFFFFF] ml-2 block">Caution déposée (FCFA)</label>
                    <input name="caution" placeholder="Ex: 50000" value={formData.caution} onChange={handleChange} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none focus:border-[#7CB888] transition-colors" />
                  </div>
                </div>
              </div>

              <div className="p-8 bg-[#24224A] rounded-[2.5rem] border border-[#FFFFFF]/20 space-y-6 shadow-xl">
                <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineMapPin size={20}/> Point de positionnement</h4>
                <p className="text-sm text-[#FFFFFF] bg-[#24224A] border border-[#FFFFFF]/20 p-3 rounded-xl inline-block">💡 Cliquez sur la carte pour définir la position de base du livreur.</p>
                <div className="rounded-[2rem] overflow-hidden border-4 border-[#FFFFFF]/20 shadow-sm h-[350px] relative">
                  <MapContainer center={[12.63, -8.0]} zoom={6} style={{ height: "100%", width: "100%" }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapClickHandler onClick={(latlng) => setPosition(latlng)} />
                    {position && <Marker position={position}></Marker>}
                  </MapContainer>
                </div>
              </div>
            </div>
          )}

          {/* MODE MANUAL */}
          {typePartner === "manual" && (
            <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 space-y-10 animate-in slide-in-from-bottom-4 shadow-xl">
              <h3 className="text-[#FFB930] text-[12px] uppercase tracking-[0.2em] flex items-center gap-3 border-b border-white/5 pb-6">
                <HiOutlineBuildingOffice size={22} /> Détails de la Structure
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] text-white/40 uppercase tracking-widest ml-1">Manager Responsable</label>
                  <select name="user_id" onChange={handleChange} className="w-full bg-[#24224A] text-white rounded-xl py-4 px-6 outline-none border border-white/10 focus:border-[#7CB888]" required>
                    <option value="">-- Sélectionner un manager --</option>
                    {managers.map(u => <option key={u.id} value={u.id} className="bg-[#24224A]">{u.name} ({u.email})</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-white/40 uppercase tracking-widest ml-1">Nom de la structure</label>
                  <input name="nom_structure" placeholder="Ex: Sagara Express" onChange={handleChange} className="w-full bg-[#24224A] text-white rounded-xl py-4 px-6 outline-none border border-white/10 focus:border-[#7CB888]" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-white/40 uppercase tracking-widest ml-1">N° Immatriculation / RCCM</label>
                  <input name="numero_immatricule" placeholder="Ex: RCCM-BKO-2024..." onChange={handleChange} className="w-full bg-[#24224A] text-white rounded-xl py-4 px-6 outline-none border border-white/10 focus:border-[#7CB888]" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-white/40 uppercase tracking-widest ml-1">Contact structure</label>
                  <input name="contact_structure" placeholder="Ex: +223 70 00 00 00" onChange={handleChange} className="w-full bg-[#24224A] text-white rounded-xl py-4 px-6 outline-none border border-white/10 focus:border-[#7CB888]" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-white/40 uppercase tracking-widest ml-1">Adresse du siège</label>
                  <input name="adresse_structure" placeholder="Ex: Hamdallaye ACI 2000" onChange={handleChange} className="w-full bg-[#24224A] text-white rounded-xl py-4 px-6 outline-none border border-white/10 focus:border-[#7CB888]" required />
                </div>
              </div>
            </div>
          )}

          {/* MODE APPLICATION */}
          {typePartner === "application" && (
            <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 space-y-6 shadow-sm">
              <h3 className="text-[#FFB930] text-[10px] uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-4"><HiOutlineCommandLine size={20} /> Paramètres API</h3>
              <div className="space-y-4">
                <input name="webhook_url" placeholder="Webhook URL" onChange={handleChange} className="w-full bg-[#24224A] text-[#7CB888] rounded-xl py-4 px-6 outline-none border border-white/10" required />
                <input name="token" placeholder="Authorization Token" onChange={handleChange} className="w-full bg-[#24224A] text-[#7CB888] rounded-xl py-4 px-6 outline-none border border-white/10" required />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full bg-[#7CB888] text-[#24224A] font-medium py-6 rounded-3xl shadow-2xl text-lg flex items-center justify-center gap-3 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50">
            {loading ? "Création en cours..." : <><HiOutlineLink size={24}/> Finaliser l'enregistrement</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddPartner;