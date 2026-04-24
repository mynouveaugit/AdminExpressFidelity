import React, { useEffect, useState } from "react";
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineShoppingBag, HiOutlineSquares2X2 } from "react-icons/hi2";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import { columns } from "../../utils/ProductHelper";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/products", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (response.data.success) {
        const data = response.data.products.map((p, index) => ({
          _id: p.id,
          sno: index + 1,
          name: p.nom_produit,
          category: p.category,
          price: p.price + " FCFA",
          weight: p.poids ? p.poids + "g" : "N/A",
          seller: `${p.seller_name} ${p.seller_firstname}`,
          action: p.id,
        }));
        setProducts(data);
        setFiltered(data);
      }
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    setFiltered(products.filter(p => 
      p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term) || p.seller.toLowerCase().includes(term)
    ));
  }, [search, products]);

  const customStyles = {
    headRow: { style: { backgroundColor: '#0f172a', minHeight: '56px' } },
    headCells: { style: { color: '#ffffff', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' } },
    rows: { style: { minHeight: '60px', '&:hover': { backgroundColor: '#f8fafc' } } },
  };

  return (
    <div className="p-8 bg-[#f8fafc] min-h-full font-outfit">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#7c3aed] mb-1">
            <HiOutlineSquares2X2 size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Inventaire</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1e293b]">Gestion des Produits</h1>
        </div>
        
        <div className="flex gap-3">
            <Link to="/admin-dashboard/add-commande" className="flex items-center gap-2 px-5 py-3 bg-[#0f172a] text-white font-bold rounded-xl shadow-lg transition-all text-sm">
                <HiOutlineShoppingBag size={20} /> Nouvelle Commande
            </Link>
            <Link to="/admin-dashboard/add-product" className="flex items-center gap-2 px-5 py-3 bg-[#7c3aed] text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:bg-[#6d28d9] transition-all text-sm">
                <HiOutlinePlus size={20} /> Nouveau Produit
            </Link>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="relative w-full max-w-md">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            className="w-full bg-[#f0f5ff] border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-[#7c3aed]/20 outline-none transition-all placeholder-gray-400"
            placeholder="Rechercher un produit, une catégorie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
        <DataTable columns={columns} data={filtered} progressPending={loading} pagination customStyles={customStyles} />
      </div>
    </div>
  );
};

export default ProductList;