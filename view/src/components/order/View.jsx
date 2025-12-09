import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const AdminViewOrder = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="p-6">
        <p>❌ Aucune commande trouvée.</p>
        <button
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate("/admin-dashboard/commandes")}
        >
          Retour
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto bg-white p-8 shadow rounded-xl">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">
        Commande N° {order.order_id}
      </h2>

      {/* Infos client */}
      <div className="space-y-2 text-gray-700 mb-6">
        <p>
          <strong>👤 Client:</strong> {order.user.firstname} {order.user.name}
        </p>
        <p>
          <strong>📍 Adresse:</strong> {order.user.address},{" "}
          {order.address}, {order.address}
        </p>
        <p>
          <strong>📦 Statut:</strong> {order.statut}
        </p>
      </div>

      {/* Produits */}
      <h3 className="text-xl font-semibold mb-4">🛒 Produits commandés</h3>
      <table className="w-full border text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-3 py-2">Produit</th>
            <th className="border px-3 py-2">Quantité</th>
            <th className="border px-3 py-2">Prix unitaire</th>
            <th className="border px-3 py-2">Total</th>
            <th className="border px-3 py-2">Poids</th>
          </tr>
        </thead>
        <tbody>
          {order.products?.map((prod) => (
            <tr key={prod.product_id} className="hover:bg-gray-50">
              <td className="border px-3 py-2">{prod.product_name}</td>
              <td className="border px-3 py-2">{prod.quantity}</td>
              <td className="border px-3 py-2">
                {parseFloat(prod.product_price).toFixed(2)} FCFA
              </td>
              <td className="border px-3 py-2">{prod.total_price} FCFA</td>
              <td className="border px-3 py-2">{prod.total_weight} g</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6">
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate("/admin-dashboard/commande")}
        >
          ⬅️ Retour à la liste
        </button>
      </div>
    </div>
  );
};

export default AdminViewOrder;
