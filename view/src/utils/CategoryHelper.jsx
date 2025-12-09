import axios from "axios";
import { useNavigate } from "react-router-dom";

export const CategoryButtons = ({ _id, onCategoryDeleted }) => {
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette catégorie ?")) return;

    try {
      await axios.delete(`http://localhost:3000/api/products/categories/${_id}`);
      alert("Catégorie supprimée avec succès !");
      if (onCategoryDeleted) onCategoryDeleted();
    } catch (err) {
      console.error("Erreur suppression :", err);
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
        onClick={() => navigate(`/admin-dashboard/category/edit/${_id}`)}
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
  {
    name: "Num",
    selector: (row) => row.sno,
    width: "100px",
  },
  {
    name: "Nom Catégorie",
    selector: (row) => row.name,
    sortable: true,
    width: "70%",
  },
  {
    name: "Action",
    selector: (row) => row.action,
    center: true,
  },
];
