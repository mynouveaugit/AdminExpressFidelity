import React, { useEffect, useState } from "react";
import { HiOutlineMagnifyingGlass, HiOutlineClipboardDocumentList, HiOutlineEye } from "react-icons/hi2";
import DataTable from "react-data-table-component";
import axios from "axios";

const TaskButtons = ({ task, refreshTasks }) => {
  const [selectedStatus, setSelectedStatus] = useState(task.statut);
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setSelectedStatus(newStatus);
    setLoading(true);
    try {
      await axios.put(`http://localhost:3000/api/tasks/${task.id_task_delivery}/status`, { statut: newStatus }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert("✅ Statut mis à jour !");
      refreshTasks();
    } catch (error) {
      alert(`❌ ${error.response?.data?.message || "Erreur"}`);
      setSelectedStatus(task.statut);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col gap-2 py-2">
      <button onClick={() => alert(`📦 Référence : ${task.reference}\nClient : ${task.nom_client}`)} className="flex items-center justify-center gap-1 px-3 py-1 bg-[#f0f5ff] text-[#7c3aed] rounded-lg font-bold text-xs hover:bg-purple-100 transition">
        <HiOutlineEye/> Détails
      </button>
      <select
        value={selectedStatus}
        onChange={handleStatusChange}
        disabled={loading || ["delivered", "cancelled", "refused"].includes(selectedStatus)}
        className="border border-gray-200 rounded-lg px-2 py-1 text-[10px] font-bold outline-none focus:ring-2 focus:ring-[#7c3aed]/20"
      >
        <option value="pending">En attente</option>
        <option value="accepted">Acceptée</option>
        <option value="refused">Refusée</option>
        <option value="picked_up">Récupérée</option>
        <option value="delivered">Livrée</option>
        <option value="failed">Échouée</option>
        <option value="cancelled">Annulée</option>
      </select>
    </div>
  );
};

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/tasks", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = response.data.map((t, index) => ({
        ...t, sno: index + 1,
        date: t.date ? new Date(t.date).toLocaleDateString() : "N/A",
        action: <TaskButtons task={t} refreshTasks={fetchTasks} />
      }));
      setTasks(data);
      setFilteredTasks(data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    setFilteredTasks(tasks.filter(t => t.nom_client.toLowerCase().includes(term) || t.reference.toLowerCase().includes(term)));
  }, [search, tasks]);

  const columns = [
    { name: "N°", selector: (row) => row.sno, width: "60px" },
    { name: "Client", selector: (row) => row.nom_client, sortable: true },
    { name: "Partenaire", selector: (row) => row.nom_partner },
    {
      name: "Statut",
      cell: (row) => {
        const styles = {
          pending: "bg-amber-100 text-amber-600",
          delivered: "bg-emerald-100 text-emerald-600",
          picked_up: "bg-indigo-100 text-indigo-600",
          failed: "bg-red-100 text-red-600",
          default: "bg-gray-100 text-gray-600"
        };
        return <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${styles[row.statut] || styles.default}`}>{row.statut}</span>;
      },
      

    },
    { name: "Référence", selector: (row) => row.reference },
    { name: "Date", selector: (row) => row.date },
    { name: "Actions", cell: (row) => row.action, width: "160px" },
  ];

  return (
    <div className="p-8 bg-[#f8fafc] min-h-full font-outfit">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#1e293b] flex items-center gap-3">
          <HiOutlineClipboardDocumentList className="text-[#7c3aed]"/> 
        </h1>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input type="text" placeholder="Référence ou Client..." className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-[#7c3aed]/20" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
        <DataTable columns={columns} data={filteredTasks} progressPending={loading} pagination customStyles={{
            headRow: { style: { backgroundColor: '#0f172a', minHeight: '56px' } },
            headCells: { style: { color: '#ffffff', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' } },
        }} />
      </div>
    </div>
  );
};

export default TaskList;