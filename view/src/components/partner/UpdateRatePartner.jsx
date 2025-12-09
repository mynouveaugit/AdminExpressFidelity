import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const UpdateRate = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // id du tarif
  const [loading, setLoading] = useState(false);
  const [rate, setRate] = useState(null);

  // 🔹 Charger les infos du tarif existant
  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/partners/rates/${id}`);
        setRate({
          zone_depart: res.data.zone_depart || "",
          zone_arrive: res.data.zone_arrivee || "",
          country_depart: res.data.country_depart || "",
          city_depart: res.data.city_depart || "",
          country_arrive: res.data.country_arrive || "",
          city_arrive: res.data.city_arrive || "",
          minPoids: res.data.min_poids || "",
          maxPoids: res.data.max_poids || "",
          minVolume: res.data.min_volume || "",
          maxVolume: res.data.max_volume || "",
          min_valeur: res.data.min_valeur || "",
          max_valeur: res.data.max_valeur || "",
          tarif: res.data.tarif || "",
          delai_Estime: res.data.delai_estime || "",
          devise: res.data.devise || "XAF",
          partner_id: res.data.partner_id || "",
        });
      } catch (err) {
        console.error("Erreur chargement tarif :", err);
        alert("Erreur de chargement du tarif.");
      }
    };
    fetchRate();
  }, [id]);

  const handleChange = (e) => {
    setRate({ ...rate, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`http://localhost:3000/api/partners/rates/${id}`, rate);
      alert("✅ Tarif mis à jour avec succès !");
      navigate(-1);
    } catch (err) {
      console.error("Erreur update tarif :", err);
      alert(err.response?.data?.message || "Erreur lors de la mise à jour.");
    } finally {
      setLoading(false);
    }
  };

  if (!rate) return <p>Chargement du tarif...</p>;

  return (
    <div className="bg-sky-100 w-full min-h-screen pt-2 pb-20 p-6 rounded-md font-outfit">
      <button
        onClick={() => navigate(-1)}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" /> Retour
      </button>

      <form
        className="max-w-lg shadow-2xl mx-auto bg-white p-8 rounded-xl font-outfit"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Modifier un tarif</h2>

        {/* Zones */}
        <div className="grid grid-cols-2 gap-3">
          <input
            name="zone_depart"
            placeholder="Zone de départ"
            value={rate.zone_depart}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="zone_arrive"
            placeholder="Zone d’arrivée"
            value={rate.zone_arrive}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        {/* Pays */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="country_depart"
            placeholder="Pays départ"
            value={rate.country_depart}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="country_arrive"
            placeholder="Pays arrivée"
            value={rate.country_arrive}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        {/* Villes */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="city_depart"
            placeholder="Ville départ"
            value={rate.city_depart}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="city_arrive"
            placeholder="Ville arrivée"
            value={rate.city_arrive}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        {/* Poids / Volume */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="minPoids"
            placeholder="Poids min (kg)"
            value={rate.minPoids}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="maxPoids"
            placeholder="Poids max (kg)"
            value={rate.maxPoids}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="minVolume"
            placeholder="Volume min (m³)"
            value={rate.minVolume}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="maxVolume"
            placeholder="Volume max (m³)"
            value={rate.maxVolume}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        {/* Valeur min/max */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="min_valeur"
            type="number"
            placeholder="Valeur min"
            value={rate.min_valeur}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="max_valeur"
            type="number"
            placeholder="Valeur max"
            value={rate.max_valeur}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        {/* Tarif / Devise */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="tarif"
            type="number"
            placeholder="Tarif"
            value={rate.tarif}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="devise"
            placeholder="Devise"
            value={rate.devise}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
        </div>

        {/* Délai estimé */}
        <input
          name="delai_Estime"
          placeholder="Délai estimé (ex: 2 jours)"
          value={rate.delai_Estime}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mt-3"
        />

        <button
          type="submit"
          className="w-full mt-6 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Mise à jour..." : "Mettre à jour"}
        </button>
      </form>
    </div>
  );
};

export default UpdateRate;
