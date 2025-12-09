import axios from "axios";
import { useNavigate } from "react-router-dom";

export const VehiculeButtons = ({ _id, onVehiculeDeleted }) => {
  const navigate = useNavigate();

 const handleDelete = async () => {
  if (!window.confirm("Voulez-vous vraiment supprimer ce type de véhicule ?")) return;
  try {
    const res = await axios.delete(`http://localhost:3000/api/partners/vehicules/${_id}`);
    
    // ✅ Afficher le message renvoyé par le backend
    alert(res.data.message);

    if (onVehiculeDeleted) onVehiculeDeleted();
  } catch (err) {
    console.error("Erreur suppression véhicule :", err);

    // ✅ Afficher le message d'erreur backend si dispo
    if (err.response?.data?.message) {
      alert(err.response.data.message);
    } else {
      alert("Erreur serveur lors de la suppression");
    }
  }
};


  return (
    <div className="flex space-x-3">
      <button
        className="px-4 py-1 bg-orange-600 text-white rounded"
        onClick={() => navigate(`/admin-dashboard/edit-vehicule/${_id}`)}
      >
        Modifier
      </button>
      <button
        className="px-4 py-1 bg-red-600 text-white rounded"
        onClick={handleDelete}
      >
        Supprimer
      </button>
    </div>
  );
};

export const columns = [
  { name: "Num", selector: (row) => row.sno, width: "80px" },
  { name: "Nom", selector: (row) => row.NomVehicule, sortable: true },
  { name: "Capacité (kg)", selector: (row) => row.capacity, sortable: true },
  { name: "Volume (m³)", selector: (row) => row.max_volume, sortable: true },
  { name: "Description", selector: (row) => row.description, grow: 2 },
  { name: "Actions", selector: (row) => row.action, center: true, width: "200px" },
];
