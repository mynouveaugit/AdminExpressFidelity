import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import io from "socket.io-client"; // ✅ 1. Import de socket.io-client

const userContext = createContext();

// ✅ 2. Initialisation de la connexion Socket vers votre backend
const socket = io("http://localhost:3000");

const AuthContext = ({ children }) => {
  const [User, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Vérification au chargement
  useEffect(() => {
    const verifyUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await axios.get("http://localhost:3000/api/auth/verify", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.data.success) {
            setUser(response.data.user);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Erreur lors de la vérification :", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // ✅ 3. NOUVEAU : Écouteur Socket.io pour la déconnexion forcée
  useEffect(() => {
    // Si un utilisateur est connecté, on l'inscrit dans sa "Room" Socket
    if (User && User.id) {
      socket.emit("join", `user_${User.id}`);

      // On écoute le signal de l'administrateur
      const handleForceLogout = (data) => {
        alert(data.message || "Votre compte a été désactivé. Vous allez être déconnecté.");
        logout(); // On vide le localStorage et l'état React
        
        // Note : En passant User à null, votre composant PrivateRoutes
        // va automatiquement renvoyer l'utilisateur vers la page /login !
      };

      socket.on("force_logout", handleForceLogout);

      // Nettoyage de l'écouteur si l'utilisateur change ou se déconnecte
      return () => {
        socket.off("force_logout", handleForceLogout);
      };
    }
  }, [User]); // Ce useEffect s'exécute chaque fois que "User" change


  const login = (user, token) => {
    setUser(user);
    if (token) {
      localStorage.setItem("token", token);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  return (
    <userContext.Provider value={{ User, login, logout, loading }}>
      {children}
    </userContext.Provider>
  );
};

export const useAuth = () => useContext(userContext);

export default AuthContext;