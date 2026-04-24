import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlinePhoto } from "react-icons/hi2";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [formData, setFormData] = useState({ nom_produit: "", category: "", price: "", description: "", poids: "", seller_id: "", image: null });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, sellRes, catRes] = await Promise.all([
          axios.get(`http://localhost:3000/api/products/${id}`),
          axios.get("http://localhost:3000/api/users/"),
          axios.get("http://localhost:3000/api/products/categories")
        ]);

        const p = prodRes.data.product[0];
        setFormData({ ...p, seller_id: p.seller_id, image: null });
        setCategories(catRes.data.categories || []);
        setSellers(sellRes.data.Users.filter(u => u.role === "seller"));
      } catch (err) { console.error(err); } 
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.keys(formData).forEach(key => { if (formData[key]) fd.append(key, formData[key]); });

    try {
      await axios.put(`http://localhost:3000/api/products/${id}`, fd);
      navigate("/admin-dashboard/product");
    } catch (err) { alert("Erreur serveur"); }
  };

  if (loading) return <div className="p-20 text-center text-[#7c3aed] font-bold">Initialisation...</div>;

  return (
    <div className="bg-[#f8fafc] min-h-screen p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#7c3aed] font-bold mb-8 transition-colors">
        <HiOutlineArrowLeft size={20} /> Annuler
      </button>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-purple-50 text-[#7c3aed] rounded-2xl flex items-center justify-center mb-4">
              <HiOutlinePencilSquare size={32} />
            </div>
            <h2 className="text-3xl font-extrabold text-[#1e293b]">Modifier le Produit</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input value={formData.nom_produit} onChange={(e) => setFormData({...formData, nom_produit: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" placeholder="Nom" />
                <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20">
                    {categories.map(c => <option key={c.id} value={c.nom_categorie}>{c.nom_categorie}</option>)}
                </select>
            </div>
            {/* Reste du formulaire identique au AddProduct */}
            <button type="submit" className="w-full bg-[#7c3aed] text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-500/20 transition-all">
                Mettre à jour l'article
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;