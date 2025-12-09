import React, { useState } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const AddCategory = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [nom_categorie, setNomCategorie] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nom_categorie) {
      return alert("Veuillez entrer un nom de catégorie");
    }

    setLoading(true);

    try {
      const res = await axios.post("http://localhost:3000/api/products/categories", {
        nom_categorie
      });

      if (res.data.success) {
        alert("Catégorie ajoutée avec succès ✅");
        navigate("/admin-dashboard/category"); // 🔄 redirection vers la liste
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
        className="max-w-lg shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Ajouter une Catégorie</h2>

        <input
          name="nom_categorie"
          placeholder="Nom de la catégorie"
          value={nom_categorie}
          onChange={(e) => setNomCategorie(e.target.value)}
          className="p-2 border rounded-md w-full"
          required
        />

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Ajouter Catégorie"}
        </button>
      </form>
    </div>
  );
};

export default AddCategory;
