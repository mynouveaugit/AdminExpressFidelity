import axios from "axios";
import { useNavigate } from "react-router-dom";

export const ZoneButtons = ({ _id, onZoneDeleted }) => {
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette zone ?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/zones/${_id}`);
      alert("Zone supprimée !");
      if (onZoneDeleted) onZoneDeleted();
    } catch (err) {
      console.error("Erreur suppression zone :", err);
      alert(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  return (
    <div className="flex space-x-3">
      <button
        className="px-4 py-1 bg-orange-600 text-white"
        onClick={() => navigate(`/admin-dashboard/edit-zone/${_id}`)}
      >
        Modifier
      </button>
      <button
        className="px-4 py-1 bg-red-600 text-white"
        onClick={handleDelete}
      >
        Supprimer
      </button>
    </div>
  );
};

export const columns = [
  { name: "Num", selector: (row) => row.sno, width: "80px" },
  { name: "Pays", selector: (row) => row.country, sortable: true },
  { name: "Ville", selector: (row) => row.city, sortable: true },
  { name: "Action", selector: (row) => row.action, center: true },
];
