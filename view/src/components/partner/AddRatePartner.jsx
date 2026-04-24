import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  HiOutlineArrowLeft, 
  HiOutlineCurrencyDollar, 
  HiOutlineTruck, 
  HiOutlineMapPin, 
  HiOutlineScale, 
  HiOutlineClock 
} from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";

const AddRate = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [vehicules, setVehicules] = useState([]);
  const [selectedVehicule, setSelectedVehicule] = useState(null);

  const [rate, setRate] = useState({
    zone_depart: "",
    zone_arrive: "",
    country_depart: "",
    city_depart: "",
    quartier_depart: "", 
    country_arrive: "",
    city_arrive: "",
    quartier_arrivee: "", 
    minPoids: "",
    maxPoids: "",
    minVolume: "",
    maxVolume: "",
    min_valeur: "",
    max_valeur: "",
    tarif: "",
    delai_Estime: "",
    devise: "XAF",
  });

  // 📌 Chargement des véhicules
  useEffect(() => {
    const fetchVehicules = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/partners/vehicules");
        setVehicules(res.data.vehicules || []);
      } catch (err) {
        console.error("Erreur chargement véhicules :", err);
      }
    };
    fetchVehicules();
  }, []);

  // 📌 Logique de calcul auto selon le véhicule
  const handleVehiculeSelect = (e) => {
    const vehiculeId = e.target.value;
    const v = vehicules.find((v) => v.IdVehicule === vehiculeId);
    setSelectedVehicule(v);
    if (v) {
      setRate({
        ...rate,
        minPoids: v.min_capacity,
        maxPoids: v.capacity,
        minVolume: v.min_volume,
        maxVolume: v.max_volume,
      });
    }
  };

  const handleChange = (e) => {
    setRate({ ...rate, [e.target.name]: e.target.value });
  };

  // 📌 Soumission API
  const handleSubmit = async (e) => {
    e.preventDefault();
    const partnerId = id;
    setLoading(true);
    try {
      const res = await axios.post(`http://localhost:3000/api/partners/${partnerId}/rates`, {
        ...rate,
        partner_id: partnerId,
      });

      if (res.status === 201) {
        alert("✅ Tarif ajouté avec succès !");
        navigate(`/admin-dashboard/partner`);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white/90">
      {/* Header & Retour */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-white/60 hover:text-[#7CB888] font-bold mb-8 transition-colors group"
      >
        <HiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Retour
      </button>

      <div className="max-w-5xl mx-auto">
        <form
          className="bg-[#2d2a5a] rounded-[3rem] shadow-2xl border border-white/5 p-10 space-y-10"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#7CB888]/10 text-[#7CB888] rounded-2xl flex items-center justify-center mb-4 border border-[#7CB888]/20">
              <HiOutlineCurrencyDollar size={32} />
            </div>
            <h2 className="text-3xl font-extrabold text-white">Ajouter un Tarif</h2>
            <p className="text-white/40 mt-2 text-sm uppercase tracking-widest">Configuration complète des coûts logistiques</p>
          </div>

          {/* 1. Sélection du Véhicule */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1 flex items-center gap-2">
              <HiOutlineTruck className="text-[#7CB888]"/> Véhicule de transport
            </label>
            <select
              className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7CB888]/20 outline-none transition-all font-bold text-white"
              onChange={handleVehiculeSelect}
              required
            >
              <option value="" className="bg-[#2d2a5a]">-- Sélectionnez un véhicule --</option>
              {vehicules.map((v) => (
                <option key={v.IdVehicule} value={v.IdVehicule} className="bg-[#2d2a5a]">
                  {v.NomVehicule} ({v.min_capacity}-{v.capacity} kg)
                </option>
              ))}
            </select>
          </div>

          {/* 2. Zones de départ et d'arrivée (RÉTABLIES COMPLÈTES) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-[#24224A] rounded-[2.5rem] border border-white/5">
            {/* Colonne DÉPART */}
            <div className="space-y-4">
              <h4 className="text-[#7CB888] font-bold text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
                <HiOutlineMapPin/> Origine (Départ)
              </h4>
              <input name="zone_depart" placeholder="Zone de départ *" value={rate.zone_depart} onChange={handleChange} className="w-full bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 focus:ring-1 focus:ring-[#7CB888]/30 outline-none" required />
              <div className="grid grid-cols-2 gap-3">
                <input name="country_depart" placeholder="Pays" value={rate.country_depart} onChange={handleChange} className="bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 text-sm" />
                <input name="city_depart" placeholder="Ville" value={rate.city_depart} onChange={handleChange} className="bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 text-sm" />
              </div>
              <input name="quartier_depart" placeholder="Quartier" value={rate.quartier_depart} onChange={handleChange} className="w-full bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 text-sm" />
            </div>

            {/* Colonne ARRIVÉE */}
            <div className="space-y-4">
              <h4 className="text-[#FFB930] font-bold text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
                <HiOutlineMapPin/> Destination (Arrivée)
              </h4>
              <input name="zone_arrive" placeholder="Zone d’arrivée *" value={rate.zone_arrive} onChange={handleChange} className="w-full bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 focus:ring-1 focus:ring-[#FFB930]/30 outline-none" required />
              <div className="grid grid-cols-2 gap-3">
                <input name="country_arrive" placeholder="Pays" value={rate.country_arrive} onChange={handleChange} className="bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 text-sm" />
                <input name="city_arrive" placeholder="Ville" value={rate.city_arrive} onChange={handleChange} className="bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 text-sm" />
              </div>
              <input name="quartier_arrivee" placeholder="Quartier" value={rate.quartier_arrivee} onChange={handleChange} className="w-full bg-[#2d2a5a] border border-white/5 rounded-xl py-3 px-4 text-sm" />
            </div>
          </div>

          {/* 3. Poids & Volume */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1 flex items-center gap-2"><HiOutlineScale/> Capacités & Dimensions</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-white/20 uppercase ml-1">Poids Min (kg)</label>
                <input name="minPoids" type="number" value={rate.minPoids} onChange={handleChange} className="w-full bg-[#24224A] border-none rounded-xl py-3 px-4 font-bold text-[#7CB888]" required />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-white/20 uppercase ml-1">Poids Max (kg)</label>
                <input name="maxPoids" type="number" value={rate.maxPoids} onChange={handleChange} className="w-full bg-[#24224A] border-none rounded-xl py-3 px-4 font-bold text-[#7CB888]" required />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-white/20 uppercase ml-1">Vol Min (m³)</label>
                <input name="minVolume" type="number" value={rate.minVolume} onChange={handleChange} className="w-full bg-[#24224A] border-none rounded-xl py-3 px-4 font-bold text-[#7CB888]" required />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-white/20 uppercase ml-1">Vol Max (m³)</label>
                <input name="maxVolume" type="number" value={rate.maxVolume} onChange={handleChange} className="w-full bg-[#24224A] border-none rounded-xl py-3 px-4 font-bold text-[#7CB888]" required />
              </div>
            </div>
          </div>

          {/* 4. Valeurs et Tarifs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/5">
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Valeur Marchandise (Min/Max)</label>
              <div className="flex gap-2">
                <input name="min_valeur" type="number" step="0.01" placeholder="Min" value={rate.min_valeur} onChange={handleChange} className="w-1/2 bg-[#24224A] border-none rounded-xl py-3 px-4 shadow-sm" />
                <input name="max_valeur" type="number" step="0.01" placeholder="Max" value={rate.max_valeur} onChange={handleChange} className="w-1/2 bg-[#24224A] border-none rounded-xl py-3 px-4 shadow-sm" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Tarif & Devise</label>
              <div className="flex gap-2">
                <input name="tarif" type="number" placeholder="Prix" value={rate.tarif} onChange={handleChange} className="w-2/3 bg-[#24224A] border-none rounded-xl py-3 px-4 font-black text-[#FFB930] text-xl" required />
                <input name="devise" value={rate.devise} onChange={handleChange} className="w-1/3 bg-[#24224A] border-none rounded-xl py-3 px-4 text-center font-bold text-white/30" />
              </div>
            </div>
          </div>

          {/* 5. Délai */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1 flex items-center gap-2"><HiOutlineClock/> Délai de livraison estimé</label>
            <input name="delai_Estime" placeholder="Ex: 24h à 48h ouvrables" value={rate.delai_Estime} onChange={handleChange} className="w-full bg-[#24224A] border border-white/5 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7CB888]/20 outline-none" />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7CB888] hover:opacity-90 text-white font-bold py-5 rounded-2xl shadow-xl transition-all transform active:scale-[0.98] text-lg mt-4"
          >
            {loading ? "Enregistrement en cours..." : "Confirmer et Ajouter le Tarif"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddRate;