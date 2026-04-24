import React, { useEffect, useState } from 'react';
import { 
  HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineArchiveBox, 
  HiOutlineEye, HiOutlinePencilSquare, HiOutlineTrash
} from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import axios from 'axios';

const ListLivraison = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/tasks', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = Array.isArray(response.data) ? response.data : response.data.tasks || [];
      setTasks(data);
      setFilteredTasks(data);
    } catch (error) { 
      console.error("Erreur chargement livraisons:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  useEffect(() => {
    if (search) {
      const term = search.toLowerCase();
      setFilteredTasks(tasks.filter(t => 
        (t.reference && t.reference.toLowerCase().includes(term)) || 
        (t.nom_client && t.nom_client.toLowerCase().includes(term)) ||
        (t.contact_pickup && t.contact_pickup.includes(term))
      ));
    } else {
      setFilteredTasks(tasks);
    }
  }, [search, tasks]);

  const handleDelete = async (id) => {
    if (window.confirm("🚨 Voulez-vous vraiment supprimer cette livraison définitivement ?")) {
      try {
        await axios.delete(`http://localhost:3000/api/tasks/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        alert("✅ Livraison supprimée avec succès !");
        fetchTasks(); 
      } catch (err) {
        console.error(err);
        alert("❌ Erreur lors de la suppression de la livraison.");
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="bg-[#FFFFFF]/10 text-[#FFFFFF] px-3 py-1 rounded-full text-sm">En attente</span>;
      case 'picked_up': return <span className="bg-[#FFB930]/20 text-[#FFB930] px-3 py-1 rounded-full text-sm">En cours</span>;
      case 'success': return <span className="bg-[#7CB888]/20 text-[#7CB888] px-3 py-1 rounded-full text-sm">Livrée</span>;
      default: return <span className="bg-white/5 text-[#FFFFFF]/70 px-3 py-1 rounded-full text-sm">{status}</span>;
    }
  };

  const columns = [
    { 
      name: 'Réf', 
      selector: row => row.reference ? row.reference.substring(0, 8) : 'N/A', 
      width: '110px', 
      cell: row => <span className="text-[#FFFFFF] font-medium">{row.reference?.substring(0,8)}</span> 
    },
    { 
      name: 'Vendeur (départ)', 
      selector: row => row.contact_pickup, 
      cell: row => <span className="text-[#FFFFFF]">{row.contact_pickup || "N/A"}</span> 
    },
    { 
      name: 'Client (dest.)', 
      selector: row => row.nom_client, 
      cell: row => <span className="text-sm text-[#FFFFFF]/70">{row.telephone_client}</span> 
    },
    { 
      name: 'Montant', 
      selector: row => row.montant, 
      sortable: true, 
      width: '120px',
      cell: row => <span className="text-[#FFB930] font-semibold">{row.montant} FCFA</span> 
    },
    { 
      name: 'Statut', 
      selector: row => row.statut, 
      sortable: true, 
      cell: row => getStatusBadge(row.statut=='MANUAL'? 'structure' : row.statut) 
    },
    {
      name: 'Actions',
      width: '160px', // Largeur augmentée pour éviter l'écrasement
      center: true,   // Aligne les boutons au centre de la colonne
      ignoreRowClick: true,
      cell: row => (
        <div className="flex items-center gap-2">
          <Link 
            to={`/admin-dashboard/livraisons/${row.id_task_delivery}`} 
            className="p-2 bg-white/5 text-[#FFFFFF] hover:bg-white/10 hover:text-[#FFB930] rounded-lg transition-colors" 
            title="Voir les détails"
          >
            <HiOutlineEye size={18} />
          </Link>
          <Link 
            to={`/admin-dashboard/livraisons/edit/${row.id_task_delivery}`} 
            className="p-2 bg-white/5 text-[#FFFFFF] hover:bg-white/10 hover:text-[#7CB888] rounded-lg transition-colors" 
            title="Modifier"
          >
            <HiOutlinePencilSquare size={18} />
          </Link>
          <button 
            onClick={() => handleDelete(row.id_task_delivery)} 
            className="p-2 bg-white/5 text-[#C54897] hover:bg-[#C54897]/20 rounded-lg transition-colors" 
            title="Supprimer"
          >
            <HiOutlineTrash size={18} />
          </button>
        </div>
      ),
    }
  ];

  const tableStyles = {
    table: { 
        style: { 
            backgroundColor: 'transparent', 
            fontFamily: "'Outfit', sans-serif"
        } 
    },
    headRow: { 
        style: { 
            backgroundColor: 'rgba(255, 255, 255, 0.05)', 
            minHeight: '56px',
            borderTopLeftRadius: '24px', 
            borderTopRightRadius: '24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        } 
    },
    headCells: { 
        style: { 
            color: '#FFB930', 
            fontSize: '14px', 
            fontWeight: '600', 
        } 
    },
    rows: { 
        style: { 
            backgroundColor: 'transparent',
            minHeight: '70px', 
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
            }
        } 
    },
    cells: { 
        style: { 
            color: '#FFFFFF',
            fontSize: '14px',
        } 
    },
    pagination: {
        style: {
            backgroundColor: 'transparent',
            color: '#FFFFFF',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        },
        pageButtonsStyle: {
            color: '#FFFFFF',
            fill: '#FFFFFF',
            '&:disabled': { color: 'rgba(255, 255, 255, 0.3)', fill: 'rgba(255, 255, 255, 0.3)' },
            '&:hover:not(:disabled)': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
        },
    },
  };

  return (
    <div className="p-4 md:p-8 min-h-screen bg-[#24224A] text-[#FFFFFF] font-outfit">
      <div className="bg-white/5 p-6 md:p-8 rounded-[2rem] border border-white/10 mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold text-[#FFB930] flex items-center gap-3">
            <div className="p-3 bg-[#C54897]/20 text-[#C54897] rounded-xl"><HiOutlineArchiveBox size={28}/></div>
            Gestion des livraisons
          </h1>
          <p className="text-[#FFFFFF]/70 mt-2">Suivez et assignez les courses en temps réel.</p>
        </div>
        
        <Link 
          to="/admin-dashboard/add-livraison" 
          className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-5 bg-[#7CB888] text-[#FFFFFF] text-lg rounded-2xl shadow-sm hover:bg-[#689c73] hover:-translate-y-1 transition-all active:scale-95"
        >
          <HiOutlinePlus size={24}/> Nouvelle livraison
        </Link>
      </div>

      <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mb-6 relative">
        <HiOutlineMagnifyingGlass className="absolute left-8 top-1/2 -translate-y-1/2 text-[#FFFFFF]/70" size={20} />
        <input 
          type="text" 
          className="w-full bg-white/10 border-none text-[#FFFFFF] placeholder-[#FFFFFF]/50 rounded-xl py-4 pl-14 pr-4 focus:outline-none focus:ring-2 focus:ring-[#C54897]/50" 
          placeholder="Rechercher par référence, client ou vendeur..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
      </div>

      <div className="bg-white/5 rounded-[24px] border border-white/10 overflow-hidden pb-10"> 
        <DataTable 
          columns={columns} 
          data={filteredTasks} 
          progressPending={loading} 
          pagination 
          customStyles={tableStyles}
          noDataComponent={<div className="p-10 text-[#FFFFFF]/70">Aucune livraison trouvée</div>} 
        />
      </div>
    </div>
  );
};

export default ListLivraison;