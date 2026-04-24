import React, { useState, useEffect } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineUserPlus, HiOutlineTruck, HiOutlineIdentification } from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";

const AddDeliveryUser = () => {
  const navigate = useNavigate();
  const { id: partnerId } = useParams(); // 📌 lié au partenaire via l'URL
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);
  const [vehicules, setVehicules] = useState([]);

  // Logique d'état strictement identique à ton code
  const [formData, setFormData] = useState({
    name: "",
    firstname: "",
    email: "",
    number: "",
    address: "",
    country: "",
    city: "",
    password: "",
    profile: null, // ✅ Correspond au name="profile" de ton input
    cni: null,     // ✅ Correspond au name="cni" de ton input
    caution: "",
    nomVehicule: "" // 🔹 véhicule unique
  });

  // 📌 1. Récupération des pays (Logique Intégrale)
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        setCountries(res.data.countries || []);
      } catch (err) {
        console.error("Erreur récupération pays :", err);
      }
    };
    fetchCountries();
  }, []);

  // 📌 2. Récupération des véhicules (Logique Intégrale)
  useEffect(() => {
    const fetchVehicules = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/partners/vehicules");
        if (response.data.success) {
          setVehicules(response.data.vehicules || []);
        }
      } catch (err) {
        console.error("Erreur récupération véhicules:", err);
      }
    };
    fetchVehicules();
  }, []);

  // 📌 Gestion changement champ
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // 📌 Soumission formulaire (Logique Intégrale)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    try {
      const res = await axios.post(
        `http://localhost:3000/api/partners/${partnerId}/deliveries`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.data.success) {
        alert("Livreur ajouté avec succès ✅");
        navigate(-1);
      } else {
        alert(res.data.error || "Erreur lors de l'ajout");
      }
    } catch (err) {
      console.error("Erreur :", err);
      alert(err.response?.data?.error || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen p-8 font-outfit">
      {/* Bouton Retour */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 font-bold mb-8 hover:text-[#7c3aed] transition-all"
      >
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-5xl mx-auto bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10">
        <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 bg-purple-50 text-[#7c3aed] rounded-2xl flex items-center justify-center mb-4">
              <HiOutlineUserPlus size={32}/>
            </div>
            <h2 className="text-3xl font-extrabold text-[#1e293b]">Ajouter un nouveau livreur</h2>
            <p className="text-gray-400 mt-2 font-medium">Affectation à la flotte du partenaire #{partnerId}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          
          {/* SECTION : INFORMATIONS PERSONNELLES */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-8 h-[1px] bg-gray-200"></span> État civil & Compte
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input name="name" placeholder="Nom" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" required />
              <input name="firstname" placeholder="Prénom" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required />
              <input name="email" type="email" placeholder="Adresse Email" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required />
              <input name="number" placeholder="Numéro de téléphone" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required />
              <input name="address" placeholder="Adresse complète" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required />
              
              <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20 outline-none font-bold" required>
                <option value="">Sélectionner un pays</option>
                {countries.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>

              <input name="city" placeholder="Ville" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required />
              <input name="password" type="password" placeholder="Mot de passe" onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required />
            </div>
          </div>

          {/* SECTION : DOCUMENTS & LOGISTIQUE (Dark Mode Style) */}
          <div className="p-8 bg-[#0f172a] rounded-[2rem] text-white space-y-8">
            <h3 className="text-emerald-400 font-bold flex items-center gap-2 uppercase tracking-widest text-xs">
              <HiOutlineTruck size={18}/> Logistique & Pièces Justificatives
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Photo Profil */}
                <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-bold ml-1 uppercase">Photo de profil</label>
                    <input name="profile" type="file" accept="image/*" onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-emerald-500 file:text-white file:font-bold cursor-pointer" required />
                </div>

                {/* CNI */}
                <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-bold ml-1 uppercase">Carte d'identité (CNI)</label>
                    <input name="cni" type="file" accept="image/*" onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-emerald-500 file:text-white file:font-bold cursor-pointer" required />
                </div>

                {/* Caution */}
                <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-bold ml-1 uppercase">Caution (FCFA)</label>
                    <input name="caution" placeholder="Ex: 50000" onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:ring-1 focus:ring-emerald-500 outline-none" />
                </div>

                {/* Véhicule */}
                <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-bold ml-1 uppercase">Véhicule Attribué</label>
                    <select name="nomVehicule" value={formData.nomVehicule} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:ring-1 focus:ring-emerald-500 outline-none text-white font-medium" required>
                        <option value="" className="bg-[#0f172a]">-- Choisir un véhicule --</option>
                        {vehicules.map((v) => (
                            <option key={v.NomVehicule} value={v.NomVehicule} className="bg-[#0f172a]">
                                {v.NomVehicule} (Capacité: {v.capacity}kg, Vol: {v.min_volume}-{v.max_volume}m³)
                            </option>
                        ))}
                    </select>
                </div>
            </div>
          </div>

          {/* Bouton de soumission */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold py-5 rounded-2xl shadow-lg shadow-purple-500/20 transition-all transform active:scale-[0.98] text-lg"
          >
            {loading ? "Enregistrement en cours..." : "Confirmer et Créer le Livreur"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddDeliveryUser;