import React from "react";
import { useAuth } from "../context/authContext";
import { Navigate, Outlet } from "react-router-dom";
import EmployeeSidebar from "../components/Dashboard/EmployeeSidebar";
import Navbar from '../components/Dashboard/Navbar'
import AdminSummary from "../components/Dashboard/AdminSummary";

const EmployeeDashboard = () => {
  const { User, loading } = useAuth();

  return (
   <div className="flex">

    <EmployeeSidebar/>
     <div className="flex-1 ml-64 bg-gray-100 h-screen">
      <Navbar/>
      <Outlet />

    </div>

  </div>)
};

export default EmployeeDashboard;
