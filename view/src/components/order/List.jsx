import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import DataTable from 'react-data-table-component';
import axios from 'axios';
import { columns } from '../../utils/AdminOrderHelper';
import { io } from 'socket.io-client';

const AdminOrderList = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // 🔹 Récupérer les commandes
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/orders", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      console.log("📦 Réponse API commandes:", response.data);

      const data = response.data.map((order, index) => {
        const totalQuantity =
          order.products?.reduce((sum, p) => sum + (p.quantity || 0), 0) || 0;
        const totalPrice =
          order.products?.reduce((sum, p) => sum + (p.total_price || 0), 0) || 0;
        const totalWeight =
          order.products?.reduce((sum, p) => sum + (p.total_weight || 0), 0) || 0;

        return {
          id: order.id_order, // ✅ clé principale
          sno: index + 1,
          quantity: totalQuantity,
          total_price: totalPrice+" FCFA",
          total_weight: totalWeight,
          user_name: `${order.user.firstname || ""} ${order.user.name || ""}`,
          statut: order.statut, // ✅ renommé
          user_address: order.user.address,
          city_address: order.user.city,
          country_address: order.user.country,
          products: order.products || [],
          action: (
            <OrderButtons order={order} refreshOrders={fetchOrders} />
          ),
        };
      });

      setOrders(data);
      setFilteredOrders(data);
    } catch (error) {
      console.error("❌ Erreur récupération commandes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // 🔎 Filtre recherche
  useEffect(() => {
    if (search === "") {
      setFilteredOrders(orders);
    } else {
      const result = orders.filter((o) =>
        o.user_name.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredOrders(result);
    }
  }, [search, orders]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">📦 Liste des commandes</h1>
      <DataTable
        columns={columns}
        data={filteredOrders}
        progressPending={loading}
        pagination
        customStyles={customStyles}
        subHeader
        subHeaderComponent={
          <input
            type="text"
            placeholder="🔎 Rechercher client..."
            className="border p-2 rounded w-64"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
      />
    </div>
  );
};



// Styles personnalisés
const customStyles = {
  rows: {
    style: {
      fontSize: '14px',
    },
  },
  headCells: {
    style: {
      backgroundColor: '#ef4444',
      color: 'white',
      fontSize: '15px',
    },
  },
  cells: {
    style: {
      fontSize: '13px',
    },
  },
};

export default AdminOrderList;

// Le bouton sera importé du helper
import { OrderButtons } from '../../utils/AdminOrderHelper';
