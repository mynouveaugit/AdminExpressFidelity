import React, { useState } from "react";
import axios from "axios";
import { 
  HiOutlineArrowLeft, HiOutlineTruck, HiOutlineScale, 
  HiOutlineCube, HiOutlineCheckCircle 
} from "react-icons/hi2";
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
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit text-[#FFFFFF]">
      {/* Bouton Retour */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-[#FFFFFF]/70 hover:text-[#FFB930] font-bold mb-8 transition-colors group"
      >
        <HiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> 
        Retour
      </button>

      <div className="max-w-3xl mx-auto bg-white/5 rounded-[2.5rem] border border-white/10 p-6 md:p-10 shadow-2xl">
        {/* En-tête du formulaire */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-20 h-20 bg-[#C54897]/20 text-[#C54897] rounded-3xl flex items-center justify-center mb-4 border border-[#C54897]/30">
            <HiOutlineTruck size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#FFB930]">Nouveau Type de Véhicule</h2>
          <p className="text-[#FFFFFF]/60 mt-2 font-medium">Définissez les caractéristiques techniques de transport</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Nom du modèle */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-[#FFFFFF]/80 ml-1 uppercase tracking-wider">Nom du modèle / Catégorie</label>
            <input 
              name="NomVehicule" 
              placeholder="Ex: Moto Cargo, Camion 5T..." 
              value={vehicule.NomVehicule} 
              onChange={handleChange} 
              className="w-full bg-white/10 border border-white/5 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 focus:bg-white/15 outline-none font-bold text-[#FFFFFF] transition-all placeholder:text-white/20" 
              required 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Groupe Capacité */}
            <div className="p-6 bg-white/5 rounded-[2rem] border border-white/10 space-y-4">
                <h4 className="text-[#FFB930] font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                  <HiOutlineScale size={18}/> Charge Utile (kg)
                </h4>
                <div className="flex gap-4">
                    <input 
                      name="min_capacity" type="number" placeholder="Min" 
                      value={vehicule.min_capacity} onChange={handleChange} 
                      className="w-1/2 bg-white/10 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB930]/50" 
                    />
                    <input 
                      name="capacity" type="number" placeholder="Max" 
                      value={vehicule.capacity} onChange={handleChange} 
                      className="w-1/2 bg-white/10 border border-white/5 rounded-xl py-3 px-4 text-white font-bold focus:outline-none focus:ring-1 focus:ring-[#FFB930]/50" 
                      required 
                    />
                </div>
            </div>

            {/* Groupe Volume */}
            <div className="p-6 bg-white/5 rounded-[2rem] border border-white/10 space-y-4">
                <h4 className="text-[#7CB888] font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                  <HiOutlineCube size={18}/> Volume (m³)
                </h4>
                <div className="flex gap-4">
                    <input 
                      name="min_volume" type="number" step="any" placeholder="Min" 
                      value={vehicule.min_volume} onChange={handleChange} 
                      className="w-1/2 bg-white/10 border border-white/5 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-1 focus:ring-[#7CB888]/50" 
                    />
                    <input 
                      name="max_volume" type="number" step="any" placeholder="Max" 
                      value={vehicule.max_volume} onChange={handleChange} 
                      className="w-1/2 bg-white/10 border border-white/5 rounded-xl py-3 px-4 text-white font-bold focus:outline-none focus:ring-1 focus:ring-[#7CB888]/50" 
                      required 
                    />
                </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-[#FFFFFF]/80 ml-1 uppercase tracking-wider">Description / Cas d'usage</label>
            <textarea 
              name="description" rows="3" 
              placeholder="Détails sur l'utilisation conseillée..." 
              value={vehicule.description} onChange={handleChange} 
              className="w-full bg-white/10 border border-white/5 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#C54897]/50 focus:bg-white/15 outline-none text-[#FFFFFF] transition-all placeholder:text-white/20" 
            />
          </div>

          {/* Bouton de soumission (Vert comme Nouvelle Livraison) */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-[#7CB888] hover:bg-[#689c73] text-white font-bold py-5 rounded-2xl shadow-lg shadow-[#7CB888]/10 transition-all active:scale-[0.98] text-lg flex items-center justify-center gap-3 mt-4"
          >
            {loading ? (
              "Enregistrement en cours..."
            ) : (
              <>
                <HiOutlineCheckCircle size={26}/> 
                Confirmer la création
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddVehicule;