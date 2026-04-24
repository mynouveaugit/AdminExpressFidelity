import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineMapPin, 
  HiOutlineTruck, HiOutlinePhoto, HiOutlineShieldCheck, 
  HiOutlineLockClosed, HiOutlineIdentification
} from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import bcrypt from "bcryptjs";

// Gestionnaire de clic sur la carte
function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) { if (onClick) onClick(e.latlng); }
  });
  return null;
}

const EditDelivery = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // États de données
  const [countries, setCountries] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [partners, setPartners] = useState([]);
  const [zones, setZones] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  
  // États UI
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [position, setPosition] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [cniPreview, setCniPreview] = useState(null);

  const [formData, setFormData] = useState({
    name: "", 
    firstname: "", 
    email: "", 
    phone_number: "", 
    country: "", 
    city: "", 
    quartier: "",
    password: "", 
    role: "delivery", 
    image: null,
    
    // Logistique Livreur
    statut: "Freelance",
    nom_entreprise: "",
    id_vehicule: "",
    id_zone_base: "",
    id_zone_couverte: "",
    partner_id: "",
    caution: "", 
    niveau_fiabilite: "", 
    cni: null,
  });

  // 📌 1. Charger les données du Livreur
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/users/${id}`);
        if (res.data.success) {
          const u = Array.isArray(res.data.user) ? res.data.user[0] : res.data.user;
          
          setFormData({
            ...u,
            password: "", // Sécurité
            name: u.name || u.lastname || "",
            phone_number: u.phone_number || u.telephone || "",
            quartier: u.quartier || "",
            
            // Détails Livreur
            statut: u.details?.statut || "Freelance",
            nom_entreprise: u.details?.nom_entreprise || "",
            id_vehicule: u.details?.id_vehicule || "",
            id_zone_base: u.details?.id_zone_base || "",
            id_zone_couverte: u.details?.id_zone_couverte || "",
            partner_id: u.details?.partner_id || "",
            caution: u.details?.caution || "",
            niveau_fiabilite: u.details?.niveau_fiabilite || "",
          });

          // Prévisualisations si existantes
          if (u.image) setImagePreview(u.image);
          if (u.details?.cni) setCniPreview(u.details.cni);

          // Position Map
          if (u.details?.latitude && u.details?.longitude) {
            setPosition([parseFloat(u.details.latitude), parseFloat(u.details.longitude)]);
          }
        }
      } catch (err) { 
        console.error("Erreur chargement livreur :", err); 
      }
    };
    fetchUser();
  }, [id]);

  // 📌 2. Charger les ressources (Pays, Véhicules, Zones, Partenaires)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [countryRes, vehiculeRes, partRes, zoneRes] = await Promise.all([
          axios.get("http://localhost:3000/api/users/country"),
          axios.get("http://localhost:3000/api/partners/vehicules"),
          axios.get("http://localhost:3000/api/partners", { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }),
          axios.get("http://localhost:3000/api/zones")
        ]);
        setCountries(countryRes.data.countries || []);
        if (vehiculeRes.data.success) setVehicules(vehiculeRes.data.vehicules);
        setPartners(partRes.data || []);
        setZones(zoneRes.data || []);
      } catch (err) { console.error("Erreur ressources :", err); }
    };
    fetchData();
  }, []);

  // 📌 3. Filtrage dynamique des villes
  useEffect(() => {
    if (formData.country) {
      const filtered = zones
        .filter(z => z.country.toLowerCase() === formData.country.toLowerCase())
        .map(z => z.city);
      setFilteredCities([...new Set(filtered)]);
    }
  }, [formData.country, zones]);

  // 📌 4. Gestion Entreprise vs Freelance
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
    const { name, value, files } = e.target;
    
    if (files && files[0]) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
      
      const fileUrl = URL.createObjectURL(files[0]);
      if (name === "image") setImagePreview(fileUrl);
      if (name === "cni") setCniPreview(fileUrl);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // 📌 5. Soumission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const data = new FormData();
    const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;
    
    let passwordToSend = formData.password;
    if (showPasswordInput && passwordToSend.trim() !== "") {
      const salt = bcrypt.genSaltSync(10);
      passwordToSend = bcrypt.hashSync(passwordToSend, salt);
    }

    Object.keys(formData).forEach((key) => {
      // 🚨 Empêcher l'envoi de clés étrangères vides
      if (["partner_id", "id_zone_base", "id_zone_couverte", "id_vehicule"].includes(key) && (formData[key] === "" || formData[key] === null)) {
        return; 
      }

      if (formData[key] !== null && formData[key] !== "") {
        if (key === "password") {
          if (showPasswordInput && formData.password.trim() !== "") {
            data.append("password", passwordToSend);
          }
        } else {
          data.append(key, formData[key]);
        }
      }
    });

    data.append("address", fullAddress);

    // Position
    if (position) {
      data.append("latitude", position[0] || position.lat);
      data.append("longitude", position[1] || position.lng);
    }

    try {
      const res = await axios.put(`http://localhost:3000/api/users/update/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res.data.success) {
        alert("Modifications enregistrées ! ✅");
        navigate("/admin-dashboard/delivery");
      } else {
        alert(res.data.error || "Erreur lors de la modification");
      }
    } catch (err) { 
      alert(err.response?.data?.error || "Erreur serveur"); 
    } finally { 
      setLoading(false); 
    }
  };

  const manualPartners = partners.filter(p => p.type_partner === "manual");

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit relative">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] hover:text-[#FFB930] transition-all mb-8 group">
        <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-all"><HiOutlineArrowLeft size={20} /></div>
        Retour
      </button>

      <form className="max-w-5xl shadow-sm mx-auto bg-[#24224A] rounded-[2.5rem] border border-[#FFFFFF]/20 p-6 md:p-12 mb-4" onSubmit={handleSubmit}>
        
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="w-20 h-20 bg-[#C54897] text-[#FFFFFF] rounded-3xl flex items-center justify-center mb-4 shadow-sm">
            <HiOutlinePencilSquare size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930] tracking-tight">Modifier Livreur</h2>
          <p className="text-[#FFFFFF] mt-2">Mise à jour du profil ID #{id}</p>
        </div>

        {/* SECTION 1 : IDENTITÉ & LOCALISATION */}
        <div className="space-y-6">
            <h4 className="text-lg text-[#7CB888] flex items-center gap-3">
               <span className="w-1 h-6 bg-[#7CB888] rounded-full"></span> Identité & localisation
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Prénom</label>
                    <input name="firstname" value={formData.firstname} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                </div>
                
                <div className="space-y-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Nom</label>
                    <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                </div>
                
                <div className="space-y-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Email</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                </div>
                
                <div className="space-y-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Téléphone</label>
                    <input name="phone_number" value={formData.phone_number} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                </div>

                <div className="space-y-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Pays</label>
                    <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888] cursor-pointer" required>
                        <option value="">-- Choisir pays --</option>
                        {countries.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Ville</label>
                    <div className="relative">
                        <input list="cities-list" name="city" value={formData.city} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
                        <datalist id="cities-list">
                            {filteredCities.map((city, idx) => <option key={idx} value={city} />)}
                        </datalist>
                    </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Quartier exact (Obligatoire)</label>
                    <input 
                      name="quartier" 
                      value={formData.quartier} 
                      onChange={handleChange} 
                      placeholder="Ex: ACI 2000, Faladié..." 
                      className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 focus:border-[#7CB888] rounded-2xl py-4 px-6 outline-none transition-all" 
                      required 
                      autoComplete="new-string"
                    />
                </div>

                <input type="text" name="fake_username_trap" className="hidden" aria-hidden="true" tabIndex="-1" />
            </div>
        </div>

        {/* SECTION 2 : PROFIL LOGISTIQUE */}
        <div className="mt-10 p-8 bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] space-y-8">
          <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineShieldCheck size={20}/> Accréditation logistique</h4>
          
          <div className="space-y-4 bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-2xl">
            <div className="flex justify-between items-center">
              <label className="text-sm text-[#FFFFFF]">Fiabilité</label>
              <span className="bg-[#FFFFFF]/10 text-[#FFFFFF] px-4 py-1 rounded-full text-sm">{(formData.niveau_fiabilite * 100).toFixed(0)}%</span>
            </div>
            <input type="range" name="niveau_fiabilite" min="0" max="1" step="0.1" value={formData.niveau_fiabilite} onChange={handleChange} className="w-full h-2 bg-[#FFFFFF]/30 rounded-lg appearance-none cursor-pointer accent-[#7CB888]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2 block">Statut livreur</label>
              <select name="statut" value={formData.statut} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none cursor-pointer focus:border-[#7CB888]">
                <option value="Freelance">Indépendant (Freelance)</option>
                <option value="Entreprise">Rattaché à une entreprise</option>
              </select>
            </div>

            {formData.statut === "Entreprise" && (
              <div className="space-y-2 animate-in slide-in-from-right-2">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Sélectionner l'entreprise</label>
                <select name="partner_id" value={formData.partner_id} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none cursor-pointer focus:border-[#7CB888]" required>
                  <option value="">-- Choisir un partenaire --</option>
                  {manualPartners.map(p => (
                    <option key={p.id_partner} value={p.id_partner}>{p.nom_partner}</option>
                  ))}
                </select>
              </div>
            )}

            {formData.statut === "Entreprise" && (
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Nom de l'entreprise (Lecture seule)</label>
                <input name="nom_entreprise" value={formData.nom_entreprise} readOnly className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 text-[#FFFFFF]/50 cursor-not-allowed outline-none" />
              </div>
            )}

            <div className="md:col-span-2 space-y-2 mt-4">
              <label className="text-sm text-[#FFFFFF] ml-2 block">Véhicule attitré</label>
              <select name="id_vehicule" value={formData.id_vehicule} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none focus:border-[#7CB888] cursor-pointer transition-colors" required>
                  <option value="">-- Choisir véhicule --</option>
                  {vehicules.map(v => <option key={v.IdVehicule} value={v.IdVehicule}>{v.NomVehicule}</option>)}
              </select>
            </div>

            <div className="space-y-2">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Zone de base</label>
                <select name="id_zone_base" value={formData.id_zone_base} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none cursor-pointer focus:border-[#7CB888]">
                    <option value="">Sélectionner zone de base</option>
                    {zones.filter(z => z.country === formData.country).map(z => <option key={z.id_zone} value={z.id_zone}>{z.city}</option>)}
                </select>
            </div>

            <div className="space-y-2">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Zone couverte</label>
                <select name="id_zone_couverte" value={formData.id_zone_couverte} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none cursor-pointer focus:border-[#7CB888]">
                    <option value="">Sélectionner zone de couverture</option>
                    {zones.filter(z => z.country === formData.country).map(z => <option key={z.id_zone} value={z.id_zone}>{z.city}</option>)}
                </select>
            </div>

            <div className="space-y-2 bg-[#24224A] border border-[#FFFFFF]/20 p-4 rounded-xl mt-2">
              <label className="flex items-center gap-2 text-sm text-[#FFFFFF] mb-2"><HiOutlineIdentification size={16}/> Copie CNI / pièce d'identité</label>
              <input name="cni" type="file" accept="image/*" onChange={handleChange} className="w-full text-sm text-[#FFFFFF]/70 cursor-pointer transition-colors" />
              {cniPreview && <img src={cniPreview} alt="CNI" className="mt-3 h-20 rounded-lg object-cover border border-[#FFFFFF]/20" />}
            </div>
            
            <div className="space-y-2 flex flex-col justify-center mt-2">
              <label className="text-sm text-[#FFFFFF] ml-2 block">Caution déposée (FCFA)</label>
              <input name="caution" placeholder="Ex: 50000" value={formData.caution} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none focus:border-[#7CB888] transition-colors" />
            </div>
          </div>
        </div>

        {/* 3. MAP SECTION */}
        <div className="mt-10 p-8 bg-[#24224A] rounded-[2.5rem] border border-[#FFFFFF]/20 space-y-6">
          <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineMapPin size={20}/> Point de positionnement</h4>
          <p className="text-sm text-[#FFFFFF] bg-[#24224A] p-3 border border-[#FFFFFF]/20 rounded-xl inline-block">💡 Cliquez sur la carte pour définir la position de base du livreur.</p>
          <div className="rounded-[2rem] overflow-hidden border-4 border-[#FFFFFF]/20 shadow-sm h-[350px] relative">
            <MapContainer center={position || [12.63, -8.0]} zoom={position ? 15 : 6} style={{ height: "100%", width: "100%" }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapClickHandler onClick={(latlng) => setPosition([latlng.lat, latlng.lng])} />
              {position && <Marker position={position}></Marker>}
            </MapContainer>
          </div>
        </div>

        {/* 4. SÉCURITÉ ET PHOTO */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] space-y-6 flex flex-col justify-center relative overflow-hidden">
                <div className="flex justify-between items-center gap-4 relative z-10">
                    <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineLockClosed size={20}/> Sécurité du compte</h4>
                    <button
                        type="button"
                        onClick={() => setShowPasswordInput(!showPasswordInput)}
                        className="flex items-center gap-2 text-[#FFFFFF] bg-[#24224A] border border-[#FFFFFF]/20 px-4 py-2 rounded-lg transition-all hover:bg-[#C54897]"
                    >
                        {showPasswordInput ? "✖ Annuler" : "🔑 Modifier"}
                    </button>
                </div>

                {showPasswordInput ? (
                    <div className="relative z-10">
                        <input
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Saisissez le nouveau mot de passe"
                            className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-3.5 px-6 outline-none focus:border-[#7CB888]"
                            autoComplete="new-password"
                        />
                    </div>
                ) : (
                    <p className="text-sm text-[#FFFFFF] relative z-10 bg-[#24224A] p-4 border border-[#FFFFFF]/20 rounded-xl">Le mot de passe actuel est masqué (haché brypt).</p>
                )}
            </div>

            <div className="p-8 bg-[#24224A] border border-[#FFFFFF]/20 rounded-[2.5rem] flex flex-col sm:flex-row items-center gap-6 relative group">
                <div className="shrink-0 relative">
                    {imagePreview ? (
                        <img src={imagePreview} alt="Aperçu Profil" className="w-24 h-24 rounded-2xl object-cover border-4 border-[#24224A] shadow-sm transition-transform group-hover:scale-105" />
                    ) : (
                        <div className="w-24 h-24 bg-[#C54897] rounded-2xl text-[#FFFFFF] flex items-center justify-center border-4 border-[#24224A] shadow-sm">
                            <HiOutlinePhoto size={32} />
                        </div>
                    )}
                </div>

                <div className="flex-1 text-center sm:text-left space-y-3">
                    <p className="text-sm text-[#FFFFFF] mb-1">Avatar / photo de profil</p>
                    <label className="block cursor-pointer">
                        <span className="inline-flex items-center gap-2 bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 hover:bg-[#C54897] py-2.5 px-5 rounded-full transition-all shadow-sm">
                            <HiOutlinePhoto size={16}/> {imagePreview ? 'Changer de photo' : 'Sélectionner un fichier'}
                        </span>
                        <input name="image" type="file" accept="image/*" onChange={handleChange} className="hidden" />
                    </label>
                </div>
            </div>
        </div>

        <button 
          type="submit" 
          disabled={loading} 
          className="w-full mt-12 bg-[#7CB888] hover:opacity-90 text-[#FFFFFF] py-5 rounded-[2rem] shadow-xl text-lg transition-all transform active:scale-95 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {loading ? <div className="w-6 h-6 border-4 border-[#FFFFFF]/30 border-t-[#FFFFFF] rounded-full animate-spin"></div> : <><HiOutlinePencilSquare size={24}/> Enregistrer les modifications</>}
        </button>
      </form>
    </div>
  );
};

export default EditDelivery;