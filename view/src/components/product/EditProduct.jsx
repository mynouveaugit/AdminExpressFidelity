// src/components/product/EditProduct.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [formData, setFormData] = useState({
    nom_produit: "",
    category: "",
    price: "",
    description: "",
    poids: "",
    seller_id: "",
    image: null, // pour nouvelle image
  });
  const [loading, setLoading] = useState(true);

  // Charger produit et vendeurs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, sellerRes] = await Promise.all([
          axios.get(`http://localhost:3000/api/products/${id}`),
          axios.get("http://localhost:3000/api/users/"),
        ]);

        setProduct(prodRes.data.product[0]);
        console.log("Produit chargé:",product);
        setFormData({
          nom_produit: prodRes.data.product[0].nom_produit,
          category: prodRes.data.product[0].category,
          price: prodRes.data.product[0].price,
          description: prodRes.data.product[0].description,
          poids: prodRes.data.product[0].poids || "",
          seller_id: prodRes.data.product[0].seller_id,
          image: null,
        });
       

        if (sellerRes.data.success) {
          const sellerUsers = sellerRes.data.Users.filter((u) => u.role === "seller");
          setSellers(sellerUsers);
        }
      } catch (err) {
        console.error("Erreur chargement :", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Gérer champs texte
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Gérer image
  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, image: e.target.files[0] }));
  };

  // Soumission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append("nom_produit", formData.nom_produit);
    fd.append("category", formData.category);
    fd.append("price", formData.price);
    fd.append("description", formData.description);
    fd.append("poids", formData.poids);
    fd.append("seller_id", formData.seller_id);
    if (formData.image) {
      fd.append("image", formData.image);
    }

    try {
      await axios.put(`http://localhost:3000/api/products/${id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Produit mis à jour !");
    navigate("/admin-dashboard/product");
    } catch (err) {
      console.error("Erreur update produit :", err);
      alert("Échec mise à jour:",err.response?.data?.error || "Erreur serveur");
    }
  };

  if (loading) {
    return <p className="text-center mt-10">Chargement...</p>;
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white p-6 shadow rounded">
      <h2 className="text-2xl font-bold mb-6">Modifier un produit</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="nom_produit"
          value={formData.nom_produit}
          onChange={handleChange}
          placeholder="Nom du produit"
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="text"
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="Catégorie"
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          placeholder="Prix"
          className="w-full border p-2 rounded"
          required
        />

        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Description"
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          name="poids"
          value={formData.poids}
          onChange={handleChange}
          placeholder="Poids"
          className="w-full border p-2 rounded"
        />

        {/* Sélection du vendeur */}
        <select
          name="seller_id"
          value={formData.seller_id}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">-- Choisir un vendeur --</option>
          {sellers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.email})
            </option>
          ))}
        </select>

        {/* Image preview */}
        {product?.image && !formData.image && (
          <img
            src={product.image}
            alt="Produit actuel"
            className="w-32 h-32 object-cover mt-2"
          />
        )}

        <input type="file" name="image" onChange={handleFileChange} />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Mettre à jour
        </button>
      </form>
    </div>
  );
};

export default EditProduct;
