import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  HiOutlineArrowLeft, HiOutlineMapPin, 
  HiOutlineTruck, HiOutlinePhoto, HiOutlineShieldCheck, 
  HiOutlineIdentification
} from 'react-icons/hi2';
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

// Gestionnaire de clic pour Leaflet Map
function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) { if (onClick) onClick(e.latlng); }
  });
  return null;
}

const AddDelivery = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(null); 
  const [imagePreview, setImagePreview] = useState(null); 
  
  const [partners, setPartners] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [countries, setCountries] = useState([]);
  const [zones, setZones] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);

  // États pour le filtrage de recherche
  const [searchPartner, setSearchPartner] = useState("");
  const [showPartnerList, setShowPartnerList] = useState(false);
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
  ];

  const [formData, setFormData] = useState({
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
    statut: "Freelance",
    nom_entreprise: "",
    id_vehicule: "",
    id_zone_base: "",
    id_zone_couverte: "",
    cni: null,
    caution: "",
    niveau_fiabilite: "0.3",
    partner_id: ""
  });

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [resPartners, resVehicules, resCountries, resZones] = await Promise.all([
          axios.get('http://localhost:3000/api/partners', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }),
          axios.get("http://localhost:3000/api/partners/vehicules"),
          axios.get("http://localhost:3000/api/users/country"),
          axios.get("http://localhost:3000/api/zones")
        ]);

        setPartners(resPartners.data);
        if (resVehicules.data.success) setVehicules(resVehicules.data.vehicules);
        setCountries(resCountries.data.countries || []);
        setZones(resZones.data || []);
      } catch (err) { console.error("Erreur ressources:", err); }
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

  useEffect(() => {
    if (formData.statut === "Entreprise" && formData.partner_id) {
      const selectedPartner = partners.find(p => p.id_partner === formData.partner_id);
      if (selectedPartner) {
        setFormData(prev => ({ ...prev, nom_entreprise: selectedPartner.nom_partner }));
        setSearchPartner(selectedPartner.nom_partner);
      }
    } else if (formData.statut === "Freelance") {
      setFormData(prev => ({ ...prev, nom_entreprise: "", partner_id: "" }));
      setSearchPartner("");
    }
  }, [formData.partner_id, formData.statut, partners]);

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
    const fullNumber = `${formData.country_code}${formData.number}`;
    const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;

    Object.keys(formData).forEach(key => {
      if (["number", "country_code"].includes(key)) return;
      if (["partner_id", "id_zone_base", "id_zone_couverte", "id_vehicule"].includes(key) && formData[key] === "") {
        return; 
      }
      if (formData[key] !== null) {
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
        alert("Livreur certifié créé ✅");
        navigate("/admin-dashboard/delivery");
      }
    } catch (err) {
      alert(err.response?.data?.error || "Erreur serveur lors de la création.");
    } finally {
      setLoading(false);
    }
  };

  // Logique de filtrage pour les listes
  const filteredPartners = partners
    .filter(p => p.type_partner === "manual")
    .filter(p => p.nom_partner.toLowerCase().includes(searchPartner.toLowerCase()));

  const filteredZonesBase = zones
    .filter(z => z.country === formData.country)
    .filter(z => z.city.toLowerCase().includes(searchZoneBase.toLowerCase()));

  const filteredZonesCouverte = zones
    .filter(z => z.country === formData.country)
    .filter(z => z.city.toLowerCase().includes(searchZoneCouverte.toLowerCase()));

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit relative">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] hover:text-[#FFB930] transition-all mb-8 group">
        <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-all"><HiOutlineArrowLeft size={20} /></div>
        Retour
      </button>

      <div className="max-w-5xl mx-auto bg-[#24224A] rounded-[2.5rem] shadow-sm border border-[#FFFFFF]/20 p-6 md:p-12 mb-4">
        <div className="flex flex-col items-center mb-12 text-center relative">
          <div className="w-20 h-20 bg-[#C54897] text-[#FFFFFF] rounded-3xl flex items-center justify-center mb-4 shadow-sm">
            <HiOutlineTruck size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930]">Nouveau eur</h2>
          <p className="text-[#FFFFFF] mt-2">Création d'un agent livraison</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          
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
                    <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Adresse email" className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" required />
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
                        <option value="">-- Choisir pays --</option>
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
                    <input 
                      name="quartier" 
                      value={formData.quartier} 
                      onChange={handleChange} 
                      placeholder="Ex: ACI 2000, Faladié..." 
                      className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 focus:border-[#7CB888] rounded-2xl py-4 px-6 outline-none transition-all" 
                      required 
                      autoComplete="new-string" 
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm text-[#FFFFFF] ml-1 block">Mot de passe provisoire</label>
                    <input 
                      name="password" 
                      type="password" 
                      value={formData.password} 
                      onChange={handleChange} 
                      placeholder="Créez le mot de passe du livreur" 
                      className="w-full bg-[#24224A] border border-[#FFFFFF]/20 text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-2xl py-4 px-6 outline-none focus:border-[#7CB888]" 
                      required 
                      autoComplete="new-password"
                    />
                </div>

                <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-6 bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-[2rem] border-dashed">
                    <div className="shrink-0">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Aperçu" className="w-20 h-20 rounded-2xl object-cover border-2 border-[#FFFFFF] shadow-sm" />
                        ) : (
                            <div className="w-20 h-20 bg-[#C54897] rounded-2xl text-[#FFFFFF] flex items-center justify-center border-2 border-[#FFFFFF] shadow-sm">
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
              <div className="space-y-2">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Statut livreur</label>
                <select name="statut" value={formData.statut} onChange={handleChange} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 text-[#FFFFFF] outline-none cursor-pointer focus:border-[#7CB888]">
                  <option value="Freelance">Indépendant (Freelance)</option>
                  <option value="Entreprise">Rattaché à une entreprise</option>
                </select>
              </div>

              {formData.statut === "Entreprise" && (
                <div className="space-y-2 relative animate-in slide-in-from-right-2">
                  <label className="text-sm text-[#FFFFFF] ml-2 block">Sélectionner l'entreprise (Recherche)</label>
                  <div className="relative">
                    <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FFFFFF]/40" />
                    <input 
                      type="text"
                      placeholder="Rechercher entreprise..."
                      value={searchPartner}
                      onFocus={() => setShowPartnerList(true)}
                      onChange={(e) => setSearchPartner(e.target.value)}
                      className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 pl-10 pr-4 text-[#FFFFFF] outline-none focus:border-[#7CB888]"
                    />
                  </div>
                  {showPartnerList && (
                    <div className="absolute z-50 w-full mt-1 bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                      {filteredPartners.length > 0 ? filteredPartners.map(p => (
                        <div 
                          key={p.id_partner} 
                          onClick={() => {
                            setFormData(prev => ({ ...prev, partner_id: p.id_partner, nom_entreprise: p.nom_partner }));
                            setSearchPartner(p.nom_partner);
                            setShowPartnerList(false);
                          }}
                          className="px-4 py-3 hover:bg-[#7CB888]/20 cursor-pointer text-[#FFFFFF] border-b border-[#FFFFFF]/5 last:border-0"
                        >
                          {p.nom_partner}
                        </div>
                      )) : <div className="px-4 py-3 text-[#FFFFFF]/40">Aucun résultat</div>}
                    </div>
                  )}
                </div>
              )}

              <div className="md:col-span-2 space-y-2 mt-4">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Véhicule attitré</label>
                <select name="id_vehicule" value={formData.id_vehicule} onChange={handleChange} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 text-[#FFFFFF] outline-none focus:border-[#7CB888] cursor-pointer transition-colors" required>
                    <option value="">-- Choisir véhicule --</option>
                    {vehicules.map(v => <option key={v.IdVehicule} value={v.IdVehicule}>{v.NomVehicule}</option>)}
                </select>
              </div>

              {/* Champ Zone de base avec Recherche */}
              <div className="space-y-2 relative">
                  <label className="text-sm text-[#FFFFFF] ml-2 block">Zone de base (Recherche)</label>
                  <div className="relative">

                    <input 
                      type="text"
                      placeholder="Chercher ville..."
                      value={searchZoneBase}
                      onFocus={() => setShowZoneBaseList(true)}
                      onChange={(e) => setSearchZoneBase(e.target.value)}
                      className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 pl-10 pr-4 text-[#FFFFFF] outline-none focus:border-[#7CB888]"
                    />
                  </div>
                  {showZoneBaseList && (
                    <div className="absolute z-50 w-full mt-1 bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                      {filteredZonesBase.length > 0 ? filteredZonesBase.map(z => (
                        <div 
                          key={z.id_zone} 
                          onClick={() => {
                            setFormData(prev => ({ ...prev, id_zone_base: z.id_zone }));
                            setSearchZoneBase(z.city);
                            setShowZoneBaseList(false);
                          }}
                          className="px-4 py-3 hover:bg-[#7CB888]/20 cursor-pointer text-[#FFFFFF] border-b border-[#FFFFFF]/5"
                        >
                          {z.city}
                        </div>
                      )) : <div className="px-4 py-3 text-[#FFFFFF]/40">Aucun résultat</div>}
                    </div>
                  )}
              </div>

              {/* Champ Zone couverte avec Recherche */}
              <div className="space-y-2 relative">
                  <label className="text-sm text-[#FFFFFF] ml-2 block">Zone couverte (Recherche)</label>
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="Chercher ville..."
                      value={searchZoneCouverte}
                      onFocus={() => setShowZoneCouverteList(true)}
                      onChange={(e) => setSearchZoneCouverte(e.target.value)}
                      className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 pl-10 pr-4 text-[#FFFFFF] outline-none focus:border-[#7CB888]"
                    />
                  </div>
                  {showZoneCouverteList && (
                    <div className="absolute z-50 w-full mt-1 bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                      {filteredZonesCouverte.length > 0 ? filteredZonesCouverte.map(z => (
                        <div 
                          key={z.id_zone} 
                          onClick={() => {
                            setFormData(prev => ({ ...prev, id_zone_couverte: z.id_zone }));
                            setSearchZoneCouverte(z.city);
                            setShowZoneCouverteList(false);
                          }}
                          className="px-4 py-3 hover:bg-[#7CB888]/20 cursor-pointer text-[#FFFFFF] border-b border-[#FFFFFF]/5"
                        >
                          {z.city}
                        </div>
                      )) : <div className="px-4 py-3 text-[#FFFFFF]/40">Aucun résultat</div>}
                    </div>
                  )}
              </div>

              <div className="space-y-2 bg-[#24224A] border border-[#FFFFFF]/20 p-4 rounded-xl mt-2">
                <label className="flex items-center gap-2 text-sm text-[#FFFFFF] mb-2"><HiOutlineIdentification size={16}/> Copie CNI / pièce d'identité</label>
                <input name="cni" type="file" accept="image/*" onChange={handleChange} className="w-full text-sm text-[#FFFFFF]/70 cursor-pointer transition-colors" required={formData.statut === "Freelance"} />
              </div>
              
              <div className="space-y-2 flex flex-col justify-center mt-2">
                <label className="text-sm text-[#FFFFFF] ml-2 block">Caution déposée (FCFA)</label>
                <input name="caution" placeholder="Ex: 50000" value={formData.caution} onChange={handleChange} className="w-full bg-[#24224A] border border-[#FFFFFF]/20 rounded-xl py-3 px-4 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none focus:border-[#7CB888] transition-colors" />
              </div>
            </div>
          </div>

          <div className="p-8 bg-[#24224A] rounded-[2.5rem] border border-[#FFFFFF]/20 space-y-6">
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

          <button type="submit" disabled={loading} className="w-full bg-[#7CB888] hover:opacity-90 text-[#FFFFFF] py-5 rounded-[2rem] shadow-xl text-lg transition-all transform active:scale-[0.98] disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-3">
            {loading ? <div className="w-6 h-6 border-4 border-[#FFFFFF]/30 border-t-[#FFFFFF] rounded-full animate-spin"></div> : <><HiOutlineTruck size={24}/> Enregistrer le livreur</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddDelivery;