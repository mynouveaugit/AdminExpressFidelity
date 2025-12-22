import React, { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import DataTable from "react-data-table-component";
import axios from "axios";

// 🟢 Boutons d’action sur chaque tâche
const TaskButtons = ({ task, refreshTasks }) => {
  const [selectedStatus, setSelectedStatus] = useState(task.statut);
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setSelectedStatus(newStatus);
    setLoading(true);

    try {
      await axios.put(
        `http://localhost:3000/api/tasks/${task.id_task_delivery}/status`,
        { statut: newStatus },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      alert("✅ Statut mis à jour avec succès !");
      refreshTasks();
    } catch (error) {
      console.error("Erreur mise à jour statut :", error);
  // Récupérer le message du serveur si disponible
  const serverMessage = error.response?.data?.message || "Erreur lors de la mise à jour du statut.";
  
  alert(`❌ ${serverMessage}`);
      setSelectedStatus(task.statut); // revenir à l'ancien si erreur
    } finally {
      setLoading(false);
    }
  };

  const voirTache = () => {
    alert(
      `📦 Détails de la tâche :
Référence : ${task.reference}
Client : ${task.nom_client}
Téléphone : ${task.telephone_client}
Statut : ${task.statut}`
    );
  };

return (
    <div className="flex flex-col gap-2 items-center">
      <button
        onClick={voirTache}
        className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
      >
        Voir
      </button>

      <select
        value={selectedStatus}
        onChange={handleStatusChange}
        // Désactivé si chargement OU si le statut est déjà final/bloqué
        disabled={loading || ["delivered", "cancelled", "refused"].includes(selectedStatus)}
        className={`border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-sky-500 ${
          ["delivered", "cancelled", "refused"].includes(selectedStatus) ? "bg-gray-100 cursor-not-allowed" : "bg-white"
        }`}
      >
        <option value="pending">🕓 En attente</option>
        <option value="accepted">🤝 Acceptée</option>
        <option value="refused">👎 Refusée</option>
        <option value="picked_up">📦 Récupérée</option>
        <option value="delivered">✅ Livrée</option>
        <option value="failed">❌ Échouée</option>
        <option value="cancelled">🚫 Annulée</option>
      </select>
    </div>
  );
};

// 🟣 Tableau des tâches
const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/tasks", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      console.log("Tâches récupérées :", response.data);

      const data = response.data.map((task, index) => ({
        sno: index + 1,
        id_task_delivery: task.id_task_delivery,
        nom_client: task.nom_client,
        telephone_client: task.telephone_client,
        nom_partner: task.nom_partner,
        statut: task.statut,
        reference: task.reference,
        date: task.date
          ? new Date(task.date).toLocaleDateString()
          : "Non définie",
        action: <TaskButtons task={task} refreshTasks={fetchTasks} />,
      }));

      setTasks(data);
      setFilteredTasks(data);
    } catch (error) {
      console.error("Erreur récupération tâches :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filterTasks = (e) => {
    const search = e.target.value.toLowerCase();
    const filtered = tasks.filter(
      (task) =>
        task.nom_client.toLowerCase().includes(search) ||
        task.reference.toLowerCase().includes(search)
    );
    setFilteredTasks(filtered);
  };

const columns = [
  { name: "N°", selector: (row) => row.sno, width: "60px" },
  { name: "Client", selector: (row) => row.nom_client, sortable: true },
  { name: "Téléphone", selector: (row) => row.telephone_client },
  { name: "Partenaire", selector: (row) => row.nom_partner },
  {
    name: "Statut",
    selector: (row) => row.statut,
    cell: (row) => {
      // Mapping des couleurs par statut
      const statusStyles = {
        pending: "bg-yellow-500",    // En attente
        accepted: "bg-blue-500",     // Accepté par livreur
        refused: "bg-orange-600",    // Refusé par livreur
        picked_up: "bg-indigo-500",  // En cours de transport
        delivered: "bg-green-500",   // Livré
        failed: "bg-red-600",        // Échec
        cancelled: "bg-gray-500",    // Annulé
      };

      // Mapping des labels pour l'affichage (optionnel)
      const statusLabels = {
        pending: "En attente",
        accepted: "Acceptée",
        refused: "Refusée",
        picked_up: "Récupérée",
        delivered: "Livrée",
        failed: "Échouée",
        cancelled: "Annulée",
      };

      return (
        <span
          className={`px-2 py-1 rounded text-xs font-medium text-white ${
            statusStyles[row.statut] || "bg-gray-400"
          }`}
        >
          {statusLabels[row.statut] || row.statut}
        </span>
      );
    },
    sortable: true,
  },
  { name: "Référence", selector: (row) => row.reference },
  { name: "Date", selector: (row) => row.date },
  { name: "Actions", cell: (row) => row.action },
];

  return (
    <div className="font-outfit p-5">
      <h3 className="text-2xl font-bold text-center mb-4">
        Liste des Tâches de Livraison
      </h3>

      <div className="flex flex-col md:flex-row justify-between items-center m-5 space-y-4 md:space-y-0">
        <div className="relative w-full md:w-1/3">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            placeholder="Recherche tâche"
            onChange={filterTasks}
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <p>Chargement des tâches...</p>
      ) : (
        <DataTable
          columns={columns}
          data={filteredTasks}
          customStyles={customStyles}
          pagination
        />
      )}
    </div>
  );
};

// 🧠 Styles personnalisés du tableau
const customStyles = {
  rows: { style: { fontSize: "14px" } },
  headCells: {
    style: {
      backgroundColor: "#0ea5e9",
      color: "white",
      fontSize: "15px",
      fontWeight: "600",
    },
  },
  cells: { style: { fontSize: "13px" } },
};

export default TaskList;
