import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const EditVehicule = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [vehicule, setVehicule] = useState({
    NomVehicule: "",
    min_capacity: "",
    capacity: "",
    min_volume: "",
    max_volume: "",
    description: "",
  });

  // Récupérer les données existantes
  useEffect(() => {
    const fetchVehicule = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/partners/vehicules/${id}`);
        if (res.data.success && res.data.vehicule) {
          setVehicule(res.data.vehicule);
        }
      } catch (err) {
        console.error("Erreur chargement type véhicule :", err);
        alert("Impossible de charger le type véhicule");
      }
    };
    fetchVehicule();
  }, [id]);

  const handleChange = (e) => {
    setVehicule({ ...vehicule, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicule.NomVehicule || !vehicule.capacity || !vehicule.max_volume) {
      return alert("Veuillez remplir nom, capacité et volume !");
    }

    setLoading(true);
    try {
      const res = await axios.put(
        `http://localhost:3000/api/partners/vehicules/${id}`,
        vehicule
      );
      if (res.data.success) {
        alert("✅ Type véhicule mis à jour !");
        navigate("/admin-dashboard/vehicule");
      } else {
        alert(res.data.message || "Erreur lors de la mise à jour");
      }
    } catch (err) {
      console.error("Erreur :", err);
      alert(err.response?.data?.message || "Erreur serveur");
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
        <h2 className="text-2xl font-bold mb-6">Modifier un Type Véhicule</h2>

        <p className="font-medium mb-1">Nom du véhicule</p>
        <input
          name="NomVehicule"
          placeholder="Nom du véhicule"
          value={vehicule.NomVehicule}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
          required
        />

        <p className="font-medium mb-1">Capacité minimale (kg)</p>
        <input
          name="min_capacity"
          type="number"
          placeholder="Capacité min (kg)"
          value={vehicule.min_capacity}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
        />

        <p className="font-medium mb-1">Capacité maximale (kg)</p>
        <input
          name="capacity"
          type="number"
          placeholder="Capacité max (kg)"
          value={vehicule.capacity}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
        />

        <p className="font-medium mb-1">Volume minimal (m³)</p>
        <input
          name="min_volume"
          type="number"
          step="any"
          placeholder="Volume min (m³)"
          value={vehicule.min_volume}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
        />

        <p className="font-medium mb-1">Volume maximal (m³)</p>
        <input
          name="max_volume"
          type="number"
          step="any"
          placeholder="Volume max (m³)"
          value={vehicule.max_volume}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
        />

        <p className="font-medium mb-1">Description / Cas d’usage</p>
        <textarea
          name="description"
          placeholder="Description"
          value={vehicule.description}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
        />

        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/vehicule")}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold rounded"
          >
            {loading ? "Enregistrement..." : "Sauvegarder"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditVehicule;
