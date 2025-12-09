import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const EditCategory = () => {
  const { id } = useParams(); // récupère l'id depuis l'URL
  const navigate = useNavigate();
  const [category, setCategory] = useState({ nom_categorie: "" });
  const [loading, setLoading] = useState(true);

  // Charger la catégorie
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
        console.error("Erreur chargement catégorie :", error);
        alert("Impossible de charger la catégorie");
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [id]);

  // Gérer les changements
  const handleChange = (e) => {
    setCategory({ ...category, [e.target.name]: e.target.value });
  };

  // Sauvegarder la modification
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
      console.error("Erreur mise à jour :", error);
      alert("Échec de la mise à jour");
    }
  };

  if (loading) return <p className="text-center mt-5">Chargement...</p>;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Modifier Catégorie</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-gray-700 font-medium">Nom de la catégorie</label>
          <input
            type="text"
            name="nom_categorie"
            value={category.nom_categorie}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            required
          />
        </div>

        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/categories")}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Annuler
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Sauvegarder
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCategory;
