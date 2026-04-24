import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from "../../context/authContext";
import { 
  HiOutlineSquares2X2, 
  HiOutlineTruck, 
  HiOutlineMap, 
  HiOutlineGlobeAlt, 
  HiOutlineTag, 
  HiOutlineCog6Tooth, 
  HiOutlineArrowRightOnRectangle, 
  HiOutlineBuildingStorefront,
  HiOutlineArchiveBox,
  HiChevronDown,
  HiChevronRight,
  HiOutlineIdentification
} from "react-icons/hi2";

const AdminSidebar = () => {
  const { User, logout } = useAuth();
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Éléments principaux
  const mainMenuItems = [
    { icon: <HiOutlineSquares2X2 />, label: 'Dashboard', route: '/admin-dashboard' },
    { icon: <HiOutlineArchiveBox />, label: 'Livraison', route: '/admin-dashboard/livraisons' },
    { icon: <HiOutlineBuildingStorefront />, label: 'Vendeurs', route: '/admin-dashboard/seller' },
    { icon: <HiOutlineIdentification />, label: 'Livreurs', route: '/admin-dashboard/delivery' },
    { icon: <HiOutlineTruck />, label: 'Partenaire', route: '/admin-dashboard/partner' },
  ];

  // Sous-onglets pour Configuration
  const configSubItems = [
    { icon: <HiOutlineTag />, label: 'Catégorie', route: '/admin-dashboard/category' },
    { icon: <HiOutlineGlobeAlt />, label: 'Pays', route: '/admin-dashboard/country' },
    { icon: <HiOutlineMap />, label: 'Zones', route: '/admin-dashboard/zone' },
    { icon: <HiOutlineCog6Tooth />, label: 'Paramètres', route: '/admin-dashboard/settings' },
  ];

  return (
    <div className='bg-[#24224A] text-[#FFFFFF] h-screen fixed left-0 top-0 w-64 z-30 border-r border-white/10 flex flex-col' style={{ fontFamily: "'ABeeZee', sans-serif" }}>
      
      {/* En-tête / Logo */}
      <div className='p-6 flex items-center gap-3'>
        <div className="bg-[#C54897] w-8 h-8 rounded-lg flex items-center justify-center text-[#FFFFFF] shadow-sm shadow-[#C54897]/30">
          F
        </div>
        <h3 className='text-xl font-bold tracking-tight'>
          Fidelity<span className="text-[#C54897]">Express</span>
        </h3>
      </div>

      {/* Navigation Principale */}
      <nav className="flex-1 px-4 mt-2 overflow-y-auto custom-scrollbar">
        {mainMenuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.route}
            end={item.route === '/admin-dashboard'}
            className={({ isActive }) =>
              `flex items-center space-x-3 py-3 px-4 mb-1 rounded-xl transition-all duration-200 group ${
                isActive 
                ? 'bg-[#C54897] text-[#FFFFFF] shadow-sm' 
                : 'text-[#FFFFFF]/70 hover:bg-white/10 hover:text-[#FFFFFF]'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[0.95rem]">{item.label}</span>
          </NavLink>
        ))}

        {/* Menu Configuration avec Sous-onglets */}
        <div className="mt-1">
          <button 
            onClick={() => setIsConfigOpen(!isConfigOpen)}
            className={`w-full flex items-center justify-between py-3 px-4 rounded-xl transition-all duration-200 group ${
              isConfigOpen ? 'text-[#FFFFFF] bg-white/10' : 'text-[#FFFFFF]/70 hover:bg-white/10 hover:text-[#FFFFFF]'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className="text-xl"><HiOutlineCog6Tooth /></span>
              <span className="text-[0.95rem]">Configuration</span>
            </div>
            {isConfigOpen ? <HiChevronDown size={18} /> : <HiChevronRight size={18} />}
          </button>

          {/* Affichage conditionnel des sous-onglets */}
          {isConfigOpen && (
            <div className="mt-1 ml-4 border-l border-white/10 pl-2 space-y-1">
              {configSubItems.map((subItem, idx) => (
                <NavLink
                  key={idx}
                  to={subItem.route}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 py-2.5 px-4 rounded-lg transition-all duration-200 ${
                      isActive 
                      ? 'text-[#FFB930] bg-[#FFB930]/10' 
                      : 'text-[#FFFFFF]/50 hover:text-[#FFFFFF]'
                    }`
                  }
                >
                  <span className="text-lg">{subItem.icon}</span>
                  <span className="text-sm">{subItem.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Profil et Déconnexion */}
      <div className="p-4 border-t border-white/10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#7CB888] border border-white/10">
          {User?.name?.charAt(0) || 'U'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm truncate text-[#FFFFFF]">{User?.name || 'Utilisateur'}</p>
          <span className="text-[10px] bg-[#7CB888]/20 text-[#7CB888] px-2 py-0.5 rounded-full tracking-wider inline-block mt-0.5">
            {User?.role || 'Admin'}
          </span>
        </div>
        <button onClick={logout} className="p-2 text-[#FFFFFF]/50 hover:text-[#C54897] hover:bg-[#C54897]/10 rounded-lg transition-colors">
          <HiOutlineArrowRightOnRectangle size={20} />
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;