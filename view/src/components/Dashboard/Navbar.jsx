import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/authContext';

const Navbar = () => {
    const { User, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({
        name: '',
        profil: '',
        adresse:'',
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
            <div className='flex justify-center items-center bg-sky-800 h-[3.5rem] font-outfit text-white px-5 text-xl'>
                Chargement des données utilisateur...
            </div>
        );
    }

    return (
        <div className='flex justify-between bg-[#450a0a] h-[3.5rem] font-outfit items-center text-white px-5 text-xm z-20'>
            <p className='mx-8'>
                Bienvenue !! {userData.name}
                {userData.role === "employee" &&
                    ` de profil ${userData?.profil}`}
            </p>
            <button
                onClick={handleLogout}
                className='px-4 py-1 bg-[#ef4444] rounded-lg hover:bg-[#fca5a5]'
            >
                Déconnecter
            </button>
        </div>
    );
};

export default Navbar;

