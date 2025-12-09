import React, { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import { VehiculeButtons } from "../../utils/VehiculeHelper";

const ListVehicule = () => {
  const [vehicules, setVehicules] = useState([]);
  const [filteredVehicules, setFilteredVehicules] = useState([]);
  const [loading, setLoading] = useState(false);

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
      alert("Impossible de charger les types véhicules");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicules();
  }, []);

  const filterVehicules = (e) => {
    const searchValue = e.target.value.toLowerCase();
    const filtered = vehicules.filter(
      (v) =>
        v.NomVehicule.toLowerCase().includes(searchValue) ||
        v.capacity.toString().includes(searchValue) ||
        v.description?.toLowerCase().includes(searchValue)
    );
    setFilteredVehicules(filtered);
  };

  const columns = [
    { name: "Num", selector: (row) => row.sno, width: "70px" },
    { name: "Nom", selector: (row) => row.NomVehicule, sortable: true },
    { name: "Capacité Min (kg)", selector: (row) => row.min_capacity, sortable: true },
    { name: "Capacité Max (kg)", selector: (row) => row.capacity, sortable: true },
    { name: "Volume Min (m³)", selector: (row) => row.min_volume, sortable: true },
    { name: "Volume Max (m³)", selector: (row) => row.max_volume, sortable: true },
    { name: "Description", selector: (row) => row.description },
    { name: "Action", selector: (row) => row.action, center: true }
  ];

  return (
    <div className="p-6 font-outfit">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Gestion des Types Véhicules</h3>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center m-5 space-y-4 md:space-y-0">
        <div className="relative w-[60%] md:w-auto">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            className="w-full bg-transparent border border-slate-500 rounded-md pl-10 pr-10 py-2"
            placeholder="Rechercher un type véhicule"
            onChange={filterVehicules}
          />
        </div>

        <Link
          to="/admin-dashboard/add-vehicule"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouveau Type Véhicule
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={filteredVehicules}
        progressPending={loading}
        pagination
      />
    </div>
  );
};

export default ListVehicule;
