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

import {
    FaHome,
    FaUserFriends,
    FaConciergeBell,
    FaTasks,
    FaGraduationCap,
    FaCog,
  } from 'react-icons/fa';
import { Outlet } from 'react-router-dom';

const CustomerSidebar = () => {
  return (
    <div className='bg-[#450a0a] text-white h-screen fixed left-0 top-0 w-20 font-outfit z-10'>
      {/* Header Section */}
    
      {/* Navigation Links */}
      <div className="px-2py-10 pt-[5rem]">
        <NavLink
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4  block p-2 rounded text-2xl hover:bg-[#ef4444] mx-4`
          }
          to="/customer-dashboard"
          end
        >
          <FaHome />
        </NavLink>

        <NavLink
          to="/customer-dashboard/servicepost"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4 block p-2 rounded text-2xl hover:bg-[#ef4444] mx-4`
          }
        >
          <FaTasks />
        </NavLink>

        <NavLink
          to="/customer-dashboard/settings"
          className={({ isActive }) =>
            `${isActive ? 'bg-[#ef4444]' : ''} flex items-center space-x-4  block p-2 rounded text-2xl hover:bg-[#ef4444] mx-4`
          }
        >
          <FaCog />
        </NavLink>

      </div>

 
    </div>
    
)}
 
export default CustomerSidebar;
