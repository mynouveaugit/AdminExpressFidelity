import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const EditCountry = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [country, setCountry] = useState({ name: "", code: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountry = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/users/country/${id}`);
        if (res.data.success) {
          setCountry(res.data.country);
        }
      } catch (err) {
        console.error("Erreur chargement pays :", err);
        alert("Impossible de charger le pays");
      } finally {
        setLoading(false);
      }
    };
    fetchCountry();
  }, [id]);

  const handleChange = (e) => {
    setCountry({ ...country, [e.target.name]: e.target.value });
  };
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    await axios.put(`http://localhost:3000/api/users/country/${id}`, country);
    alert("Pays mis à jour !");
    navigate("/admin-dashboard/country");
  } catch (err) {
    console.error("Erreur mise à jour :", err);

    if (err.response) {
      // Réponse serveur avec message précis
      alert(`Erreur : ${err.response.data.error}`);
    } else if (err.request) {
      // Pas de réponse du serveur (problème réseau)
      alert("Impossible de contacter le serveur. Vérifiez votre connexion internet.");
    } else {
      // Erreur inconnue
      alert("Une erreur inattendue est survenue.");
    }
  }
};


  if (loading) return <p className="text-center">Chargement...</p>;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Modifier Pays</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="name"
          value={country.name}
          onChange={handleChange}
          placeholder="Nom du pays"
          className="w-full border p-2 rounded"
        />
        <input
          name="code"
          value={country.code}
          onChange={handleChange}
          placeholder="Code du pays"
          className="w-full border p-2 rounded"
        />
        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/country")}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-red-500 text-white rounded"
          >
            Sauvegarder
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCountry;
