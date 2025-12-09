import React, { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import { columns } from "../../utils/ProductHelper";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/products", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.data.success) {
        const data = response.data.products.map((product, index) => ({
          _id: product.id,
          sno: index + 1,
          name: product.nom_produit, // ✅ correspond à ton champ SQL
          category: product.category,
          price: product.price,
          description: product.description,
          weight: product.poids || "N/A",
          seller: `${product.seller_name} ${product.seller_firstname}`, // ✅ vendeur
          action: product.id, // on passera l’id dans les boutons
        }));

        // Trier du plus récent au plus ancien
        const sorted = data.sort((a, b) => b.sno - a.sno);
        setProducts(sorted);
        setFiltered(sorted);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des produits", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    const filteredData = products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.seller.toLowerCase().includes(term)
    );
    setFiltered(filteredData);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="font-outfit p-5 relative z-[1]">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Gestion des Produits</h3>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-5">
        <div className="relative w-[60%] md:w-auto">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 md:text-[16px] border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none hover:border-slate-700 shadow-sm focus:shadow text-[12px]"
            placeholder="Recherche nom, catégorie ou vendeur"
            onChange={handleSearch}
          />
        </div>
           <Link
          to="/admin-dashboard/add-commande"
          className="shadow-md text-xl px-4 py-2 bg-[green] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouveau Commande
        </Link>
        <Link
          to="/admin-dashboard/add-product"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouveau Produit
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center">Chargement...</div>
      ) : (
        <div className="w-full">
          <DataTable
            columns={columns}
            data={filtered}
            customStyles={customStyles}
            pagination
          />
        </div>
      )}
    </div>
  );
};

const customStyles = {
  rows: {
    style: { fontSize: "18px" },
  },
  headCells: {
    style: {
      backgroundColor: "#ef4444",
      fontSize: "17px",
      color: "white",
    },
  },
  cells: {
    style: { fontSize: "16px" },
  },
};

export default ProductList;
