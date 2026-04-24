import React, { useState, useEffect } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineShoppingBag, HiOutlinePhoto } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [selectedSeller, setSelectedSeller] = useState("");

  const [formData, setFormData] = useState({ nom_produit: "", category: "", price: "", image: null, description: "", poids: "" });

  useEffect(() => {
    const fetchData = async () => {
      const [catRes, sellRes] = await Promise.all([
        axios.get("http://localhost:3000/api/products/categories"),
        axios.get("http://localhost:3000/api/users", { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      ]);
      setCategories(catRes.data.categories || []);
      setSellers(sellRes.data.Users.filter(u => u.role === "seller"));
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSeller) return alert("Veuillez choisir un vendeur");
    setLoading(true);
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    data.append("seller_id", selectedSeller);

    try {
      await axios.post("http://localhost:3000/api/products/add", data);
      navigate("/admin-dashboard/product");
    } catch (err) { alert("Erreur lors de l'ajout"); } 
    finally { setLoading(false); }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#7c3aed] font-bold mb-8 transition-colors">
        <HiOutlineArrowLeft size={20} /> Retour au catalogue
      </button>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 bg-purple-50 text-[#7c3aed] rounded-2xl flex items-center justify-center mb-4">
              <HiOutlineShoppingBag size={32} />
            </div>
            <h2 className="text-3xl font-extrabold text-[#1e293b]">Nouveau Produit</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Nom du Produit</label>
                <input name="nom_produit" onChange={(e) => setFormData({...formData, nom_produit: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" placeholder="Ex: iPhone 15 Pro" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Catégorie</label>
                <select name="category" onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required>
                  <option value="">Choisir...</option>
                  {categories.map(c => <option key={c.id} value={c.nom_categorie}>{c.nom_categorie}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Prix (FCFA)</label>
                <input name="price" type="number" onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" placeholder="0" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Poids (g)</label>
                <input name="poids" type="number" onChange={(e) => setFormData({...formData, poids: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" placeholder="Facultatif" />
              </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Vendeur Propriétaire</label>
                <select value={selectedSeller} onChange={(e) => setSelectedSeller(e.target.value)} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" required>
                    <option value="">-- Sélectionner le marchand --</option>
                    {sellers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                </select>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
                <textarea name="description" rows="3" onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20" placeholder="Détails du produit..."></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2"><HiOutlinePhoto /> Image du produit</label>
              <input name="image" type="file" onChange={(e) => setFormData({...formData, image: e.target.files[0]})} className="w-full bg-[#f8fafc] border-2 border-dashed border-gray-200 rounded-2xl py-4 px-6 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-purple-50 file:text-[#7c3aed] file:font-bold file:border-0" />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-[0.98]">
              {loading ? "Création..." : "Enregistrer le produit"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;