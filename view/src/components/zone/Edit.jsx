import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const EditZone = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [zone, setZone] = useState({ country: "", city: "" });
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchZone = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/zones/${id}`);
        setZone(res.data);
      } catch (err) {
        console.error("Erreur chargement zone :", err);
        alert("Impossible de charger la zone");
      }
    };

    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        setCountries(res.data.countries || []);
      } catch (err) {
        console.error("Erreur récupération pays :", err);
        alert("Impossible de charger les pays");
      }
    };

    Promise.all([fetchZone(), fetchCountries()]).finally(() =>
      setLoading(false)
    );
  }, [id]);

  const handleChange = (e) => {
    setZone({ ...zone, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:3000/api/zones/${id}`, zone);
      alert("✅ Zone mise à jour !");
      navigate(-1);
    } catch (err) {
      console.error("Erreur mise à jour :", err);
      alert(err.response?.data?.message || "Erreur lors de la mise à jour");
    }
  };

  if (loading) return <p className="text-center">Chargement...</p>;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Modifier Zone</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ✅ Sélection pays */}
        <label className="block mb-1 text-sm font-medium">Pays</label>
        <select
          name="country"
          value={zone.country}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">-- Sélectionner un pays --</option>
          {countries.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <label className="block mb-1 text-sm font-medium">Ville</label>
        <input
          name="city"
          value={zone.city}
          onChange={handleChange}
          placeholder="Nom de la ville"
          className="w-full border p-2 rounded"
          required
        />

        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/zones")}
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

export default EditZone;
