import React from 'react'
import { NavLink } from 'react-router-dom'
import {FaBuilding, FaCalendarAlt, FaCogs, FaMoneyBillWave, FaPlane, FaRoute, FaTachometerAlt, FaUsers} from 'react-icons/fa'
import { Outlet } from 'react-router-dom';
const SellSidebar = () => {
  return (
    <div className='bg-[#0f172a] text-white h-screen h-screen fixed left-0 top-0 bottom-0 space-y-z w-64 font-outfit '>
        <div className='bg-sky-800 h-[3.5rem] flex items-center justify-center'>
            <h3 className='text-2xl text-center font-outfit font-bold'>
                VoyagesDATA
            </h3>
        </div>
        <div className='px-4'>
           <NavLink to="/sell-dashboard" className={({isActive})=>`${isActive?"bg-sky-600":" "} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-sky-600 `} end> 
            <FaTachometerAlt/>
                <span>Dashboard</span>
            </NavLink>
            <NavLink to="/sell-dashboard/Services" className={({isActive})=>`${isActive?"bg-sky-600":" "} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-sky-600 `} end> 
                <FaPlane/>
                <span>Voyage</span>
            </NavLink>

            <NavLink to="/sell-dashboard/settings"  className={({isActive})=>`${isActive?"bg-sky-600":" "} flex items-center space-x-4 block py-2.5 px-4 mt-2 rounded text-xl hover:bg-sky-600 `}>
                <FaCogs/>
                <span>Settings</span>
            </NavLink>

        </div>


    </div>
  )
}

export default SellSidebar