import React, { useState } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineTag, HiOutlineCheckCircle } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

const AddCategory = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [nom_categorie, setNomCategorie] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nom_categorie) return alert("Veuillez entrer un nom de catégorie");

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:3000/api/products/categories", { nom_categorie });
      if (res.data.success) {
        alert("Catégorie ajoutée avec succès ✅");
        navigate("/admin-dashboard/category");
      } else {
        alert(res.data.error || "Erreur lors de l'ajout");
      }
    } catch (err) {
      alert(err.response?.data?.error || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit text-[#FFFFFF]">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF]/70 hover:text-[#FFB930] font-bold mb-8 transition-colors group">
        <HiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Retour
      </button>

      <div className="max-w-xl mx-auto bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-10 shadow-2xl">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-20 h-20 bg-[#C54897]/20 text-[#C54897] rounded-3xl flex items-center justify-center mb-4 border border-[#C54897]/30">
            <HiOutlineTag size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930]">Nouvelle Catégorie</h2>
          <p className="text-[#FFFFFF]/60 mt-2 font-medium">Organisez vos produits par types</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <label className="text-sm font-bold text-[#FFFFFF]/80 ml-1 uppercase tracking-wider">Nom de la catégorie</label>
            <input
              type="text"
              placeholder="Ex: Électronique, Vêtements..."
              value={nom_categorie}
              onChange={(e) => setNomCategorie(e.target.value)}
              className="w-full bg-white/10 border border-white/5 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none font-bold text-[#FFFFFF] placeholder:text-white/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7CB888] hover:bg-[#689c73] text-white font-bold py-5 rounded-2xl shadow-lg transition-all active:scale-[0.98] text-lg flex items-center justify-center gap-3"
          >
            {loading ? "Enregistrement..." : <><HiOutlineCheckCircle size={26}/> Créer la Catégorie</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddCategory;