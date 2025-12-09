import React from "react";
import { useAuth } from "../context/authContext";
import { Navigate, Outlet } from "react-router-dom";
import EmployeeSidebar from "../components/Dashboard/EmployeeSidebar";
import CustomerNavbar from '../components/Dashboard/CustomerNavbar'
import AdminSummary from "../components/Dashboard/AdminSummary";
import CustomerSidebar from "../components/Dashboard/CustomerSidebar";

const CustomerDashboard = () => {
  const { User, loading } = useAuth();

  return (
   <div className="flex">

    <CustomerSidebar/>
     <div className="flex-1  bg-gray-100 h-screen">
      <CustomerNavbar/>
      <Outlet />

    </div>

  </div>)
};

export default CustomerDashboard;
