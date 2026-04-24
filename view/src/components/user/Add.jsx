import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  HiOutlineArrowLeft, HiOutlineUserPlus, HiOutlineMapPin, 
  HiOutlineTruck, HiOutlineBuildingOffice, HiOutlineBuildingStorefront, 
  HiOutlinePhoto, HiOutlineShieldCheck, HiOutlineGlobeEuropeAfrica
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

const Add = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(null);
  
  // États pour les données dynamiques
  const [partners, setPartners] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [countries, setCountries] = useState([]);
  const [zones, setZones] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);

  // Liste des indicatifs Afrique de l'Ouest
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
    name: "",
    firstname: "",
    email: "",
    country_code: "+223",
    number: "",
    // L'adresse sera construite côté back-end avec quartier, ville, pays, mais on garde le champ au cas où
    address: "", 
    country: "Mali",
    city: "",
    quartier: "", // ✅ Nouveau champ Quartier
    password: "",
    role: "",
    image: null,
    // ✅ Nouveaux champs Seller
    store_name: "",
    type_boutique: "",
    ramassage: false,
    indication_ramassage: "",
    // Champs Livreur
    statut: "Freelance",
    nom_entreprise: "",
    id_vehicule: "",
    id_zone_base: "",
    id_zone_couverte: "",
    caution: "",
    niveau_fiabilite: "0.3",
    partner_id: "",
    can_pickup: false,
    can_receive: false
  });

  // 📌 1. Chargement initial des ressources
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [resPartners, resVehicules, resCountries, resZones] = await Promise.all([
          axios.get('http://localhost:3000/api/partners', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          }),
          axios.get("http://localhost:3000/api/partners/vehicules"),
          axios.get("http://localhost:3000/api/users/country"),
          axios.get("http://localhost:3000/api/zones")
        ]);

        setPartners(resPartners.data);
        if (resVehicules.data.success) setVehicules(resVehicules.data.vehicules);
        setCountries(resCountries.data.countries || []);
        setZones(resZones.data || []);
      } catch (err) {
        console.error("Erreur ressources:", err);
      }
    };
    fetchAllData();
  }, []);

  // 📌 2. Filtrage des villes selon le pays sélectionné
  useEffect(() => {
    if (formData.country) {
      const filtered = zones
        .filter(z => z.country.toLowerCase() === formData.country.toLowerCase())
        .map(z => z.city);
      setFilteredCities([...new Set(filtered)]);
    }
  }, [formData.country, zones]);

  // 📌 3. Mise à jour automatique du nom d'entreprise (Seulement pour Entreprise)
  useEffect(() => {
    if (formData.statut === "Entreprise" && formData.partner_id) {
      const selectedPartner = partners.find(p => p.id_partner === formData.partner_id);
      if (selectedPartner) {
        setFormData(prev => ({ ...prev, nom_entreprise: selectedPartner.nom_partner }));
      }
    } else if (formData.statut === "Freelance") {
      setFormData(prev => ({ ...prev, nom_entreprise: "", partner_id: "" }));
    }
  }, [formData.partner_id, formData.statut, partners]);

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    if (files) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else if (type === "checkbox") {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    const fullNumber = `${formData.country_code}${formData.number}`;

    Object.keys(formData).forEach(key => {
      // On n'envoie pas partner_id s'il est vide (cas Freelance)
      if (formData[key] !== null && !["can_pickup", "can_receive", "number", "country_code"].includes(key)) {
        if (key === "partner_id" && formData[key] === "") return; 
        data.append(key, formData[key]);
      }
    });

    data.append("number", fullNumber);

    // L'adresse complète est envoyée au backend (au cas où, mais le back-end utilise le quartier)
    const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;
    data.append("address", fullAddress);

    if ((formData.role === "agency" || formData.role === "delivery") && position) {
      data.append("latitude", position.lat || position[0]);
      data.append("longitude", position.lng || position[1]);
    }

    if (formData.role === "agency") {
      data.append("can_pickup", formData.can_pickup ? "true" : "false");
      data.append("can_receive", formData.can_receive ? "true" : "false");
    }

    try {
      const res = await axios.post("http://localhost:3000/api/users/add", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res.data.success) {
        alert("Utilisateur créé ✅");
        navigate("/admin-dashboard/users");
      }
    } catch (err) {
      alert(err.response?.data?.error || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  // Filtrage des partenaires (Seulement type 'manual' pour le statut Entreprise)
  const manualPartners = partners.filter(p => p.type_partner === "manual");

  return (
    <div className="bg-[#f8fafc] min-h-screen p-4 md:p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 font-bold mb-8 hover:text-[#7c3aed] transition-all group">
        <div className="p-2 rounded-xl group-hover:bg-purple-50 transition-all">
          <HiOutlineArrowLeft size={20} />
        </div>
        Retour
      </button>

      <div className="max-w-5xl mx-auto bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-6 md:p-12">
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="w-20 h-20 bg-purple-50 text-[#7c3aed] rounded-3xl flex items-center justify-center mb-4 shadow-sm">
            <HiOutlineUserPlus size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#1e293b] tracking-tight">Nouvel Utilisateur</h2>
          <p className="text-gray-400 mt-1 italic">Création d'un profil Fidelity</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          
          <div className="space-y-6">
            <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-3">
               <span className="w-10 h-[2px] bg-[#7c3aed]"></span> Identité & Localisation
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input name="name" placeholder="Nom" onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6 outline-none" required />
              <input name="firstname" placeholder="Prénom" onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6 outline-none" required />
              <input name="email" type="email" placeholder="Email" onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6 outline-none" required />
              
              <div className="flex gap-2">
                <select name="country_code" value={formData.country_code} onChange={handleChange} className="w-1/3 bg-[#f0f5ff] rounded-2xl py-4 px-2 font-bold text-xs outline-none">
                  {countryCodes.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                </select>
                <input name="number" placeholder="Téléphone" onChange={handleChange} className="w-2/3 bg-[#f0f5ff] rounded-2xl py-4 px-6 outline-none" required />
              </div>

              <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6 font-bold" required>
                <option value="">-- Choisir Pays --</option>
                {countries.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>

              <div className="relative">
                <input list="cities-list" name="city" placeholder="Ville" value={formData.city} onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6 outline-none" required />
                <datalist id="cities-list">
                  {filteredCities.map((city, idx) => <option key={idx} value={city} />)}
                </datalist>
              </div>

              {/* ✅ Nouveau champ Quartier (Prend toute la largeur pour bien s'intégrer à l'adresse finale) */}
              <input name="quartier" placeholder="Quartier (Ex: Badalabougou)" value={formData.quartier} onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6 md:col-span-2 outline-none" required />

              <input name="password" type="password" placeholder="Mot de passe" onChange={handleChange} className="w-full bg-[#f0f5ff] rounded-2xl py-4 px-6" required />

              <select name="role" onChange={handleChange} className="w-full bg-[#7c3aed] text-white rounded-2xl py-4 px-6 font-black shadow-lg" required>
                <option value="">-- Attribuer un rôle --</option>
                <option value="admin">Administrateur</option>
                <option value="manager">Manager</option>
                <option value="seller">Vendeur</option>
                <option value="customer">Client</option>
                <option value="delivery">Livreur</option>
                <option value="agency">Agence</option>
              </select>

              <div className="md:col-span-2 flex items-center gap-4 bg-gray-50 p-6 rounded-[2rem] border-2 border-dashed border-gray-200">
                <HiOutlinePhoto size={24} className="text-gray-400"/>
                <input name="image" type="file" onChange={handleChange} className="text-xs text-gray-500" />
              </div>
            </div>
          </div>

          {/* SECTION LIVREUR (LOGIQUE DYNAMIQUE FREELANCE/ENTREPRISE) */}
          {formData.role === "delivery" && (
            <div className="p-8 bg-[#0f172a] text-white rounded-[2.5rem] space-y-8 shadow-xl animate-in fade-in slide-in-from-top-4">
              <h4 className="text-emerald-400 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineShieldCheck size={20}/> Profil Logistique</h4>
              
              <div className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase text-gray-400">Fiabilité initiale</label>
                  <span className="bg-emerald-500 text-[#0f172a] px-4 py-1 rounded-full font-black text-sm">{(formData.niveau_fiabilite * 100).toFixed(0)}%</span>
                </div>
                <input type="range" name="niveau_fiabilite" min="0" max="1" step="0.1" value={formData.niveau_fiabilite} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-400" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase ml-2">Statut Livreur</label>
                  <select name="statut" value={formData.statut} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white">
                    <option value="Freelance" className="text-black">Freelance (Indépendant)</option>
                    <option value="Entreprise" className="text-black">Rattaché à une entreprise</option>
                  </select>
                </div>

                {/* On ne montre le sélecteur de partenaire QUE si c'est une Entreprise */}
                {formData.statut === "Entreprise" && (
                  <div className="space-y-1 animate-in slide-in-from-right-2">
                    <label className="text-[10px] text-gray-400 font-bold uppercase ml-2">Sélectionner l'entreprise</label>
                    <select name="partner_id" value={formData.partner_id} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white" required>
                      <option value="" className="text-black">-- Choisir un partenaire --</option>
                      {manualPartners.map(p => (
                        <option key={p.id_partner} value={p.id_partner} className="text-black">{p.nom_partner}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Nom de l'entreprise : Auto-rempli si Entreprise, Masqué si Freelance car géré par le backend */}
                {formData.statut === "Entreprise" && (
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase ml-2">Nom de l'entreprise (Lecture seule)</label>
                    <input name="nom_entreprise" value={formData.nom_entreprise} readOnly className="w-full bg-white/10 border border-white/10 rounded-xl py-3 px-4 text-gray-400 cursor-not-allowed outline-none" placeholder="Sélectionnez un partenaire..." />
                  </div>
                )}

                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase ml-2">Véhicule</label>
                  <select name="id_vehicule" value={formData.id_vehicule} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white" required>
                      <option value="" className="text-black">-- Choisir Véhicule --</option>
                      {vehicules.map(v => <option key={v.IdVehicule} value={v.IdVehicule} className="text-black">{v.NomVehicule}</option>)}
                  </select>
                </div>

                <select name="id_zone_base" value={formData.id_zone_base} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white">
                    <option value="" className="text-black">Zone de base</option>
                    {zones.filter(z => z.country === formData.country).map(z => <option key={z.id_zone} value={z.id_zone} className="text-black">{z.city}</option>)}
                </select>

                <select name="id_zone_couverte" value={formData.id_zone_couverte} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white">
                    <option value="" className="text-black">Zone couverte</option>
                    {zones.filter(z => z.country === formData.country).map(z => <option key={z.id_zone} value={z.id_zone} className="text-black">{z.city}</option>)}
                </select>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase ml-2">Copie CNI</label>
                  <input name="cni" type="file" onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-xs" required={formData.statut === "Freelance"} />
                </div>
                
                <input name="caution" placeholder="Caution FCFA" onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none" />
              </div>
            </div>
          )}

          {/* AGENCE / MAP SECTION */}
          {(formData.role === "agency" || formData.role === "delivery") && (
            <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 space-y-6">
              <h4 className="text-blue-600 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineMapPin size={20}/> Localisation</h4>
              {formData.role === "agency" && (
                <div className="flex gap-8 px-4 font-bold text-gray-600">
                  <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" name="can_pickup" checked={formData.can_pickup} onChange={handleChange} /> Pickup</label>
                  <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" name="can_receive" checked={formData.can_receive} onChange={handleChange} /> Réception</label>
                </div>
              )}
              <div className="rounded-[2rem] overflow-hidden border-4 border-white shadow-xl h-[400px] relative">
                <MapContainer center={[12.63, -8.0]} zoom={6} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <MapClickHandler onClick={(latlng) => setPosition(latlng)} />
                  {position && <Marker position={position}></Marker>}
                </MapContainer>
              </div>
            </div>
          )}

          {/* ✅ SECTION SELLER (MISE À JOUR) */}
          {formData.role === "seller" && (
            <div className="p-8 bg-purple-50 rounded-[2.5rem] border border-purple-100 space-y-6 animate-in fade-in slide-in-from-top-4">
              <h4 className="text-purple-600 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineBuildingStorefront size={20}/> Détails de la Boutique</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input name="store_name" placeholder="Nom de la boutique" onChange={handleChange} className="w-full bg-white rounded-xl py-4 px-6 outline-none shadow-sm" required />
                
                <select name="type_boutique" value={formData.type_boutique} onChange={handleChange} className="w-full bg-white rounded-xl py-4 px-6 outline-none shadow-sm font-bold text-gray-600" required>
                  <option value="">-- Type de Boutique --</option>
                  <option value="Electronique">Électronique</option>
                  <option value="Mode">Mode & Vêtements</option>
                  <option value="Alimentation">Alimentation</option>
                  <option value="Beaute">Beauté & Santé</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4 border border-purple-100/50">
                <label className="flex items-center gap-3 cursor-pointer font-bold text-purple-700">
                  <input type="checkbox" name="ramassage" checked={formData.ramassage} onChange={handleChange} className="w-5 h-5 accent-purple-600" /> 
                  Activer le service de Ramassage à domicile
                </label>

                {formData.ramassage && (
                  <textarea 
                    name="indication_ramassage" 
                    placeholder="Indications spécifiques pour le ramassage (Ex: Sonner à la porte bleue au fond du couloir)" 
                    onChange={handleChange} 
                    value={formData.indication_ramassage}
                    className="w-full bg-[#f8fafc] rounded-xl py-3 px-4 outline-none resize-none h-24 text-sm mt-2" 
                    required
                  ></textarea>
                )}
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-black py-5 rounded-[2rem] shadow-xl text-lg transition-all transform active:scale-95">
            {loading ? "Chargement..." : "Finaliser la création"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Add;