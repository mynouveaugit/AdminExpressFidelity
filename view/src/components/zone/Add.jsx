import React, { useEffect, useState } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineMapPin, HiOutlineGlobeEuropeAfrica, HiOutlineCheckCircle } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

const AddZone = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);
  const [zone, setZone] = useState({ country: "", city: "" });

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        setCountries(res.data.countries || []);
      } catch (err) {
        alert("Impossible de charger la liste des pays");
      }
    };
    fetchCountries();
  }, []);

  const handleChange = (e) => {
    setZone({ ...zone, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Restauration de ta validation de champs
    if (!zone.country || !zone.city) {
      return alert("Veuillez sélectionner un pays et entrer une ville");
    }

    setLoading(true);
    try {
      await axios.post("http://localhost:3000/api/zones", zone);
      alert("✅ Zone ajoutée avec succès"); // Ton message original
      navigate(-1);
    } catch (err) {
      // Restauration du message dynamique de ton backend
      alert(err.response?.data?.message || "Erreur lors de l'ajout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/70 hover:text-[#FFB930] font-bold mb-8 transition-colors">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-xl mx-auto bg-white/5 rounded-[2.5rem] border border-white/10 p-10">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-[#C54897]/20 text-[#C54897] rounded-2xl flex items-center justify-center mb-4">
            <HiOutlineMapPin size={32} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930]">Ajouter une Zone</h2>
          <p className="text-white/40 mt-2 font-medium">Étendez votre réseau logistique</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-white/70 ml-1 flex items-center gap-2">
              <HiOutlineGlobeEuropeAfrica className="text-[#C54897]"/> Pays d'opération
            </label>
            <select
              name="country"
              value={zone.country}
              onChange={handleChange}
              className="w-full bg-white/10 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none font-bold text-white"
              required
            >
              <option value="" className="text-[#24224A]">-- Sélectionner un pays --</option>
              {countries.map((c) => (
                <option key={c.id} value={c.name} className="text-[#24224A]">{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-white/70 ml-1 flex items-center gap-2">
              <HiOutlineMapPin className="text-[#C54897]"/> Ville / Commune
            </label>
            <input
              name="city"
              placeholder="Ex: Bamako, Dakar, Abidjan..."
              value={zone.city}
              onChange={handleChange}
              className="w-full bg-white/10 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none placeholder-white/20 font-medium text-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7CB888] hover:bg-[#689c73] text-white font-bold py-5 rounded-2xl shadow-lg transition-all active:scale-[0.98] text-lg flex items-center justify-center gap-2"
          >
            {loading ? "Enregistrement..." : <><HiOutlineCheckCircle size={24}/> Créer la Zone</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddZone;