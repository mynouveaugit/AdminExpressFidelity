import React, { useState, useEffect } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineTruck } from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";

const AddVehiculePartner = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [partner, setPartner] = useState(null);
  const [vehicules, setVehicules] = useState([]);
  const [selectedVehicules, setSelectedVehicules] = useState([]);
  const [isUpdate, setIsUpdate] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, vRes] = await Promise.all([
          axios.get(`http://localhost:3000/api/partners/${id}`),
          axios.get("http://localhost:3000/api/partners/vehicules")
        ]);
        setPartner(pRes.data);
        setVehicules(vRes.data.vehicules);
        if (pRes.data.vehicules?.length > 0) {
          setSelectedVehicules(pRes.data.vehicules.map(v => v.IdVehicule));
          setIsUpdate(true);
        }
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [id]);

  const toggleVehicule = (vId) => {
    setSelectedVehicules(prev => prev.includes(vId) ? prev.filter(id => id !== vId) : [...prev, vId]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedVehicules.length === 0) return alert("Sélectionnez au moins un véhicule");
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      const payload = { vehiculeIds: selectedVehicules };
      if (isUpdate) { await axios.put(`http://localhost:3000/api/partners/${id}/vehicules`, payload, { headers }); } 
      else { await axios.post(`http://localhost:3000/api/partners/${id}/vehicules`, payload, { headers }); }
      navigate("/admin-dashboard/partner");
    } catch (err) { alert("Erreur serveur"); }
    finally { setLoading(false); }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-8 font-outfit text-white/90">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/60 hover:text-[#7CB888] mb-8"><HiOutlineArrowLeft size={20}/> Retour</button>
      
      <div className="max-w-4xl mx-auto bg-[#2d2a5a] rounded-[3rem] shadow-2xl border border-white/5 p-10">
        <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-[#7CB888]/10 text-[#7CB888] rounded-2xl flex items-center justify-center mb-4 border border-[#7CB888]/20"><HiOutlineTruck size={32}/></div>
            <h2 className="text-3xl text-white/90">{isUpdate ? "Mettre à jour la flotte" : "Associer des véhicules"}</h2>
            <p className="text-white/40 mt-2 text-sm uppercase tracking-widest">Partenaire : {partner?.nom_partner}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vehicules.map((v) => (
                    <label key={v.IdVehicule} className={`flex items-center justify-between p-6 border-2 rounded-[2rem] cursor-pointer transition-all ${selectedVehicules.includes(v.IdVehicule) ? 'border-[#7CB888] bg-[#7CB888]/5' : 'border-white/5 bg-[#24224A] hover:border-white/10'}`}>
                        <div>
                            <p className="text-white/90">{v.NomVehicule}</p>
                            <p className="text-[10px] text-white/30 uppercase tracking-wider mt-1">Capacité: {v.capacity}kg</p>
                        </div>
                        <input type="checkbox" checked={selectedVehicules.includes(v.IdVehicule)} onChange={() => toggleVehicule(v.IdVehicule)} className="w-6 h-6 rounded-lg border-white/10 bg-transparent text-[#7CB888] focus:ring-0" />
                    </label>
                ))}
            </div>
            <button type="submit" className="w-full bg-[#7CB888] text-white py-5 rounded-2xl shadow-lg hover:opacity-90 transition-all text-lg">
                {loading ? "Traitement..." : isUpdate ? "Sauvegarder les modifications" : "Associer à la flotte"}
            </button>
        </form>
      </div>
    </div>
  );
};

export default AddVehiculePartner;