import React, { useEffect, useState } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineScale, HiOutlineCube } from "react-icons/hi2";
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

  useEffect(() => {
    const fetchVehicule = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/partners/vehicules/${id}`);
        if (res.data.success && res.data.vehicule) {
          setVehicule(res.data.vehicule);
        }
      } catch (err) {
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
      const res = await axios.put(`http://localhost:3000/api/partners/vehicules/${id}`, vehicule);
      if (res.data.success) {
        alert("✅ Type véhicule mis à jour !");
        navigate("/admin-dashboard/vehicule");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#7CB888] hover:opacity-80 mb-8 transition-all">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-3xl mx-auto bg-white/5 rounded-[2.5rem] border border-white/10 p-10">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-[#7CB888]/10 text-[#7CB888] rounded-2xl flex items-center justify-center mb-4">
            <HiOutlinePencilSquare size={32} />
          </div>
          <h2 className="text-3xl font-black text-white">Modifier le Type Véhicule</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#FFB930] ml-1">Nom du modèle</label>
            <input name="NomVehicule" value={vehicule.NomVehicule} onChange={handleChange} className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none transition-all" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <label className="text-[10px] text-white/50 flex items-center gap-1 ml-1 uppercase"><HiOutlineScale/> Capacité min (kg)</label>
                <input name="min_capacity" type="number" value={vehicule.min_capacity} onChange={handleChange} className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-3 px-4 focus:border-[#7CB888] outline-none" />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] text-white/50 flex items-center gap-1 ml-1 uppercase"><HiOutlineScale/> Capacité max (kg)</label>
                <input name="capacity" type="number" value={vehicule.capacity} onChange={handleChange} className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-3 px-4 focus:border-[#7CB888] outline-none" required />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] text-white/50 flex items-center gap-1 ml-1 uppercase"><HiOutlineCube/> Volume min (m³)</label>
                <input name="min_volume" type="number" step="any" value={vehicule.min_volume} onChange={handleChange} className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-3 px-4 focus:border-[#7CB888] outline-none" />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] text-white/50 flex items-center gap-1 ml-1 uppercase"><HiOutlineCube/> Volume max (m³)</label>
                <input name="max_volume" type="number" step="any" value={vehicule.max_volume} onChange={handleChange} className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-3 px-4 focus:border-[#7CB888] outline-none" required />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#FFB930] ml-1">Description / Cas d’usage</label>
            <textarea name="description" value={vehicule.description} onChange={handleChange} className="w-full bg-[#24224A] border border-white/10 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" rows="3" />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <button type="button" onClick={() => navigate("/admin-dashboard/vehicule")} className="w-full bg-white/5 text-white py-4 rounded-2xl hover:bg-white/10 transition-all">Annuler</button>
            <button type="submit" disabled={loading} className="w-full bg-[#7CB888] text-[#24224A] py-4 rounded-2xl shadow-lg hover:brightness-110 transition-all">
                {loading ? "Sauvegarde..." : "Sauvegarder"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditVehicule;