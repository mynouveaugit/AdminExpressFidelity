import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [sellers, setSellers] = useState([]); // ✅ Liste des vendeurs
  const [selectedSeller, setSelectedSeller] = useState(""); // ✅ Vendeur choisi

  const [formData, setFormData] = useState({
    nom_produit: "",
    category: "",
    price: "",
    image: null,
    description: "",
    poids: "",
  });

  // 📌 Charger les catégories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/products/categories");
        setCategories(res.data.categories || []);
      } catch (err) {
        console.error("Erreur récupération catégories :", err);
      }
    };
    fetchCategories();
  }, []);

  // 📌 Charger les vendeurs (role = seller)
  useEffect(() => {
    const fetchSellers = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        if (res.data.success) {
          const sellerUsers = res.data.Users.filter((u) => u.role === "seller");
          setSellers(sellerUsers);
        }
      } catch (err) {
        console.error("Erreur récupération vendeurs :", err);
      }
    };
    fetchSellers();
  }, []);

  // 📌 Gestion inputs
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // 📌 Soumission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSeller) {
      alert("Veuillez sélectionner un vendeur !");
      return;
    }

    setLoading(true);
    const data = new FormData();

    // Ajouter les données produit
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null && formData[key] !== "") {
        data.append(key, formData[key]);
      }
    });

    // ✅ Ajouter le seller choisi
    data.append("seller_id", selectedSeller);

    try {
      const res = await axios.post("http://localhost:3000/api/products/add", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        alert("Produit ajouté avec succès ✅");
        navigate("/admin-dashboard/product");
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
    <div className="bg-sky-100 w-full min-h-screen pt-2 pb-20 p-6 rounded-md font-outfit">
      <button
        onClick={() => window.history.back()}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      <form
        className="max-w-3xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%]"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Ajouter un Nouveau Produit</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            name="nom_produit"
            placeholder="Nom du produit"
            onChange={handleChange}
            className="p-2 border rounded-md"
            required
          />
          <select
            name="category"
            onChange={handleChange}
            className="p-2 border rounded-md"
            required
          >
            <option value="">Sélectionner une catégorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.nom_categorie}>
                {c.nom_categorie}
              </option>
            ))}
          </select>
          <input
            name="price"
            type="number"
            placeholder="Prix (FCFA)"
            onChange={handleChange}
            className="p-2 border rounded-md"
            required
          />
          <input
            name="poids"
            type="number"
            placeholder="Poids (g)"
            onChange={handleChange}
            className="p-2 border rounded-md"
          />
          <input
            name="image"
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="col-span-2"
          />
          <textarea
            name="description"
            placeholder="Description du produit"
            onChange={handleChange}
            className="p-2 border rounded-md col-span-2"
          ></textarea>
        </div>

        {/* ✅ Sélection du vendeur */}
        <div className="mt-4">
          <label className="block mb-2 font-semibold">Sélectionner un vendeur</label>
          <select
            value={selectedSeller}
            onChange={(e) => setSelectedSeller(e.target.value)}
            className="p-2 border rounded-md w-full"
            required
          >
            <option value="">-- Choisir un vendeur --</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name} ({seller.email})
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Ajouter Produit"}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
