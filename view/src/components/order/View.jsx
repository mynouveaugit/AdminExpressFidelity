import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlinePrinter, HiOutlineIdentification } from "react-icons/hi2";

const AdminViewOrder = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const order = state?.order;

  if (!order) return <div className="p-20 text-center font-bold text-red-500">❌ Commande non trouvée</div>;

  return (
    <div className="bg-[#f8fafc] min-h-full p-8 font-outfit">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
            <button onClick={() => navigate("/admin-dashboard/commande")} className="flex items-center gap-2 text-gray-500 font-bold hover:text-[#7c3aed]">
                <HiOutlineArrowLeft /> Retour
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl font-bold text-sm hover:bg-gray-50">
                <HiOutlinePrinter /> Imprimer le bon
            </button>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
          {/* Header de la fiche */}
          <div className="bg-[#0f172a] p-10 text-white flex justify-between items-start">
            <div>
                <span className="bg-[#7c3aed] px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest">Fidelity Express</span>
                <h2 className="text-3xl font-extrabold mt-3">Commande N° {order.id_order || order.order_id}</h2>
                <p className="text-gray-400 mt-1">Statut : <span className="text-emerald-400 font-bold">{order.statut}</span></p>
            </div>
            <HiOutlineIdentification size={60} className="text-white/10" />
          </div>

          <div className="p-10">
            {/* Infos Client */}
            <div className="grid grid-cols-2 gap-10 mb-12">
                <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Informations Client</h4>
                    <p className="text-lg font-bold text-[#1e293b]">{order.user.firstname} {order.user.name}</p>
                    <p className="text-gray-500 mt-1">{order.user.address}, {order.user.city}</p>
                </div>
                <div className="text-right">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Destination</h4>
                    <p className="text-lg font-bold text-[#1e293b]">{order.user.country}</p>
                    <p className="text-gray-500 mt-1">Expédition Fidelity Express</p>
                </div>
            </div>

            {/* Table des produits */}
            <div className="border border-gray-100 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-[#f8fafc] border-b border-gray-100">
                        <tr>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Produit</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center">Qté</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right">Prix</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {order.products?.map((prod, i) => (
                            <tr key={i}>
                                <td className="p-4 font-bold text-[#1e293b]">{prod.product_name}</td>
                                <td className="p-4 text-center font-medium text-gray-500">{prod.quantity}</td>
                                <td className="p-4 text-right text-gray-500">{prod.product_price} FCFA</td>
                                <td className="p-4 text-right font-bold text-[#7c3aed]">{prod.total_price} FCFA</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminViewOrder;