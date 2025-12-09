import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const AddRate = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [vehicules, setVehicules] = useState([]);
  const [selectedVehicule, setSelectedVehicule] = useState(null);

  const [rate, setRate] = useState({
    zone_depart: "",
    zone_arrive: "",
    country_depart: "",
    city_depart: "",
    country_arrive: "",
    city_arrive: "",
    minPoids: "",
    maxPoids: "",
    minVolume: "",
    maxVolume: "",
    min_valeur: "",
    max_valeur: "",
    tarif: "",
    delai_Estime: "",
    devise: "XAF",
  });

  useEffect(() => {
    const fetchVehicules = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/partners/vehicules");
        setVehicules(res.data.vehicules || []);
      } catch (err) {
        console.error("Erreur chargement véhicules :", err);
      }
    };
    fetchVehicules();
  }, []);

  const handleVehiculeSelect = (e) => {
    const vehiculeId = e.target.value;
    const v = vehicules.find((v) => v.IdVehicule === vehiculeId);
    setSelectedVehicule(v);
    if (v) {
      setRate({
        ...rate,
        minPoids: v.min_capacity,
        maxPoids: v.capacity,
        minVolume: v.min_volume,
        maxVolume: v.max_volume,
      });
    }
  };

  const handleChange = (e) => {
    setRate({ ...rate, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const partnerId = id;
    setLoading(true);
    try {
      const res = await axios.post(`http://localhost:3000/api/partners/${partnerId}/rates`, {
        ...rate,
        partner_id: partnerId,
      });

      if (res.status === 201) {
        alert("✅ Tarif ajouté avec succès !");
        navigate(`/admin-dashboard/partner`);
      } else {
        alert(res.data.message || "Erreur lors de l’ajout");
      }
    } catch (err) {
      console.error("Erreur ajout tarif :", err);
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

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
        <h2 className="text-2xl font-bold mb-6">Ajouter un tarif</h2>

        {/* Sélecteur de véhicule */}
        <div className="mb-4">
          <label className="font-semibold">Véhicule</label>
          <select
            className="p-2 border rounded-md w-full mt-1"
            onChange={handleVehiculeSelect}
            required
          >
            <option value="">-- Sélectionnez un véhicule --</option>
            {vehicules.map((v) => (
              <option key={v.IdVehicule} value={v.IdVehicule}>
                {v.NomVehicule} ({v.min_capacity}-{v.capacity} kg)
              </option>
            ))}
          </select>
        </div>

        {/* Zones */}
        <div className="grid grid-cols-2 gap-3">
          <input
            name="zone_depart"
            placeholder="Zone de départ"
            value={rate.zone_depart}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
            required
          />
          <input
            name="zone_arrive"
            placeholder="Zone d’arrivée"
            value={rate.zone_arrive}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
            required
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

        {/* Poids & Volume */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="minPoids"
            placeholder="Poids min (kg)"
            value={rate.minPoids}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
            required
          />
          <input
            name="maxPoids"
            placeholder="Poids max (kg)"
            value={rate.maxPoids}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="minVolume"
            placeholder="Volume min (m³)"
            value={rate.minVolume}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
            required
          />
          <input
            name="maxVolume"
            placeholder="Volume max (m³)"
            value={rate.maxVolume}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
            required
          />
        </div>

        {/* 💰 Valeur minimale / maximale (facultatif) */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <input
            name="min_valeur"
            type="number"
            step="0.01"
            placeholder="Valeur minimale (facultatif)"
            value={rate.min_valeur}
            onChange={handleChange}
            className="p-2 border rounded-md w-full"
          />
          <input
            name="max_valeur"
            type="number"
            step="0.01"
            placeholder="Valeur maximale (facultatif)"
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
          {loading ? "Enregistrement..." : "Ajouter Tarif"}
        </button>
      </form>
    </div>
  );
};

export default AddRate;
