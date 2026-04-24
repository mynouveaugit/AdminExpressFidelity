import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineTruck, 
  HiOutlineArchiveBox, HiOutlineCurrencyDollar, HiOutlineMagnifyingGlass 
} from 'react-icons/hi2';

const EditLivraison = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [deliveries, setDeliveries] = useState([]);

  // États pour la barre de recherche du Livreur
  const [deliverySearch, setDeliverySearch] = useState("");
  const [showDeliveryDropdown, setShowDeliveryDropdown] = useState(false);

  const [formData, setFormData] = useState({
    statut: "",
    id_delivery: "",
    tarif: "",
    montant: "",
  });

  // 🚨 Variable pour verrouiller le formulaire si le statut n'est pas pending ou accepted
  const [initialStatut, setInitialStatut] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskRes, deliveryRes] = await Promise.all([
          axios.get(`http://localhost:3000/api/tasks/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }),
          axios.get('http://localhost:3000/api/users/deliveries/all', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
        ]);
        
        const allDeliveries = deliveryRes.data.success ? deliveryRes.data.deliveries : [];
        setDeliveries(allDeliveries);

        if (taskRes.data) {
          const currentDeliveryId = taskRes.data.id_delivery || "";
          
          // Si le backend renvoie encore 'success' d'une ancienne donnée, on l'affiche comme 'delivered'
          const realStatut = taskRes.data.statut === 'success' ? 'delivered' : (taskRes.data.statut || "pending");

          setInitialStatut(realStatut);

          setFormData({
            statut: realStatut,
            id_delivery: currentDeliveryId,
            tarif: taskRes.data.tarif || 0,
            montant: taskRes.data.montant || 0,
          });

          // Pré-remplir la barre de recherche
          if (currentDeliveryId) {
            const assignedDelivery = allDeliveries.find(d => d.id === currentDeliveryId);
            if (assignedDelivery) {
              setDeliverySearch(`${assignedDelivery.firstname} ${assignedDelivery.lastname || ''} - ${assignedDelivery.telephone}`);
            }
          }
        }
      } catch (error) { console.error("Erreur chargement :", error); }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectDelivery = (delivery) => {
    if (!delivery) {
      setFormData(prev => ({ ...prev, id_delivery: "" }));
      setDeliverySearch("");
    } else {
      setFormData(prev => ({ ...prev, id_delivery: delivery.id }));
      setDeliverySearch(`${delivery.firstname} ${delivery.lastname || ''} - ${delivery.telephone}`);
    }
    setShowDeliveryDropdown(false);
  };

  const filteredDeliveries = deliveries.filter(d => {
    if (d.id === formData.id_delivery) return false;
    const term = deliverySearch.toLowerCase();
    return (
      d.firstname?.toLowerCase().includes(term) || 
      d.lastname?.toLowerCase().includes(term) || 
      d.telephone?.includes(term)
    );
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`http://localhost:3000/api/tasks/${id}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert("Livraison mise à jour avec succès ! ✅");
      navigate('/admin-dashboard/livraisons');
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de la mise à jour.");
    } finally {
      setLoading(false);
    }
  };

  // 🔒 On verrouille si le statut initial n'est PAS 'pending' ou 'accepted'
  const isLocked = !['pending', 'accepted'].includes(initialStatut);

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] hover:text-[#FFB930] mb-8 group transition-all">
        <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-colors"><HiOutlineArrowLeft size={20} /></div> Retour
      </button>

      <form className="max-w-3xl mx-auto bg-[#24224A] rounded-[2.5rem] shadow-sm border border-[#FFFFFF]/20 p-8 md:p-12" onSubmit={handleSubmit}>
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-20 h-20 bg-[#C54897] text-[#FFFFFF] rounded-3xl flex items-center justify-center mb-4 shadow-sm">
            <HiOutlinePencilSquare size={40} />
          </div>
          {/* Seul le titre principal est en gras */}
          <h2 className="text-3xl font-extrabold text-[#FFFFFF] tracking-tight">Modifier la livraison</h2>
          <p className="text-[#FFB930] mt-2">Tâche ID #{id?.substring(0,8)}...</p>
        </div>

        <div className={`space-y-8 ${isLocked ? 'opacity-70 pointer-events-none' : ''}`}>
          
          {/* Statut */}
          <div className="bg-[#24224A] p-6 rounded-[2rem] border border-[#FFFFFF]/20">
            <label className="text-lg text-[#7CB888] flex items-center gap-2 mb-4"><HiOutlineArchiveBox size={20}/> Statut de la commande</label>
            <select name="statut" value={formData.statut} onChange={handleChange} className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm cursor-pointer">
              <option value="pending">En attente</option>
              <option value="accepted">Acceptée</option>
              <option value="picked_up">Récupérée (En cours)</option>
              <option value="delivered">Livrée (Terminée)</option>
              <option value="cancelled">Annulée</option>
              <option value="failed">Échouée</option>
              <option value="refused">Refusée</option>
            </select>
          </div>

          {/* Livreur avec Barre de Recherche */}
          <div className="bg-[#24224A] p-6 rounded-[2rem] border border-[#FFFFFF]/20">
            <label className="text-lg text-[#7CB888] flex items-center gap-2 mb-4"><HiOutlineTruck size={20}/> Réassigner un livreur (Recherche)</label>
            
            <div className="relative">
              <div className="flex items-center bg-[#24224A] rounded-2xl shadow-sm border border-[#FFFFFF]/20 focus-within:border-[#7CB888] px-4 py-1">
                <HiOutlineMagnifyingGlass className="text-[#FFFFFF]" size={20} />
                <input 
                  type="text" placeholder="Rechercher par nom ou numéro..." 
                  value={deliverySearch}
                  onChange={(e) => { 
                    setDeliverySearch(e.target.value); 
                    setShowDeliveryDropdown(true); 
                    setFormData(prev => ({ ...prev, id_delivery: "" }));
                  }}
                  onFocus={() => setShowDeliveryDropdown(true)}
                  className="w-full bg-transparent py-3 px-3 text-[#FFFFFF] outline-none placeholder-[#FFFFFF]/50"
                />
              </div>

              {showDeliveryDropdown && (
                <div className="absolute z-20 w-full mt-2 bg-[#24224A] rounded-2xl shadow-xl border border-[#FFFFFF]/20 max-h-60 overflow-y-auto p-2">
                  <div 
                    onClick={() => handleSelectDelivery(null)} 
                    className="p-3 bg-[#24224A] hover:bg-[#C54897] rounded-xl cursor-pointer transition-colors border-b border-[#FFFFFF]/10 mb-2"
                  >
                    <p className="text-center text-[#FFFFFF]">❌ Retirer le livreur (Mettre en attente)</p>
                  </div>
                  {filteredDeliveries.length > 0 ? filteredDeliveries.map(d => (
                    <div key={d.id} onClick={() => handleSelectDelivery(d)} className="p-3 hover:bg-[#C54897] rounded-xl cursor-pointer transition-colors border-b border-[#FFFFFF]/10 last:border-0">
                      <p className="text-[#FFFFFF]">{d.firstname} {d.lastname || ''}</p>
                      <p className="text-sm text-[#FFFFFF]">{d.telephone}</p>
                    </div>
                  )) : (
                    deliverySearch.length > 0 && <div className="p-4 text-center text-[#FFB930] text-sm">Aucun autre livreur trouvé</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Finances */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#24224A] p-6 rounded-[2rem] border border-[#FFFFFF]/20">
              <label className="text-lg text-[#7CB888] flex items-center gap-2 mb-4"><HiOutlineCurrencyDollar size={20}/> Frais de livraison</label>
              <input type="number" name="tarif" value={formData.tarif} onChange={handleChange} className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" />
            </div>
            <div className="bg-[#24224A] p-6 rounded-[2rem] border border-[#FFFFFF]/20">
              <label className="text-lg text-[#7CB888] flex items-center gap-2 mb-4"><HiOutlineCurrencyDollar size={20}/> Montant du colis</label>
              <input type="number" name="montant" value={formData.montant} onChange={handleChange} className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" />
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading || isLocked} 
          className={`w-full mt-10 py-5 rounded-[2rem] transition-all flex items-center justify-center gap-2 ${
            isLocked 
              ? 'bg-gray-600 text-[#FFFFFF] cursor-not-allowed' 
              : 'bg-[#7CB888] hover:opacity-90 text-[#FFFFFF] shadow-xl active:scale-[0.98]'
          }`}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : isLocked ? (
            "🔒 Modification verrouillée"
          ) : (
            "Sauvegarder"
          )}
        </button>
      </form>
    </div>
  );
};

export default EditLivraison;