
import React from 'react'
import { useAuth } from '../context/authContext';
import Navbar from '../components/Dashboard/Navbar';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/Dashboard/AdminSidebar';
import SellSidebar from '../components/Dashboard/SellSidebar';
import ServiceSellList from '../components/SellService/ServiceSellList';


const SellDashboard = () => {
 
    const { User, loading } = useAuth();

    return (
     <div className="flex">
  
      <SellSidebar/>
       <div className="flex-1 ml-64 bg-gray-100 h-screen">
        <Navbar/>
        <Outlet />
      </div>
  
    </div>)  
}

export default SellDashboard




