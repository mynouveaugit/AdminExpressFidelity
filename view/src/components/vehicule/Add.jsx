import React, { useState } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const AddVehicule = () => {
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
      const res = await axios.post("http://localhost:3000/api/partners/vehicules", vehicule);
      if (res.data.success) {
        alert("✅ Type véhicule ajouté !");
        navigate("/admin-dashboard/vehicule");
      } else {
        alert(res.data.message || "Erreur lors de l'ajout");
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
        <h2 className="text-2xl font-bold mb-6">Ajouter un Type Véhicule</h2>

        <input
          name="NomVehicule"
          placeholder="Nom du véhicule"
          value={vehicule.NomVehicule}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
          required
        />
        <input
  name="min_capacity"
  type="number"
  placeholder="Capacité min (kg)"
  value={vehicule.min_capacity}
  onChange={handleChange}
  className="p-2 border rounded-md w-full mb-3"
/>

<input
  name="capacity"
  type="number"
  placeholder="Capacité max (kg)"
  value={vehicule.capacity}
  onChange={handleChange}
  className="p-2 border rounded-md w-full mb-3"
/>

<input
  name="min_volume"
  type="number"
  placeholder="Volume min (m³)"
  step="any"
  value={vehicule.min_volume}
  onChange={handleChange}
  className="p-2 border rounded-md w-full mb-3"
/>

<input
  name="max_volume"
  type="number"
  placeholder="Volume max (m³)"
  step="any"
  value={vehicule.max_volume}
  onChange={handleChange}
  className="p-2 border rounded-md w-full mb-3"
/>



        <textarea
          name="description"
          placeholder="Description"
          value={vehicule.description}
          onChange={handleChange}
          className="p-2 border rounded-md w-full mb-3"
        />

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Ajouter Type Véhicule"}
        </button>
      </form>
    </div>
  );
};

export default AddVehicule;
