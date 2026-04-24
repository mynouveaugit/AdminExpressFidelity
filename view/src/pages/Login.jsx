import React, { useState } from 'react';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/authContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    let identifier = email;
    try {
      const response = await axios.post("http://localhost:3000/api/auth/login", { identifier, password });

      if (response.data.success) {
        login(response.data.user, response.data.token);
        navigate(
          response.data.user.role === "admin" ? "/admin-dashboard" :
          response.data.user.role === "manager" ? "/manager-dashboard" :
          response.data.user.role === "seller" ? "/seller-dashboard" :
          response.data.user.role === "customer" ? "/customer-dashboard" :
          response.data.user.role === "delivery" ? "/delivery-dashboard" : "/"
        );
      }
    } catch (error) {
      setError("Identifiants incorrects. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a3a] flex items-center justify-center p-4 font-outfit">
      {/* Carte Blanche Arrondie */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 w-full max-w-[480px] flex flex-col items-center">
        
        {/* Logo Section */}
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-[#7c3aed] w-10 h-10 rounded-lg flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">F</span>
          </div>
          <h1 className="text-[#1a1a3a] text-2xl font-bold tracking-tight">Fidelity Express</h1>
        </div>

        {/* Header Text */}
        <h2 className="text-[#1a1a3a] text-4xl font-extrabold mb-2">Bon retour</h2>
        <p className="text-[#64748b] text-center mb-8 font-medium">
          Accédez à votre console de livraison.
        </p>

        {error && <p className="text-red-500 mb-4 text-sm font-bold">{error}</p>}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="w-full space-y-6">
          
          {/* Email Field */}
          <div className="space-y-2">
            <label className="text-[#64748b] text-sm font-semibold ml-1">Adresse Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-[#94a3b8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                type="text"
                className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 pl-12 pr-4 text-[#1a1a3a] focus:ring-2 focus:ring-[#7c3aed] outline-none transition-all placeholder-[#94a3b8]"
                placeholder="Gana90@example.com"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[#64748b] text-sm font-semibold">Mot de Passe</label>
              <a href="#" className="text-[#7c3aed] text-sm font-bold hover:underline">Oublié ?</a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-[#94a3b8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type="password"
                className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 pl-12 pr-12 text-[#1a1a3a] focus:ring-2 focus:ring-[#7c3aed] outline-none transition-all placeholder-[#94a3b8]"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer">
                <svg className="h-5 w-5 text-[#94a3b8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-200 transition-all transform active:scale-[0.98]"
          >
            {isLoading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-10 text-sm font-medium">
          <span className="text-[#94a3b8]">Pas encore de compte ? </span>
          <a href="/inscription" className="text-[#7c3aed] font-bold hover:underline">S'inscrire</a>
        </div>
      </div>
    </div>
  );
};

export default Login;