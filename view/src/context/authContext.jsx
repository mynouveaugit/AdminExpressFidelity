import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const userContext = createContext();

const AuthContext = ({ children }) => {
  const [User, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Ajout explicite du chargement

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await axios.get("http://localhost:3000/api/auth/verify", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.data.success) {
            setUser(response.data.user); // Définit l'utilisateur si authentifié
            console.log("user ",response.data.user)
          } else {
            setUser(null); // Pas authentifié, donc utilisateur null
          }
        } else {
          setUser(null); // Aucun token trouvé
        }
      } catch (error) {
        console.error("Erreur lors de la vérification :", error);
        setUser(null); // Définit l'utilisateur comme null en cas d'erreur
      } finally {
        setLoading(false); // Arrête le chargement
      }
    };

    verifyUser(); // Vérifie l'utilisateur au montage
  }, []);

 
const login = (user, token) => {
  setUser(user);
  if (token) {
    localStorage.setItem("token", token); // ✅ Stocker le token reçu du backend
  }
};


  const logout = () => {
    setUser(null);
    localStorage.removeItem("token"); // Supprime le token lors de la déconnexion
  };

  return (
    <userContext.Provider value={{ User, login, logout, loading }}>
      {children}
    </userContext.Provider>
  );
};

export const useAuth = () => useContext(userContext);

export default AuthContext;
