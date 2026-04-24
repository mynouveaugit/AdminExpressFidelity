import React from 'react';
import { useAuth } from '../../context/authContext';
import { HiOutlineBell, HiOutlineQuestionMarkCircle, HiOutlineMagnifyingGlass } from "react-icons/hi2";

const Navbar = () => {
    const { User } = useAuth();
    const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
        <div className='flex justify-between items-center bg-[#24224A] h-16 sticky top-0 border-b border-white/10 px-8 z-20' style={{ fontFamily: "'ABeeZee', sans-serif" }}>
            {/* Search Bar */}
            <div className="relative w-96">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#FFFFFF]/70">
                    <HiOutlineMagnifyingGlass size={18} />
                </span>
                <input 
                    type="text" 
                    placeholder="Rechercher une commande, un client..."
                    className="w-full bg-white/5 border-none rounded-xl py-2 pl-10 pr-4 text-sm text-[#FFFFFF] placeholder-[#FFFFFF]/50 focus:ring-2 focus:ring-[#C54897]/50 outline-none transition-all"
                />
            </div>

            <div className='flex items-center gap-6'>
                {/* Icons */}
                <div className="flex items-center gap-3 text-[#FFFFFF]">
                    <button className="p-2 hover:bg-white/10 hover:text-[#C54897] rounded-full transition-colors relative">
                        <HiOutlineBell size={22} />
                        {/* Point de notification magenta avec bordure couleur fond */}
                        <span className="absolute top-2 right-2 w-2 h-2 bg-[#C54897] rounded-full border-2 border-[#24224A]"></span>
                    </button>
                    <button className="p-2 hover:bg-white/10 hover:text-[#7CB888] rounded-full transition-colors">
                        <HiOutlineQuestionMarkCircle size={22} />
                    </button>
                </div>

                {/* Date Badge - Utilisant la couleur Jaune/Or */}
                <div className="bg-[#FFB930]/10 text-[#FFB930] px-4 py-1.5 rounded-xl text-sm flex items-center gap-2 border border-[#FFB930]/20">
                    <span className="w-2 h-2 bg-[#FFB930] rounded-full animate-pulse"></span>
                    {today}
                </div>
            </div>
        </div>
    );
};

export default Navbar;