import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HiOutlineArrowLeft, HiOutlineBuildingStorefront, HiOutlinePhoto } from 'react-icons/hi2';
import { useNavigate } from "react-router-dom";

const AddSeller = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Gestion dynamique des pays et villes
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
    country: "Mali", 
    city: "",
    quartier: "",
    password: "", 
    role: "seller", 
    image: null,
    
    // Champs spécifiques au vendeur
    store_name: "", 
    type_boutique: "", 
    ramassage: false,
    indication_ramassage: ""
  });

  // 📌 Chargement initial des Pays et Zones
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const [resCountries, resZones] = await Promise.all([
          axios.get("http://localhost:3000/api/users/country"),
          axios.get("http://localhost:3000/api/zones")
        ]);
        setCountries(resCountries.data.countries || []);
        setZones(resZones.data || []);
      } catch (err) { console.error("Erreur chargement localisation:", err); }
    };
    fetchLocations();
  }, []);

  // 📌 Filtrage des villes selon le pays
  useEffect(() => {
    if (formData.country) {
      const filtered = zones
        .filter(z => z.country.toLowerCase() === formData.country.toLowerCase())
        .map(z => z.city);
      setFilteredCities([...new Set(filtered)]);
    }
  }, [formData.country, zones]);

  // 📌 Gestionnaire de changement des inputs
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
    
    // Construction de l'adresse combinée
    const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;

    Object.keys(formData).forEach(key => {
      if (!["number", "country_code"].includes(key) && formData[key] !== null) {
         data.append(key, formData[key]);
      }
    });

    data.append("number", fullNumber);
    data.append("address", fullAddress);

    try {
      const res = await axios.post("http://localhost:3000/api/users/add", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res.data.success) {
        alert("Vendeur créé avec succès ! ✅");
        navigate("/admin-dashboard/seller");
      }
    } catch (err) { 
        alert(err.response?.data?.error || "Erreur d'ajout"); 
    } finally { 
        setLoading(false); 
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] hover:text-[#FFB930] transition-all mb-8 group">
          <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-colors"><HiOutlineArrowLeft size={20} /></div> Retour
      </button>

      <div className="max-w-4xl mx-auto bg-[#24224A] rounded-[2.5rem] shadow-sm p-8 md:p-12 border border-[#FFFFFF]/20">
        <div className="text-center mb-12">
            <div className="w-20 h-20 bg-[#C54897] text-[#FFFFFF] rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                <HiOutlineBuildingStorefront size={40}/>
            </div>
            {/* Seul le grand titre est en gras (extrabold) */}
            <h2 className="text-3xl font-extrabold text-[#FFFFFF]">Nouveau Vendeur</h2>
            <p className="text-[#FFB930] mt-2">Création d'un espace e-commerce</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* 1. SECTION IDENTITÉ */}
            <div>
                <h4 className="text-lg text-[#7CB888] mb-4">Informations personnelles</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input name="firstname" placeholder="Prénom" onChange={handleChange} className="bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 p-4 rounded-2xl outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888]" required />
                    <input name="name" placeholder="Nom" onChange={handleChange} className="bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 p-4 rounded-2xl outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888]" required />
                    <input name="email" type="email" placeholder="Email de connexion" onChange={handleChange} className="bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 p-4 rounded-2xl outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888]" required />
                    <input name="password" type="password" placeholder="Mot de passe" onChange={handleChange} className="bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 p-4 rounded-2xl outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888]" required />
                </div>
            </div>

            {/* 2. SECTION BOUTIQUE */}
            <div className="p-6 bg-[#24224A] rounded-3xl border border-[#FFFFFF]/20">
                <h4 className="text-lg text-[#7CB888] mb-4">Détails de la boutique</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input name="store_name" placeholder="Nom de la boutique" onChange={handleChange} className="md:col-span-2 bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 p-4 rounded-2xl outline-none text-center focus:border-[#7CB888]" required />
                    
                    <select name="type_boutique" value={formData.type_boutique} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-4 outline-none focus:border-[#7CB888]" required>
                        <option value="">-- Type de boutique --</option>
                        <option value="physique">Boutique physique</option>
                        <option value="en_ligne">Boutique en ligne</option>
                    </select>

                    <div className="flex gap-2">
                        <select name="country_code" value={formData.country_code} onChange={handleChange} className="w-1/3 bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-2 outline-none focus:border-[#7CB888]">
                            {countryCodes.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                        </select>
                        <input name="number" placeholder="Téléphone boutique" onChange={handleChange} className="w-2/3 bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-4 outline-none focus:border-[#7CB888]" required />
                    </div>

                    {/* Options de Ramassage */}
                    <div className="md:col-span-2 bg-[#24224A] border border-[#FFFFFF]/20 p-4 rounded-2xl mt-2">
                        <label className="flex items-center gap-3 cursor-pointer text-[#FFFFFF]">
                            <input type="checkbox" name="ramassage" checked={formData.ramassage} onChange={handleChange} className="w-5 h-5 accent-[#7CB888]" /> 
                            Le vendeur nécessite un ramassage à domicile
                        </label>

                        {formData.ramassage && (
                            <textarea 
                                name="indication_ramassage" 
                                placeholder="Indications spécifiques (Ex: Code porte, Heures d'ouverture...)" 
                                onChange={handleChange} 
                                value={formData.indication_ramassage}
                                className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none focus:border-[#7CB888] resize-none h-20 text-sm mt-3" 
                                required
                            ></textarea>
                        )}
                    </div>
                </div>
            </div>

            {/* 3. SECTION LOCALISATION */}
            <div>
                <h4 className="text-lg text-[#7CB888] mb-4">Adresse de la boutique</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-4 outline-none focus:border-[#7CB888]" required>
                        <option value="">-- Choisir pays --</option>
                        {countries.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>

                    <div className="relative">
                        <input list="cities-list" name="city" placeholder="Ville" value={formData.city} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-4 outline-none focus:border-[#7CB888]" required />
                        <datalist id="cities-list">
                            {filteredCities.map((city, idx) => <option key={idx} value={city} />)}
                        </datalist>
                    </div>

                    <input name="quartier" placeholder="Quartier exact (Ex: Hippodrome)" value={formData.quartier} onChange={handleChange} className="md:col-span-2 w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-4 px-4 outline-none focus:border-[#7CB888]" required />
                </div>
            </div>

            {/* 4. IMAGE DE PROFIL / LOGO */}
            <div className="flex items-center gap-4 bg-[#24224A] p-6 rounded-[2rem] border-2 border-dashed border-[#FFFFFF]/20 justify-center">
                <HiOutlinePhoto size={24} className="text-[#C54897]"/>
                <div className="flex flex-col">
                    <span className="text-sm text-[#FFFFFF]">Logo ou photo du vendeur</span>
                    <input name="image" type="file" onChange={handleChange} className="text-sm text-[#FFFFFF]/70 mt-1" />
                </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-[#7CB888] text-[#FFFFFF] py-5 rounded-2xl shadow-xl hover:opacity-90 transition-all transform active:scale-95 text-lg">
                {loading ? "Création en cours..." : "Enregistrer le vendeur"}
            </button>
        </form>
      </div>
    </div>
  );
};

export default AddSeller;