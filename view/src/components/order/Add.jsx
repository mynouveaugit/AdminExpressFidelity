import React, { useState, useEffect } from "react";
import axios from "axios";
import { HiOutlineArrowLeft, HiOutlineUser, HiOutlineShoppingBag, HiOutlineTrash, HiOutlinePlus, HiOutlineCheckCircle } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

const AddOrder = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [cart, setCart] = useState([]); // { product_id, name, price, quantite }

  // 📌 Charger les clients (role = customer)
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (res.data.success) {
          const customerUsers = res.data.Users.filter((u) => u.role === "customer");
          setCustomers(customerUsers);
        }
      } catch (err) {
        console.error("Erreur récupération clients:", err);
      }
    };
    fetchCustomers();
  }, []);

  // 📌 Charger les produits
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/products", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (response.data.success) {
          const data = response.data.products.map((product) => ({
            id: product.id,
            name: product.nom_produit,
            price: product.price,
            seller: `${product.seller_name} ${product.seller_firstname}`,
          }));
          setProducts(data);
        }
      } catch (err) {
        console.error("Erreur chargement produits:", err);
      }
    };
    fetchProducts();
  }, []);

  // 📌 Ajouter un produit au panier
  const addToCart = (product) => {
    if (!cart.some((item) => item.product_id === product.id)) {
      setCart([...cart, { product_id: product.id, name: product.name, price: product.price, quantite: 1 }]);
    }
  };

  // 📌 Modifier la quantité
  const updateQuantity = (product_id, quantite) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product_id === product_id ? { ...item, quantite: parseInt(quantite, 10) || 1 } : item
      )
    );
  };

  // 📌 Supprimer un produit du panier
  const removeFromCart = (product_id) => {
    setCart(cart.filter((item) => item.product_id !== product_id));
  };

  // 📌 Soumettre la commande
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) return alert("⚠️ Veuillez sélectionner un client");
    if (cart.length === 0) return alert("⚠️ Veuillez ajouter au moins un produit");

    setLoading(true);
    try {
      const payload = {
        user_id: selectedCustomer,
        products: cart.map((p) => ({ product_id: p.product_id, quantite: p.quantite })),
      };

      const res = await axios.post("http://localhost:3000/api/orders", payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.data.order_id) {
        alert("✅ Commande créée avec succès");
        navigate("/admin-dashboard/commande");
      } else {
        alert(res.data.message || "Erreur lors de la création");
      }
    } catch (err) {
      console.error("Erreur création commande:", err);
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-full p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#7c3aed] font-bold mb-8 transition-colors">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {/* Colonne Gauche : Client et Panier */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <h2 className="text-2xl font-extrabold text-[#1e293b] mb-8 flex items-center gap-3">
                <HiOutlineShoppingBag className="text-[#7c3aed]" /> Nouvelle Expédition
            </h2>
            
            <div className="space-y-2 mb-8">
                <label className="text-sm font-bold text-gray-400 uppercase ml-1">Sélectionner le Client</label>
                <div className="relative">
                    <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select 
                        value={selectedCustomer} 
                        onChange={(e) => setSelectedCustomer(e.target.value)} 
                        className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-[#7c3aed]/20 outline-none appearance-none"
                        required
                    >
                        <option value="">-- Choisir un client --</option>
                        {customers.map((c) => (
                            <option key={c.id} value={c.id}>{c.firstname} {c.name} ({c.email})</option>
                        ))}
                    </select>
                </div>
            </div>

            <h3 className="font-bold text-[#1e293b] mb-4">Articles dans la commande</h3>
            {cart.length === 0 ? (
              <div className="py-12 border-2 border-dashed border-gray-100 rounded-[2rem] text-center text-gray-400">
                Votre panier est vide. Sélectionnez des produits à droite.
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.product_id} className="flex items-center justify-between p-4 bg-[#f8fafc] rounded-2xl border border-gray-50">
                    <div className="flex-1">
                      <p className="font-bold text-[#1e293b]">{item.name}</p>
                      <p className="text-sm text-[#7c3aed] font-bold">{item.price * item.quantite} FCFA</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center bg-white rounded-xl border border-gray-200 p-1">
                        <input
                            type="number"
                            value={item.quantite}
                            min="1"
                            onChange={(e) => updateQuantity(item.product_id, e.target.value)}
                            className="w-12 text-center font-bold text-[#1e293b] outline-none"
                        />
                      </div>
                      <button onClick={() => removeFromCart(item.product_id)} className="p-2 text-red-400 hover:bg-red-50 rounded-xl transition-colors">
                        <HiOutlineTrash size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Colonne Droite : Catalogue */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 h-[650px] flex flex-col">
            <h3 className="font-bold text-[#1e293b] mb-4 px-2">Produits disponibles</h3>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                {products.map((p) => (
                    <div key={p.id} className="p-4 border border-gray-50 bg-[#f8fafc] rounded-2xl hover:border-purple-200 transition-all group">
                        <p className="font-bold text-sm text-[#1e293b]">{p.name}</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold mt-1">Vendeur: {p.seller}</p>
                        <div className="flex justify-between items-center mt-3">
                            <span className="text-[#7c3aed] font-black">{p.price} <span className="text-[10px]">FCFA</span></span>
                            <button 
                                onClick={() => addToCart(p)}
                                className="p-2 bg-white text-[#7c3aed] rounded-lg shadow-sm group-hover:bg-[#7c3aed] group-hover:text-white transition-all"
                            >
                                <HiOutlinePlus size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full mt-6 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
                {loading ? "Traitement..." : <><HiOutlineCheckCircle size={22}/> Valider la Commande</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddOrder;