import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/authContext';
import { FaTools } from 'react-icons/fa';

const CustomerNavbar = () => {
    const { User, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({
        name: '',
        profil: '',
        adresse: '',
        role: ''
    });

    useEffect(() => {
        const fetchUserData = async () => {
            if (User) {
                setUserData({
                    name: User?.name || 'Invité',
                    profil: User?.profil || 'N/A',
                    adresse: User?.adresse || 'N/A',
                    role: User?.role || ''
                });
                setLoading(false); // Données chargées
            } else {
                // Si les données utilisateur ne sont pas encore disponibles
                setLoading(false);
            }
        };

        fetchUserData();
    }, [User]);

    const handleLogout = () => {
        logout();
    };

    if (loading) {
        return (
            <div className='flex justify-center items-center w-full bg-sky-800 h-[3.5rem] font-outfit text-white px-5 text-xl fixed top-0 z-50'>
                Chargement des données utilisateur...
            </div>
        );
    }

    return (
        <div className='flex justify-between bg-[#450a0a] h-[3.5rem] font-outfit items-center text-white px-5 text-xl fixed top-0 w-full z-50'>
            <div className='flex items-center space-x-4'>
                <FaTools />
                <span className='font-bold text-2xl'>ServicePlatform</span>
            </div>
            <p className='mx-8'>
        
            </p>
            <button
                onClick={handleLogout}
                className='px-4 text-sm py-1 bg-[#ef4444] rounded-lg hover:bg-[#fca5a5]'
            >
                Déconnecter
            </button>
        </div>
    );
};

export default CustomerNavbar;
