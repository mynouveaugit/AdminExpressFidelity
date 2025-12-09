import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const LinkZoneToPartner = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ✅ Récupère l'id_partner depuis l'URL
  const [loading, setLoading] = useState(false);
  const [zones, setZones] = useState([]); // Liste des zones
  const [selectedZone, setSelectedZone] = useState("");

  // 🔄 Charger toutes les zones au montage
  useEffect(() => {
    const fetchZones = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/zones");
        console.log("Zones récupérées :", res.data);
        setZones(res.data || []);
      } catch (err) {
        console.error("Erreur récupération zones :", err);
        alert("Impossible de charger les zones");
      }
    };
    fetchZones();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedZone) {
      return alert("⚠️ Veuillez sélectionner une zone");
    }

    setLoading(true);
    try {
      await axios.post(`http://localhost:3000/api/partners/${id}/zones`, {
        zone_id: selectedZone,
      });
      alert("✅ Zone liée au partenaire avec succès");
      navigate(-1); // retour à la page précédente
    } catch (err) {
      console.error("Erreur liaison zone :", err);
      alert(err.response?.data?.message || "Erreur lors de la liaison");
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
        <h2 className="text-2xl font-bold mb-6">Associer une Zone au Partenaire</h2>

        {/* ✅ Sélection d’une zone */}
        <label className="block mb-1 text-sm font-medium">Zone</label>
        <select
          value={selectedZone}
          onChange={(e) => setSelectedZone(e.target.value)}
          className="p-2 border rounded-md w-full mb-3"
          required
        >
          <option value="">-- Sélectionner une zone --</option>
          {zones.map((z) => (
            <option key={z.id_zone} value={z.id_zone}>
              {z.city} - {z.country}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Associer Zone"}
        </button>
      </form>
    </div>
  );
};

export default LinkZoneToPartner;
