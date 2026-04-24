import React from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/Dashboard/AdminSidebar";
import Navbar from '../components/Dashboard/Navbar';

const AdminDashboard = () => {
  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <AdminSidebar />
      <div className="flex-1 ml-64 flex flex-col h-screen overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;