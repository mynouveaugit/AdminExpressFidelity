import React, { useEffect, useState } from 'react';
import { HiOutlineMagnifyingGlass, HiOutlineClipboardDocumentList } from "react-icons/hi2";
import DataTable from 'react-data-table-component';
import axios from 'axios';
import { columns, OrderButtons } from '../../utils/AdminOrderHelper';

const AdminOrderList = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/orders", { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
      const data = res.data.map((order, index) => ({
        id: order.id_order,
        sno: index + 1,
        quantity: order.products?.reduce((sum, p) => sum + (p.quantity || 0), 0) || 0,
        total_price: order.products?.reduce((sum, p) => sum + (p.total_price || 0), 0) + " FCFA",
        user_name: `${order.user.firstname || ""} ${order.user.name || ""}`,
        statut: order.statut,
        action: <OrderButtons order={order} refreshOrders={fetchOrders} />,
      }));
      setOrders(data);
      setFilteredOrders(data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    const result = orders.filter(o => o.user_name.toLowerCase().includes(search.toLowerCase()));
    setFilteredOrders(result);
  }, [search, orders]);

  const customStyles = {
    headRow: { style: { backgroundColor: '#0f172a', minHeight: '56px' } },
    headCells: { style: { color: '#ffffff', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' } },
    rows: { style: { minHeight: '60px', '&:hover': { backgroundColor: '#f8fafc' } } },
  };

  return (
    <div className="p-8 bg-[#f8fafc] min-h-full font-outfit">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1e293b] flex items-center gap-3">
            <HiOutlineClipboardDocumentList className="text-[#7c3aed]"/> Liste des Commandes
          </h1>
        </div>
        <div className="relative w-72">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Rechercher un client..." className="w-full bg-white border-none rounded-xl py-2.5 pl-11 shadow-sm focus:ring-2 focus:ring-[#7c3aed]/20" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
        <DataTable columns={columns} data={filteredOrders} progressPending={loading} pagination customStyles={customStyles} />
      </div>
    </div>
  );
};

export default AdminOrderList;