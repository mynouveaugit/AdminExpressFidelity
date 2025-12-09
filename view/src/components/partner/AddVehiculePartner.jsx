import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const AddVehiculePartner = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // id du partenaire
  const [loading, setLoading] = useState(false);

  const [partner, setPartner] = useState(null);
  const [vehicules, setVehicules] = useState([]);
  const [selectedVehicules, setSelectedVehicules] = useState([]);
  const [isUpdate, setIsUpdate] = useState(false);

  // 🔹 Charger les infos du partenaire
  useEffect(() => {
    const fetchPartner = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/partners/${id}`);
        setPartner(res.data);

        // Si le partenaire a déjà des véhicules, on coche ces véhicules et active l'update
        if (res.data.vehicules && res.data.vehicules.length > 0) {
          const currentIds = res.data.vehicules.map(v => v.IdVehicule);
          setSelectedVehicules(currentIds);
          setIsUpdate(true);
        }
      } catch (err) {
        console.error("Erreur fetch partner:", err);
      }
    };
    fetchPartner();
  }, [id]);

  // 🔹 Charger les véhicules
  useEffect(() => {
    const fetchVehicules = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/partners/vehicules");
        setVehicules(response.data.vehicules);
      } catch (err) {
        console.error("Erreur fetch vehicules:", err);
      }
    };
    fetchVehicules();
  }, []);

  // 🔹 Gestion de sélection
  const toggleVehicule = (vehiculeId) => {
    setSelectedVehicules((prev) =>
      prev.includes(vehiculeId)
        ? prev.filter((id) => id !== vehiculeId)
        : [...prev, vehiculeId]
    );
  };

  // 🔹 Soumettre la relation
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedVehicules.length === 0) {
      return alert("⚠️ Veuillez sélectionner au moins un véhicule");
    }

    setLoading(true);
    try {
      if (isUpdate) {
        // Update véhicules existants
        await axios.put(
          `http://localhost:3000/api/partners/${id}/vehicules`,
          { vehiculeIds: selectedVehicules },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        alert("✅ Véhicules mis à jour avec succès");
      } else {
        // Ajouter véhicules (logique add)
        await axios.post(
          `http://localhost:3000/api/partners/${id}/vehicules`,
          { vehiculeIds: selectedVehicules },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        alert("✅ Véhicules ajoutés avec succès");
      }

      navigate("/admin-dashboard/partner");
    } catch (err) {
      console.error("Erreur association véhicules:", err);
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
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      <form
        className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">
          {isUpdate ? "Mettre à jour les véhicules du partenaire" : "Associer des véhicules au partenaire"}
        </h2>

        {/* Infos Partenaire */}
        {partner ? (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-semibold text-lg mb-2">Infos du Partenaire</h3>
            <p><span className="font-semibold">Nom :</span> {partner.nom_partner}</p>
            <p><span className="font-semibold">Type :</span> {partner.type_partner}</p>
            {partner.vehicules && partner.vehicules.length > 0 && (
              <p><span className="font-semibold">Véhicules actuels :</span> {partner.vehicules.map(v => v.NomVehicule).join(", ")}</p>
            )}
          </div>
        ) : (
          <p className="text-gray-500 mb-6">Chargement des infos du partenaire...</p>
        )}

        {/* Liste véhicules */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold text-lg mb-3">Sélectionner les véhicules</h3>
          {vehicules.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {vehicules.map((vehicule) => (
                <label
                  key={vehicule.IdVehicule}
                  className="flex items-center p-2 border rounded-md cursor-pointer hover:bg-gray-100"
                >
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={selectedVehicules.includes(vehicule.IdVehicule)}
                    onChange={() => toggleVehicule(vehicule.IdVehicule)}
                  />
                  {vehicule.NomVehicule} — Capacité: {vehicule.capacity}
                </label>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Aucun véhicule disponible.</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Association en cours..." : isUpdate ? "Mettre à jour" : "Associer"}
        </button>
      </form>
    </div>
  );
};

export default AddVehiculePartner;
