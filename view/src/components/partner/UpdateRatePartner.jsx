import React, { useState, useEffect } from "react";
import axios from "axios";
// Icônes de remplacement garanties sans erreur de définition
import { 
  HiOutlineArrowLeft, 
  HiOutlineCurrencyDollar, 
  HiOutlineMapPin, 
  HiOutlineScale, 
  HiOutlineClock 
} from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";

const UpdateRate = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ID du tarif récupéré via l'URL
  const [loading, setLoading] = useState(false);
  const [rate, setRate] = useState(null);

  // 📌 1. Récupération des données (Logique Mapping STRICTEMENT conservée)
  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/partners/rates/${id}`);
        // On respecte les noms de colonnes exacts retournés par ton API
        setRate({
          zone_depart: res.data.zone_depart || "",
          zone_arrive: res.data.zone_arrivee || "", 
          country_depart: res.data.country_depart || "",
          city_depart: res.data.city_depart || "",
          quartier_depart: res.data.quartier_depart || "",
          country_arrive: res.data.country_arrive || "",
          city_arrive: res.data.city_arrive || "",
          quartier_arrivee: res.data.quartier_arrivee || "",
          minPoids: res.data.min_poids || "",
          maxPoids: res.data.max_poids || "",
          minVolume: res.data.min_volume || "",
          maxVolume: res.data.max_volume || "",
          min_valeur: res.data.min_valeur || "",
          max_valeur: res.data.max_valeur || "",
          tarif: res.data.tarif || "",
          delai_Estime: res.data.delai_estime || "",
          devise: res.data.devise || "XAF",
          partner_id: res.data.partner_id || "",
        });
      } catch (err) {
        console.error("Erreur chargement tarif :", err);
        alert("Erreur de chargement du tarif.");
      }
    };
    fetchRate();
  }, [id]);

  const handleChange = (e) => {
    setRate({ ...rate, [e.target.name]: e.target.value });
  };

  // 📌 2. Soumission de la mise à jour (Logique API préservée)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`http://localhost:3000/api/partners/rates/${id}`, rate);
      alert("✅ Tarif mis à jour avec succès !");
      navigate(-1); // Retour à la page précédente (vue partenaire)
    } catch (err) {
      console.error("Erreur update tarif :", err);
      alert(err.response?.data?.message || "Erreur lors de la mise à jour.");
    } finally {
      setLoading(false);
    }
  };

  if (!rate) return <div className="p-20 text-center animate-pulse text-[#7c3aed] font-bold font-outfit">Chargement du tarif en cours...</div>;

  return (
    <div className="bg-[#f8fafc] min-h-screen p-8 font-outfit">
      {/* Bouton de retour vers la vue partenaire */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 font-bold mb-8 hover:text-[#7c3aed] transition-all"
      >
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-4xl mx-auto">
        <form
          className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10 space-y-8"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-purple-50 text-[#7c3aed] rounded-2xl flex items-center justify-center mb-4">
              <HiOutlineCurrencyDollar size={32}/>
            </div>
            <h2 className="text-3xl font-extrabold text-[#1e293b]">Modifier le Tarif</h2>
            <p className="text-gray-400 mt-2 font-medium">Ajustement des zones et prix de livraison</p>
          </div>

          {/* 1. SECTIONS ZONES (DÉPART & ARRIVÉE) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
            <div className="space-y-4">
              <h4 className="text-[#7c3aed] font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                <HiOutlineMapPin/> Origine (Départ)
              </h4>
              <input name="zone_depart" placeholder="Zone départ" value={rate.zone_depart} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
              <input name="country_depart" placeholder="Pays" value={rate.country_depart} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
              <input name="city_depart" placeholder="Ville" value={rate.city_depart} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
              <input name="quartier_depart" placeholder="Quartier" value={rate.quartier_depart} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
            </div>

            <div className="space-y-4">
              <h4 className="text-emerald-500 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                <HiOutlineMapPin/> Destination (Arrivée)
              </h4>
              <input name="zone_arrive" placeholder="Zone arrivée" value={rate.zone_arrive} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
              <input name="country_arrive" placeholder="Pays" value={rate.country_arrive} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
              <input name="city_arrive" placeholder="Ville" value={rate.city_arrive} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
              <input name="quartier_arrivee" placeholder="Quartier" value={rate.quartier_arrivee} onChange={handleChange} className="w-full bg-white border-none rounded-xl py-3 px-4 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
            </div>
          </div>

          {/* 2. POIDS & VOLUME (Capacités Techniques) */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <HiOutlineScale/> Capacités & Dimensions
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Poids Min (kg)</label>
                <input name="minPoids" value={rate.minPoids} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 px-4 font-bold text-[#1e293b]" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Poids Max (kg)</label>
                <input name="maxPoids" value={rate.maxPoids} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 px-4 font-bold text-[#1e293b]" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Vol Min (m³)</label>
                <input name="minVolume" value={rate.minVolume} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 px-4 font-bold text-[#1e293b]" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Vol Max (m³)</label>
                <input name="maxVolume" value={rate.maxVolume} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 px-4 font-bold text-[#1e293b]" />
              </div>
            </div>
          </div>

          {/* 3. VALEURS & TARIFICATION */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
            <div className="space-y-4">
              <label className="text-sm font-bold text-gray-700 ml-1">Valeur Marchandise (Min / Max)</label>
              <div className="flex gap-2">
                <input name="min_valeur" type="number" value={rate.min_valeur} onChange={handleChange} placeholder="Min" className="w-1/2 bg-[#f0f5ff] border-none rounded-xl py-3 px-4" />
                <input name="max_valeur" type="number" value={rate.max_valeur} onChange={handleChange} placeholder="Max" className="w-1/2 bg-[#f0f5ff] border-none rounded-xl py-3 px-4" />
              </div>
            </div>
            <div className="space-y-4">
              <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
                <HiOutlineCurrencyDollar className="text-[#7c3aed]"/> Tarif & Devise
              </label>
              <div className="flex gap-2">
                <input name="tarif" type="number" value={rate.tarif} onChange={handleChange} className="w-2/3 bg-[#f0f5ff] border-none rounded-xl py-3 px-4 font-black text-[#7c3aed] text-lg" />
                <input name="devise" value={rate.devise} onChange={handleChange} className="w-1/3 bg-[#f0f5ff] border-none rounded-xl py-3 px-4 text-center font-bold text-gray-400 uppercase" />
              </div>
            </div>
          </div>

          {/* 4. DÉLAI ESTIMÉ */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <HiOutlineClock className="text-[#7c3aed]"/> Délai de livraison estimé
            </label>
            <input name="delai_Estime" placeholder="Ex: 48h ouvrables" value={rate.delai_Estime} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" />
          </div>

          {/* BOUTON DE VALIDATION */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold py-5 rounded-2xl shadow-lg shadow-purple-500/20 transition-all transform active:scale-[0.98] text-lg"
          >
            {loading ? "Mise à jour en cours..." : "Sauvegarder les modifications"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateRate;