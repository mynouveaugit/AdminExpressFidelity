import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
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

    if (!selectedCustomer) {
      return alert("⚠️ Veuillez sélectionner un client");
    }
    if (cart.length === 0) {
      return alert("⚠️ Veuillez ajouter au moins un produit");
    }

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
    <div className="bg-sky-100 w-full min-h-screen pt-2 pb-20 p-6 rounded-md font-outfit">
      <button
        onClick={() => window.history.back()}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      <form
        className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Ajouter une Nouvelle Commande</h2>

        {/* Sélection client */}
        <div className="mb-6">
          <label className="block mb-2 font-semibold">Sélectionner un client</label>
          <select
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            className="p-2 border rounded-md w-full"
            required
          >
            <option value="">-- Choisir un client --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstname} {c.name} ({c.email})
              </option>
            ))}
          </select>
        </div>

        {/* Liste des produits */}
        <h3 className="text-xl font-semibold mb-4">Produits disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {products.map((p) => (
            <div
              key={p.id}
              className="p-4 border rounded-md shadow-md bg-gray-50 flex justify-between items-center"
            >
              <div>
                <p className="font-bold">{p.name}</p>
                <p className="text-sm text-gray-600">Prix : {p.price} FCFA</p>
                <p className="text-sm text-gray-500">Vendeur : {p.seller}</p>
              </div>
              <button
                type="button"
                onClick={() => addToCart(p)}
                className="bg-green-500 hover:bg-green-700 text-white px-3 py-1 rounded-md"
              >
                Ajouter
              </button>
            </div>
          ))}
        </div>

        {/* Panier */}
        <h3 className="text-xl font-semibold mb-4">Panier</h3>
        {cart.length === 0 ? (
          <p className="text-gray-500">Aucun produit sélectionné</p>
        ) : (
          <table className="w-full border-collapse border">
            <thead>
              <tr className="bg-gray-200">
                <th className="border p-2">Produit</th>
                <th className="border p-2">Quantité</th>
                <th className="border p-2">Prix</th>
                <th className="border p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.product_id}>
                  <td className="border p-2">{item.name}</td>
                  <td className="border p-2">
                    <input
                      type="number"
                      value={item.quantite}
                      min="1"
                      onChange={(e) => updateQuantity(item.product_id, e.target.value)}
                      className="w-16 border rounded-md text-center"
                    />
                  </td>
                  <td className="border p-2">{item.price * item.quantite} FCFA</td>
                  <td className="border p-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product_id)}
                      className="bg-red-500 hover:bg-red-700 text-white px-3 py-1 rounded-md"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Bouton submit */}
        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Création en cours..." : "Créer la Commande"}
        </button>
      </form>
    </div>
  );
};

export default AddOrder;
