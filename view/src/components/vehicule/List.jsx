import React, { useEffect, useState } from "react";
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineTruck } from "react-icons/hi2";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import { VehiculeButtons } from "../../utils/VehiculeHelper";

const ListVehicule = () => {
  const [vehicules, setVehicules] = useState([]);
  const [filteredVehicules, setFilteredVehicules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchVehicules = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/partners/vehicules");
      if (response.data.success) {
        const data = response.data.vehicules.map((v, index) => ({
          id: v.IdVehicule,
          NomVehicule: v.NomVehicule,
          min_capacity: v.min_capacity,
          capacity: v.capacity,
          min_volume: v.min_volume,
          max_volume: v.max_volume,
          description: v.description,
          sno: index + 1,
          action: <VehiculeButtons _id={v.IdVehicule} onVehiculeDeleted={fetchVehicules} />
        }));
        setVehicules(data);
        setFilteredVehicules(data);
      }
    } catch (error) {
      console.error("Erreur chargement types véhicules :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicules();
  }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    const filtered = vehicules.filter(
      (v) =>
        v.NomVehicule.toLowerCase().includes(term) ||
        v.capacity.toString().includes(term) ||
        v.description?.toLowerCase().includes(term)
    );
    setFilteredVehicules(filtered);
  }, [search, vehicules]);

  // On définit des minWidth importants pour forcer le dépassement et donc le scroll
  const columns = [
    { name: "N°", selector: (row) => row.sno, width: "60px" },
    { name: "Modèle / Type", selector: (row) => row.NomVehicule, sortable: true, minWidth: "200px" },
    { name: "Charge (kg)", selector: (row) => `${row.min_capacity} - ${row.capacity}`, sortable: true, minWidth: "150px" },
    { name: "Volume (m³)", selector: (row) => `${row.min_volume} - ${row.max_volume}`, sortable: true, minWidth: "150px" },
    { name: "Description", selector: (row) => row.description, grow: 2, wrap: true, minWidth: "120px" },
    { name: "Actions", selector: (row) => row.action, center: true, width: "260px" }
  ];

  const customStyles = {
   tableWrapper: {
    style: {
      backgroundColor: '#24224A',
      overflowX: 'auto', // Active le scroll horizontal du wrapper
    },
  },
    
  table: {
    style: {
      backgroundColor: '#24224A',
      minWidth: '1200px', // Force une largeur minimale globale pour libérer de l'espace à droite
    },
  },
  cells: {
    style: {
      overflow: 'visible', // Empêche les cellules de couper leur contenu
    },
  },
    headRow: { 
      style: { 
        backgroundColor: 'rgba(255, 255, 255, 0.05)', 
        minHeight: '56px', 
        borderBottomWidth: '1px',
        borderBottomColor: 'rgba(255, 255, 255, 0.1)'
      } 
    },
    headCells: { 
      style: { 
        color: '#FFB930', 
        fontSize: '12px', 
        textTransform: 'uppercase', 
        letterSpacing: '0.05em'
      } 
    },
    rows: { 
      style: { 
        backgroundColor: '#24224A',
        fontSize: '14px', 
        color: '#FFFFFF',
        minHeight: '65px', 
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        '&:hover': { backgroundColor: 'rgba(124, 184, 136, 0.1)' }
      } 
    },
    pagination: {
      style: {
        backgroundColor: '#24224A',
        color: '#FFFFFF',
        borderTopColor: 'rgba(255, 255, 255, 0.1)'
      }
    }
  };

  return (
    <div className="p-8 bg-[#24224A] min-h-screen font-outfit text-white">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <HiOutlineTruck size={20} className="text-[#FFB930]" />
            <span className="text-[10px] uppercase tracking-widest text-[#FFB930]">Flotte Système</span>
          </div>
          <h1 className="text-3xl font-black text-white">Gestion des Véhicules</h1>
        </div>
        <Link to="/admin-dashboard/add-vehicule" className="flex items-center gap-2 px-6 py-3 bg-[#7CB888] text-[#24224A] rounded-xl shadow-lg hover:opacity-90 transition-all text-sm">
          <HiOutlinePlus size={18}/> Nouveau Type
        </Link>
      </div>

      <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mb-6 flex items-center">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={20} />
          <input 
            type="text" 
            className="w-full bg-[#24224A] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:border-[#7CB888] outline-none transition-all placeholder-white/40" 
            placeholder="Rechercher par nom, capacité..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-[#24224A] rounded-[24px] shadow-2xl border border-white/10 overflow-hidden">
        {/* Le conteneur parent gère le scroll horizontal si le contenu dépasse */}
        <div className="overflow-x-auto w-full">
            <DataTable 
              columns={columns} 
              data={filteredVehicules} 
              progressPending={loading} 
              pagination 
              responsive
              customStyles={customStyles}
              noDataComponent={<div className="p-10 text-white/40 italic">Aucun type de véhicule configuré</div>}
            />
        </div>
      </div>
    </div>
  );
};

export default ListVehicule;