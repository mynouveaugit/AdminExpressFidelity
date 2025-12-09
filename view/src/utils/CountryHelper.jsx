import axios from "axios";
import { useNavigate } from "react-router-dom";

export const CountryButtons = ({ _id, onCountryDeleted }) => {
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce pays ?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/users/country/${_id}`);
      alert("Pays supprimé !");
      if (onCountryDeleted) onCountryDeleted();
    } catch (err) {
      console.error("Erreur suppression pays :", err);
     // Vérifier si le serveur a envoyé un message spécifique
    if (err.response && err.response.data && err.response.data.error) {
      alert(err.response.data.error); // ✅ message exact du backend
    } else {
      alert("Erreur lors de la suppression"); // message générique en fallback
    }
    }
  };

  return (
    <div className="flex space-x-3">
      <button
        className="px-4 py-1 bg-orange-600 text-white"
        onClick={() => navigate(`/admin-dashboard/country/edit/${_id}`)}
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
  { name: "Num", selector: (row) => row.sno, width: "100px" },
  { name: "Nom", selector: (row) => row.name, sortable: true },
  { name: "Code", selector: (row) => row.code, sortable: true },
  { name: "Action", selector: (row) => row.action, center: true },
];
