import React, { useContext, useState } from 'react'
import axios from "axios"
import { useNavigate } from 'react-router-dom';
import {useAuth} from "../context/authContext";

const Login = () => {
  const {login} = useAuth();

const navigate = useNavigate();
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  let identifier = email; // Peut être email ou numéro
  try {
    const response = await axios.post("http://localhost:3000/api/auth/login", { identifier, password });

    if (response.data.success) {
      login(response.data.user, response.data.token); // ✅ Passe aussi le token
      console.log(response.data.user);

      navigate(
        response.data.user.role === "admin"
          ? "/admin-dashboard"
          : response.data.user.role === "manager"
          ? "/manager-dashboard"
          : response.data.user.role === "seller"
          ? "/seller-dashboard"
          : response.data.user.role === "customer"
          ? "/customer-dashboard"
          : response.data.user.role === "delivery"
          ? "/delivery-dashboard"
          : "/"
      );
    }
  } catch (error) {
    if (error.response && !error.response.data.success) {
      setError("Email ou mot de passe incorrect");
    } else {
      setError("Erreur serveur");
    }
  } finally {
    setIsLoading(false);
  }
};


    const [email, setEmail]= useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)

  return (
    <div className='flex flex-col items-center h-screen justify-center bg-gradient-to-b from-[#ef4444] from-50% to-gray-100 to-50% space-y-6'>
        <h2 className='font-outfit text-3xl text-white'>
         Bienenue sur ServicePLATFORM
        </h2>
       <div className='border shadow-lg shadow-[#ef4444] rounded-lg p-10 w-[25rem] bg-white'>
       <h2 className='font-outfit  text-2xl font-bold wb-4 mb-2'>Connexion</h2>
       <a href="/inscription" className='text-[#0c4a6e]'>Je n'ai pas de compte pour client</a>

       {error && <p className='text-[red]'>{error}</p> }
       <form onSubmit={handleSubmit}> 
         <div className='mb-4'>
         <label htmlFor="password" className="font-outfit block mb-2 text-xl font-medium text-gray-900 dark:text-white"> Email
            
            </label>
        <div className="relative mb-6">
           <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
             <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 16">
             <path d="m10.036 8.278 9.258-7.79A1.979 1.979 0 0 0 18 0H2A1.987 1.987 0 0 0 .641.541l9.395 7.737Z"/>
             <path d="M11.241 9.817c-.36.275-.801.425-1.255.427-.428 0-.845-.138-1.187-.395L0 2.6V14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V2.5l-8.759 7.317Z"/>
           </svg>
          </div>
          <input type="text" id="input-group-1" className="font-outfit bg-gray-50 border border-gray-300 text-gray-900 text-xl rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" placeholder="Entrer votre email"
          onChange={(e)=> setEmail(e.target.value)}
          required
          />
        </div>

         </div>

         



       <div className='mb-4'>
        <label htmlFor="website-admin" className=" font-outfit  block mb-2 text-xl font-medium text-gray-900 dark:text-white">Mot de passe</label>
        <div className="flex">
         <span className="inline-flex items-center px-3 text-sm text-gray-900 bg-gray-200 border rounded-e-0 border-gray-300 border-e-0 rounded-s-md dark:bg-gray-600 dark:text-gray-400 dark:border-gray-600">
           <svg className="w-4 h-4 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"   fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 0C4.476 0 0 4.476 0 10s4.476 10 10 10 10-4.476 10-10S15.524 0 10 0zm0 16c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6zm0-8c-1.104 0-2 .896-2 2s.896 2 2 2 2-.896 2-2-.896-2-2-2z"/>
           </svg>
        </span>
        <input type="password" id="website-admin" className=" font-outfit rounded-none rounded-e-lg bg-gray-50 border text-gray-900 focus:ring-blue-500 focus:border-blue-500 block flex-1 min-w-0 w-full text-xl border-gray-300 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" placeholder="Entrer votre mot de passe"
              onChange={(e)=> setPassword(e.target.value)}
           required
        />
     </div>

      </div>

            




            
            <div className='mb-4 flex items-center justify-between'>
                <label className='inLine-flex items-center'>
                    <input type="checkbox" className='form-checkbox'/>
                    <span className='ml-2 text-gray-700'>
                        Me souvenir
                    </span>

                </label>
                <a href="#" className='text-[#0c4a6e]'>Mot de passe oublié</a>

            </div>
            <div className='mb-4'>
            <button type='submit' className='font-outfit text-xl w-full bg-[#ef4444] text-white py-2' disabled={isLoading}>
  {isLoading ? "Connexion en cours..." : "Login"}</button>
      </div>
        </form>
       </div>


    </div>
  )
}

export default Login