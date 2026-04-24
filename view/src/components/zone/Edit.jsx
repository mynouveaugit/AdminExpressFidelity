import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineGlobeEuropeAfrica, HiOutlineMapPin } from "react-icons/hi2";

const EditZone = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [zone, setZone] = useState({ country: "", city: "" });
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchZone = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/zones/${id}`);
        setZone(res.data);
      } catch (err) {
        console.error("Erreur chargement zone :", err);
        alert("Impossible de charger la zone");
      }
    };

    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        setCountries(res.data.countries || []);
      } catch (err) {
        console.error("Erreur récupération pays :", err);
      }
    };

    Promise.all([fetchZone(), fetchCountries()]).finally(() =>
      setLoading(false)
    );
  }, [id]);

  const handleChange = (e) => {
    setZone({ ...zone, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:3000/api/zones/${id}`, zone);
      alert("✅ Zone mise à jour !");
      navigate(-1);
    } catch (err) {
      // Restauration de ton erreur dynamique originale
      alert(err.response?.data?.message || "Erreur lors de la mise à jour");
    }
  };

  if (loading) return <div className="p-20 text-center animate-pulse text-[#FFB930] font-black font-outfit bg-[#24224A] min-h-screen">CHARGEMENT...</div>;

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/70 hover:text-[#FFB930] font-bold mb-8 transition-colors">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-xl mx-auto bg-white/5 rounded-[2.5rem] border border-white/10 p-10">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-[#C54897]/20 text-[#C54897] rounded-2xl flex items-center justify-center mb-4">
            <HiOutlinePencilSquare size={32} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930]">Modifier la Zone</h2>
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
              value={zone.city}
              onChange={handleChange}
              placeholder="Nom de la ville"
              className="w-full bg-white/10 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none font-medium text-white placeholder-white/20"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-full bg-white/5 text-white/50 font-bold py-4 rounded-2xl hover:bg-white/10 transition-all border border-white/5"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="w-full bg-[#7CB888] text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-[#689c73] transition-all"
            >
              Sauvegarder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditZone;