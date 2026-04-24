import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineTag, HiOutlineCheckCircle } from "react-icons/hi2";

const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState({ nom_categorie: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/products/categories/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (response.data.success) {
          setCategory({ nom_categorie: response.data.category.nom_categorie });
        }
      } catch (error) {
        alert("Impossible de charger la catégorie");
      } finally {
        setLoading(false);
      }
    };
    fetchCategory();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:3000/api/products/categories/${id}`,
        { nom_categorie: category.nom_categorie },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      alert("Catégorie mise à jour avec succès !");
      navigate("/admin-dashboard/category");
    } catch (error) {
      alert("Échec de la mise à jour");
    }
  };

  if (loading) return (
    <div className="bg-[#24224A] min-h-screen flex items-center justify-center">
      <div className="text-2xl animate-pulse text-[#FFB930] font-black font-outfit">CHARGEMENT...</div>
    </div>
  );

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit text-[#FFFFFF]">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF]/70 hover:text-[#FFB930] font-bold mb-8 transition-colors group">
        <HiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Retour
      </button>

      <div className="max-w-xl mx-auto bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-10 shadow-2xl">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-20 h-20 bg-[#FFB930]/20 text-[#FFB930] rounded-3xl flex items-center justify-center mb-4 border border-[#FFB930]/30">
            <HiOutlinePencilSquare size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930]">Modifier la Catégorie</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <label className="text-sm font-bold text-[#FFFFFF]/80 ml-1 flex items-center gap-2 uppercase tracking-wider">
              <HiOutlineTag className="text-[#C54897]"/> Nom de la catégorie
            </label>
            <input
              type="text"
              name="nom_categorie"
              value={category.nom_categorie}
              onChange={(e) => setCategory({ nom_categorie: e.target.value })}
              className="w-full bg-white/10 border border-white/5 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 outline-none font-bold text-[#FFFFFF]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate("/admin-dashboard/category")}
              className="w-full bg-white/5 text-[#FFFFFF]/60 font-bold py-4 rounded-2xl hover:bg-white/10 transition-all border border-white/5"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="w-full bg-[#7CB888] text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-[#689c73] transition-all flex items-center justify-center gap-2"
            >
              <HiOutlineCheckCircle size={22}/> Sauvegarder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCategory;