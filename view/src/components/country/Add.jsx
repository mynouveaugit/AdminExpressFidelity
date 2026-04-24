import React, { useState } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineGlobeAlt } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

const AddCountry = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState({ name: "", code: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:3000/api/users/createcountry", country);
      if (res.data.success) { navigate("/admin-dashboard/country"); }
    } catch (err) {
      // Restauration de ta gestion d'erreur originale
      alert(err.response?.data?.error || "Erreur serveur");
    } finally { setLoading(false); }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white">
      <button
        onClick={() => navigate("/admin-dashboard/country")}
        className="flex items-center gap-2 text-white/70 hover:text-[#FFB930] font-bold mb-8 transition-colors"
      >
        <HiOutlineArrowLeft size={20} /> Retour à la liste
      </button>

      <div className="max-w-xl mx-auto">
        <div className="bg-white/5 rounded-[2.5rem] shadow-sm border border-white/10 p-10">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 bg-[#C54897]/20 text-[#C54897] rounded-2xl flex items-center justify-center mb-4">
              <HiOutlineGlobeAlt size={32} />
            </div>
            <h2 className="text-3xl font-extrabold text-[#FFB930]">Ajouter un Pays</h2>
            <p className="text-white/40 mt-2 font-medium">Enregistrez une nouvelle destination de livraison</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-white/70 mb-2 ml-1">Nom du Pays</label>
              <input
                name="name"
                className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none transition-all placeholder-white/20 text-white"
                placeholder="Ex: Mali, Côte d'Ivoire..."
                onChange={(e) => setCountry({...country, name: e.target.value})}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-white/70 mb-2 ml-1">Code ISO (2-3 lettres)</label>
              <input
                name="code"
                className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none transition-all placeholder-white/20 text-white"
                placeholder="Ex: ML, CI, FRA..."
                onChange={(e) => setCountry({...country, code: e.target.value})}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#7CB888] hover:bg-[#689c73] text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-[0.98] mt-4"
            >
              {loading ? "Enregistrement..." : "Confirmer l'ajout"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCountry;