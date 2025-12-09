import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FaBuilding,
  FaCalendarAlt,
  FaCogs,
  FaMoneyBillWave,
  FaPlane,
  FaRoute,
  FaTachometerAlt,
  FaUsers,
  FaInbox,
  FaTools
} from 'react-icons/fa';
import { FaTruck } from 'react-icons/fa';

import {
    FaHome,
    FaUserFriends,
    FaConciergeBell,
    FaTasks,
    FaGraduationCap,
    FaCog,
  } from 'react-icons/fa';
import { Outlet } from 'react-router-dom';

const AdminSidebar = () => {
  return (
    <div className='bg-[#450a0a] text-white h-screen fixed left-0 top-0 w-64 font-outfit  z-20'>
      {/* Header Section */}
      <div className='bg-[#450a0a] h-[3.5rem] flex items-center justify-center'>
        <h3 className='text-2xl text-center font-outfit font-bold flex items-center space-x-2'>
          <FaTools />
          <span>API Test Fidelity</span>
        </h3>
      </div>

      {/* Navigation Links */}
      <div className="px-4">
        <NavLink
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-7 rounded text-xl hover:bg-[#ef4444]`
          }
          to="/admin-dashboard"
          end
        >
          <FaHome />
          <span>Dashboard</span>
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
          to="/admin-dashboard/country"
          end
        >
          <FaHome />
          <span>Pays</span>
        </NavLink>
             <NavLink
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
          to="/admin-dashboard/zone"
          end
        >
          <FaHome />
          <span>Zones</span>
        </NavLink>
        <NavLink
          to="/admin-dashboard/users"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaUserFriends />
          <span>Utilisateur</span>
        </NavLink>
   <NavLink
          to="/admin-dashboard/category"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaConciergeBell />
          <span>Category</span>
        </NavLink>

        <NavLink
          to="/admin-dashboard/product"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaConciergeBell />
          <span>Produits</span>
        </NavLink>

        <NavLink
          to="/admin-dashboard/commande"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaTasks />
          <span>Commandes</span>
        </NavLink>

       
        <NavLink
          to="/admin-dashboard/partner"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaTruck />
          <span>Delivery</span>
        </NavLink>

       

        <NavLink
          to="/admin-dashboard/settings"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaCog />
          <span>Settings</span>
        </NavLink>
      </div>

 
    </div>
    
)}
 
export default AdminSidebar;
