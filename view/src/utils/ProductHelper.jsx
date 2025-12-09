import { useNavigate } from "react-router-dom";
import axios from "axios";

export const columns = [
  { name: "N°", selector: (row) => row.sno, width: "80px" },
  { name: "Nom", selector: (row) => row.name, width: "200px" },
  { name: "Catégorie", selector: (row) => row.category, width: "200px" },
  { name: "Prix", selector: (row) => `${row.price} FCFA`, width: "140px" },
  { name: "Description", selector: (row) => row.description, width: "240px" },
  { name: "Poids", selector: (row) => row.weight, width: "120px" },
  { name: "Vendeur", selector: (row) => row.seller, width: "200px" },
  {
    name: "Action",
    selector: (row) => <ProductButton id={row.action} />,
    center: true,
    width: "280px",
  },
];

export const ProductButton = ({ id }) => {
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce produit ?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert("Produit supprimé avec succès");
      window.location.reload();
    } catch (err) {
      alert("Erreur suppression produit");
      console.error(err);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        className="px-3 py-1 bg-sky-600 text-white rounded"
        onClick={() => navigate(`/admin-dashboard/product/${id}`)}
      >
        Voir
      </button>
      <button
        className="px-3 py-1 bg-green-600 text-white rounded"
        onClick={() => navigate(`/admin-dashboard/update-product/${id}`)}
      >
        Modifier
      </button>
      <button
        className="px-3 py-1 bg-red-600 text-white rounded"
        onClick={handleDelete}
      >
        Supprimer
      </button>
    </div>
  );
};
