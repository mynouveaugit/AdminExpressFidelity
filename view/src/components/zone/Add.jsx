import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const AddZone = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]); // ✅ Liste des pays
  const [zone, setZone] = useState({ country: "", city: "" });

  // 🔄 Charger les pays au montage
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        console.log("Pays récupérés :", res.data);
        setCountries(res.data.countries || []);
      } catch (err) {
        console.error("Erreur récupération pays :", err);
        alert("Impossible de charger la liste des pays");
      }
    };
    fetchCountries();
  }, []);

  const handleChange = (e) => {
    setZone({ ...zone, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!zone.country || !zone.city) {
      return alert("Veuillez sélectionner un pays et entrer une ville");
    }

    setLoading(true);
    try {
      await axios.post("http://localhost:3000/api/zones", zone);
      alert("✅ Zone ajoutée avec succès");
      navigate(-1);
    } catch (err) {
      console.error("Erreur ajout zone :", err);
      alert(err.response?.data?.message || "Erreur lors de l'ajout");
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
        <FaArrowLeft size={20} className="mr-2" /> Retour
      </button>

      <form
        className="max-w-lg shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Ajouter une Zone</h2>

        {/* ✅ Sélection pays */}
        <label className="block mb-1 text-sm font-medium">Pays</label>
        <select
          name="country"
          value={zone.country}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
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
          placeholder="Nom de la ville"
          value={zone.city}
          onChange={handleChange}
          className="p-2 border rounded-md w-full"
          required
        />

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Ajouter Zone"}
        </button>
      </form>
    </div>
  );
};

export default AddZone;
