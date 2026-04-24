import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { 
  HiOutlineTruck, HiOutlineCheckBadge, HiOutlineXCircle, HiOutlineBanknotes, 
  HiOutlineUsers, HiOutlineIdentification, HiOutlineCalendar, HiOutlinePlus,
  HiOutlineEllipsisVertical, HiOutlineClock, HiOutlineMapPin, HiOutlineXMark,
  HiOutlineInformationCircle, HiOutlineArrowsRightLeft
} from "react-icons/hi2";
import { FaWhatsapp } from "react-icons/fa";
import SummaryCard from "./SummaryCard";
import { Link, useNavigate } from "react-router-dom"; // Ajout de useNavigate

// Fonctions utilitaires
const parseAddress = (addressStr) => {
  if (!addressStr) return { quartier: 'N/A', city: 'N/A', country: 'Mali' };
  const parts = addressStr.split(',').map(s => s.trim());
  return {
    quartier: parts[0] || 'N/A',
    city: parts[1] || 'Bamako',
    country: parts[2] || 'Mali'
  };
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const d = new Date(dateString);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ', ' + 
         d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
};

const AdminSummary = () => {
  const navigate = useNavigate(); // Hook pour la redirection
  const [selectedPeriod, setSelectedPeriod] = useState("today");
  const [tableFilter, setTableFilter] = useState("all");
  const [customDates, setCustomDates] = useState({ start: "", end: "" });
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- STATES POUR LA PAGINATION ---
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [stats, setStats] = useState({
    delivered: 0,
    inProgress: 0,
    failed: 0,
    revenue: 0,
    commission: 0,
    activeSellers: 0,
    activeDrivers: 0
  });
  
  const [deliveries, setDeliveries] = useState([]);

  // --- LOGIQUE D'ANNULATION (API) ---
  const handleCancelTask = async (task) => {
    // Condition : Uniquement si en attente (pending)
    if (task.statut !== 'pending') {
      alert("Seules les courses en attente peuvent être annulées.");
      return;
    }

    if (!window.confirm("Voulez-vous vraiment annuler cette course ?")) return;

    try {
      const res = await axios.put(`http://localhost:3000/api/tasks/${task.id_task_delivery}`, 
        { statut: 'failed' }, // Passage au statut failed au backend
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      if (res.data) {
        // Mise à jour locale pour éviter de recharger toute la page
        setDeliveries(prev => prev.map(d => 
          d.id_task_delivery === task.id_task_delivery ? { ...d, statut: 'failed' } : d
        ));
        alert("Course annulée avec succès. ✅");
      }
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de l'annulation.");
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const now = new Date();
        let startDate, endDate;

        if (selectedPeriod === "today") {
          startDate = new Date(now.setHours(0,0,0,0)).toISOString();
          endDate = new Date(now.setHours(23,59,59,999)).toISOString();
        } else if (selectedPeriod === "week") {
          const firstDay = new Date(now.setDate(now.getDate() - now.getDay() + 1));
          startDate = new Date(firstDay.setHours(0,0,0,0)).toISOString();
          endDate = new Date(new Date().setHours(23,59,59,999)).toISOString();
        } else if (selectedPeriod === "month") {
          startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23,59,59,999).toISOString();
        } else if (selectedPeriod === "custom" && customDates.start && customDates.end) {
          startDate = new Date(customDates.start).toISOString();
          endDate = new Date(customDates.end + "T23:59:59.999Z").toISOString();
        } else {
          setLoading(false);
          return;
        }

        const res = await axios.get(`http://localhost:3000/api/dashboard/summary?startDate=${startDate}&endDate=${endDate}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });

        if (res.data.success) {
          setStats(res.data.data.stats);
          setDeliveries(res.data.data.deliveries);
        }
      } catch (error) {
        console.error("Erreur Dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedPeriod, customDates]);

  const displayedDeliveries = useMemo(() => {
    if (tableFilter === 'all') return deliveries;
    if (tableFilter === 'delivered') return deliveries.filter(d => d.statut === 'delivered' || d.statut === 'success');
    if (tableFilter === 'pending') return deliveries.filter(d => ['pending', 'accepted', 'picked_up'].includes(d.statut));
    if (tableFilter === 'failed') return deliveries.filter(d => ['failed', 'cancelled', 'refused'].includes(d.statut));
    return deliveries;
  }, [deliveries, tableFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [displayedDeliveries.length, tableFilter]);

  const indexOfLastDelivery = currentPage * rowsPerPage;
  const indexOfFirstDelivery = indexOfLastDelivery - rowsPerPage;
  const currentDeliveries = displayedDeliveries.slice(indexOfFirstDelivery, indexOfLastDelivery);
  const totalPages = Math.ceil(displayedDeliveries.length / rowsPerPage);

  const getStatusBadge = (statut) => {
    if (statut === 'delivered' || statut === 'success') return <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-[#7CB888]/20 text-[#7CB888]">Livrée</span>;
    if (['failed', 'cancelled', 'refused'].includes(statut)) return <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-[#C54897]/20 text-[#C54897]">Échouée</span>;
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-[#FFB930]/20 text-[#FFB930]">
        <span className="w-1.5 h-1.5 bg-[#FFB930] rounded-full animate-pulse"></span> En cours
      </span>
    );
  };

  return (
    <div className="p-8 min-h-screen relative bg-[#24224A] text-[#FFFFFF] font-outfit">
      
      {/* 1. HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-bold text-[#FFB930] tracking-tight">Tableau de bord</h1>
          <Link to="/admin-dashboard/add-livraison">
            <button className="mt-4 flex items-center gap-2 px-6 py-3 bg-[#7CB888] text-[#FFFFFF] rounded-2xl shadow-sm hover:bg-[#689c73] transition-all transform active:scale-95">
              <HiOutlinePlus size={20}/> Nouvelle livraison
            </button>
          </Link>
        </div>

        <div className="flex flex-col items-end gap-3">
            <div className="bg-white/5 p-1.5 rounded-2xl border border-white/10 flex items-center gap-1">
                {[
                    { id: 'today', label: 'Aujourd\'hui' },
                    { id: 'week', label: 'Semaine' },
                    { id: 'month', label: 'Mois' },
                    { id: 'custom', label: <HiOutlineCalendar size={18}/> }
                ].map((period) => (
                    <button
                        key={period.id}
                        onClick={() => setSelectedPeriod(period.id)}
                        className={`px-4 py-2 rounded-xl text-sm transition-all ${selectedPeriod === period.id ? 'bg-[#C54897] text-[#FFFFFF] shadow-sm' : 'text-[#FFFFFF]/70 hover:bg-white/10 hover:text-[#FFFFFF]'}`}
                    >
                        {period.label}
                    </button>
                ))}
            </div>

            {selectedPeriod === 'custom' && (
                <div className="flex items-center gap-4 bg-white/5 p-3 rounded-[1.5rem] border border-white/10 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="flex flex-col">
                        <label className="text-sm text-[#FFB930] ml-2 mb-1">Date de début</label>
                        <input type="date" className="bg-white/10 border-none text-[#FFFFFF] text-sm rounded-xl px-3 py-2 outline-none" value={customDates.start} onChange={(e) => setCustomDates({...customDates, start: e.target.value})} />
                    </div>
                    <div className="flex flex-col">
                        <label className="text-sm text-[#FFB930] ml-2 mb-1">Date de fin</label>
                        <input type="date" className="bg-white/10 border-none text-[#FFFFFF] text-sm rounded-xl px-3 py-2 outline-none" value={customDates.end} onChange={(e) => setCustomDates({...customDates, end: e.target.value})} />
                    </div>
                    <button onClick={() => setSelectedPeriod('today')} className="self-end mb-1 p-2 text-[#FFFFFF]/70 hover:text-[#C54897] rounded-xl"><HiOutlineXMark size={20}/></button>
                </div>
            )}
        </div>
      </div>

      {/* 2. LAYER 1 : INDICATEURS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-10">
        <SummaryCard icon={<HiOutlineCheckBadge/>} text="Terminées" number={stats.delivered || 0} colorClass="bg-white/5 border border-white/10" iconColor="text-[#7CB888]" />
        <SummaryCard icon={<HiOutlineClock/>} text="En cours" number={stats.inProgress || 0} colorClass="bg-white/5 border border-white/10" iconColor="text-[#FFB930]" />
        <SummaryCard icon={<HiOutlineXCircle/>} text="Échouées" number={stats.failed || 0} colorClass="bg-white/5 border border-white/10" iconColor="text-[#C54897]" />
        <SummaryCard icon={<HiOutlineBanknotes/>} text="CA Total" number={`${(stats.revenue || 0).toLocaleString()} F`} colorClass="bg-white/5 border border-white/10" iconColor="text-[#7CB888]" />
        <SummaryCard icon={<HiOutlineBanknotes/>} text="Commissions" number={`${(stats.commission || 0).toLocaleString()} F`} colorClass="bg-white/5 border border-white/10" iconColor="text-[#FFB930]" />
        <SummaryCard icon={<HiOutlineUsers/>} text="Vendeurs" number={stats.activeSellers || 0} colorClass="bg-white/5 border border-white/10" iconColor="text-[#FFFFFF]" />
        <SummaryCard icon={<HiOutlineIdentification/>} text="Livreurs" number={stats.activeDrivers || 0} colorClass="bg-white/5 border border-white/10" iconColor="text-[#FFFFFF]" />
      </div>

      {/* 3. LAYER 2 : TABLE DES LIVRAISONS */}
      <div className="bg-white/5 rounded-[2.5rem] border border-white/10 overflow-visible">
        <div className="p-8 border-b border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-xl text-[#FFB930]">Livraisons en temps réel</h3>
            {loading && <span className="flex items-center gap-1.5 bg-[#C54897]/20 text-[#C54897] px-3 py-1 rounded-full text-sm">
              <span className="w-1.5 h-1.5 bg-[#C54897] rounded-full animate-pulse"></span> Direct
            </span>}
          </div>

          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            {['Tout', 'Livré', 'En cours', 'Échoué'].map((label, idx) => {
               const ids = ['all', 'delivered', 'pending', 'failed'];
               return (
                <button key={ids[idx]} onClick={() => setTableFilter(ids[idx])} className={`px-4 py-1.5 rounded-lg text-sm transition-all ${tableFilter === ids[idx] ? 'bg-[#C54897] text-[#FFFFFF]' : 'text-[#FFFFFF]/70 hover:bg-white/10'}`}>
                  {label}
                </button>
               )
            })}
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar pb-24">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-white/5 text-[#FFB930] border-b border-white/10">
                <th className="px-6 py-4">Date & heure</th>
                <th className="px-6 py-4">Itinéraire</th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Vendeur</th>
                <th className="px-6 py-4">Livreur</th>
                <th className="px-6 py-4">Frais</th>
                <th className="px-6 py-4 text-center">Statut</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {currentDeliveries.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-[#FFFFFF]/70">Aucune livraison pour cette période.</td>
                </tr>
              ) : (
                currentDeliveries.map((task) => {
                  const depart = parseAddress(task.adresse_pickup);
                  const arrivee = parseAddress(task.adresse_livraison);

                  return (
                    <tr key={task.id_task_delivery} className="hover:bg-white/5 transition-all group">
                      <td className="px-6 py-5 text-[#FFFFFF]">{formatDate(task.created_at)}</td>
                      <td className="px-6 py-5">
                          <div className="flex items-center gap-1 text-[#FFFFFF]">
                              <span>{depart.quartier}</span> <span className="text-[#FFFFFF]/40">→</span> <span>{arrivee.quartier}</span>
                          </div>
                      </td>
                      <td className="px-6 py-5 text-[#FFFFFF]">{task.telephone_client}</td>
                      <td className="px-6 py-5 text-[#FFFFFF]">{task.store_name || task.seller_firstname}</td>
                      <td className="px-6 py-5">
                        <span className={`text-sm ${task.delivery_firstname ? 'text-[#FFB930] bg-[#FFB930]/10' : 'text-[#FFFFFF]/70 bg-white/5'} px-2 py-1 rounded-lg`}>
                          {task.delivery_firstname || 'Non assigné'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-[#FFB930]">{task.tarif} F</td>
                      <td className="px-6 py-5 text-center">{getStatusBadge(task.statut)}</td>

                      <td className="px-6 py-5 text-right relative overflow-visible">
                        <div className="group/menu inline-block text-left">
                          <button className="p-2 hover:bg-white/10 rounded-xl transition-colors text-[#FFFFFF] hover:text-[#C54897]">
                            <HiOutlineEllipsisVertical size={24} />
                          </button>
                          
                          <div className="invisible group-hover/menu:visible opacity-0 group-hover/menu:opacity-100 absolute right-4 top-14 w-52 bg-[#24224A] rounded-2xl shadow-2xl border border-white/10 z-[100] transition-all transform translate-y-2 group-hover/menu:translate-y-0 overflow-hidden">
                            <div className="flex flex-col py-2">
                              {/* BOUTON DÉTAILS */}
                              <button onClick={() => setSelectedDelivery({...task, quartier_depart: depart.quartier, quartier_arrivee: arrivee.quartier, country_depart: depart.country, city_depart: depart.city, country_arrive: arrivee.country, city_arrive: arrivee.city})} className="flex items-center gap-3 px-4 py-3 text-sm text-[#FFFFFF] hover:bg-white/10 hover:text-[#FFB930] transition-colors w-full text-left">
                                <HiOutlineInformationCircle size={18} /> Détails
                              </button>
                              
                              {/* BOUTON CHANGER LIVREUR (Lien vers EditTask) */}
                              <Link to={`/admin-dashboard/livraisons/edit/${task.id_task_delivery}`} className="flex items-center gap-3 px-4 py-3 text-sm text-[#FFFFFF] hover:bg-white/10 hover:text-[#7CB888] transition-colors w-full text-left">
                                <HiOutlineArrowsRightLeft size={18} /> Changer livreur
                              </Link>

                              <div className="h-[1px] bg-white/10 mx-2 my-1"></div>
                              
                              {/* BOUTON ANNULER COURSE (Logique API intégrée) */}
                              <button 
                                onClick={() => handleCancelTask(task)}
                                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors w-full text-left ${task.statut === 'pending' ? 'text-[#C54897] hover:bg-[#C54897]/10' : 'text-gray-500 cursor-not-allowed'}`}
                              >
                                <HiOutlineXCircle size={18} /> Annuler course
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {displayedDeliveries.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 border-t border-white/10 gap-4">
            <div className="flex items-center gap-2 text-sm text-[#FFFFFF]/70">
              <span>Afficher</span>
              <select value={rowsPerPage} onChange={(e) => {setRowsPerPage(Number(e.target.value)); setCurrentPage(1);}} className="bg-white/10 border-none text-[#FFFFFF] rounded-lg px-2 py-1 outline-none">
                {[5, 10, 20, 50].map(pageSize => <option key={pageSize} value={pageSize} className="bg-[#24224A]">{pageSize}</option>)}
              </select>
              <span>par page</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="px-3 py-1.5 rounded-lg text-sm bg-white/5 text-[#FFFFFF] disabled:opacity-50">Précédent</button>
              <span className="text-sm text-[#FFFFFF] px-2">Page {currentPage} sur {totalPages || 1}</span>
              <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages || totalPages === 0} className="px-3 py-1.5 rounded-lg text-sm bg-white/5 text-[#FFFFFF] disabled:opacity-50">Suivant</button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL DÉTAILS (Structure existante préservée) */}
      {selectedDelivery && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-[#24224A] rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden border border-[#C54897]/50">
            <div className="bg-white/5 border-b border-white/10 p-8 flex justify-between items-start">
              <div><h3 className="text-2xl text-[#FFB930]">Fiche livraison</h3><p className="text-[#FFFFFF] text-sm mt-1">{selectedDelivery.reference}</p></div>
              <button onClick={() => setSelectedDelivery(null)} className="p-2 bg-white/5 text-[#FFFFFF] rounded-xl"><HiOutlineXMark size={24} /></button>
            </div>
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border-l-4 border-[#C54897] pl-5">
                  <h4 className="text-sm text-[#C54897]">Point de départ</h4>
                  <p className="text-base text-[#FFFFFF]">{selectedDelivery.city_depart}</p>
                  <p className="text-sm text-[#FFFFFF]/70">{selectedDelivery.quartier_depart}</p>
                </div>
                <div className="border-l-4 border-[#7CB888] pl-5">
                  <h4 className="text-sm text-[#7CB888]">Destination</h4>
                  <p className="text-base text-[#FFFFFF]">{selectedDelivery.city_arrive}</p>
                  <p className="text-sm text-[#FFFFFF]/70">{selectedDelivery.quartier_arrivee}</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-white/5 border-t border-white/10 flex justify-end">
              <button onClick={() => setSelectedDelivery(null)} className="px-10 py-3 bg-[#C54897] text-[#FFFFFF] rounded-2xl">Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSummary;