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
  FaTools,
  FaInbox
} from 'react-icons/fa';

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
    <div className='bg-[#450a0a] text-white h-screen fixed left-0 top-0 w-64 font-outfit z-20'>
      {/* Header Section */}
      <div className='bg-[#450a0a] h-[3.5rem] flex items-center justify-center'>
        <h3 className='text-2xl text-center font-outfit font-bold flex items-center space-x-2'>
          <FaTools />
          <span>ServicePlatform</span>
        </h3>
      </div>

      {/* Navigation Links */}
      <div className="px-4">
        <NavLink
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-7 rounded text-xl hover:bg-[#ef4444]`
          }
          to="/employee-dashboard"
          end
        >
          <FaHome />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/employee-dashboard/service"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaConciergeBell />
          <span>Services</span>
        </NavLink>

        <NavLink
          to="/employee-dashboard/servicepost"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-[#ef4444]`
          }
        >
          <FaTasks />
          <span>Taches</span>
        </NavLink>



        <NavLink
          to="/employee-dashboard/settings"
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
