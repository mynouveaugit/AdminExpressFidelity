import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import {useNavigate} from "react-router-dom"
const Inscription = () => {
    const [competences, setCompetences] = useState([]);
    const [formData, setFormData] = useState({
      name: "",
      telephone: "",
      email: "",
      adresse: "",
      password: "",
      role: "",
      image:"",
    });
  
    const navigate = useNavigate();
  
    const handlChange = (e) => {
      const { name, value,files } = e.target;

      if(name==='image'){
        setFormData((prevData)=>({...prevData,[name]:files[0]}))
    }else {
        setFormData((prevData)=>({...prevData,[name]:value}))
    }
    console.log(formData)
    };
  
    const handleCheckboxChange = (e, id) => {
      if (e.target.checked) {
        setSelectedCompetences((prev) => [...prev, id]);
      } else {
        setSelectedCompetences((prev) => prev.filter((competenceId) => competenceId !== id));
      }
    };
  
    const handleSubmit = async (e) => {
      e.preventDefault();
    
      const form = new FormData();
      form.append("name", formData.name);
      form.append("telephone", formData.telephone);
      form.append("email", formData.email);
      form.append("adresse", formData.adresse);
      form.append("password", formData.password);
      form.append("image", formData.image); // Ajout du fichier image

      try {
        const response = await axios.post('http://localhost:3000/api/user/inscription', form);
    
        if (response.data.success) {
          navigate('/login');
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        }
      }
    };
    
    const handleBack = () => {
      window.history.back();
    };
  
    return (
      <div className="bg-sky-100 w-full min-h-screen pt-2 pb-20 p-6 rounded-md font-outfit">
        <button
          onClick={handleBack}
          className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
        >
          <FaArrowLeft size={20} className="mr-2" />
          Retour
        </button>
  
        <form
          action=""
          className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
          onSubmit={handleSubmit}
        >
          <h2 className="text-2xl font-bold mb-6">Inscription chez Service PlatForm</h2>
  
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Formulaire existant */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Nom</label>
              <input
                type="text"
                name="name"
                placeholder="Entre Nom Utilisateur"
                className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
                onChange={handlChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Téléphone</label>
              <input
                type="text"
                name="telephone"
                placeholder="Entre Le Num"
                className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
                onChange={handlChange}
                required
              />
            </div>
            <div>
                    <label className='block text-sm font-medium text-gray-700'>Email</label>
                    <input type='email'
                    name='email'
                    placeholder='Entre eamil'
                    className='mt-1 p-2 block w-full border border-gray-400 rounded-md' onChange={handlChange} required/>
                </div>
                <div>
                    <label className='block text-sm font-medium text-gray-700'>Adresse</label>
                    <input type='text'
                    name='adresse'
                    placeholder='Entre Adresse pour user' className='mt-1 p-2 block w-full border border-gray-400 rounded-md' onChange={handlChange} required/>
             
                         
                </div>
              
                <div>
                    <label className='block text-sm font-medium text-gray-700'>Mot de passe</label>
                    <input type='password'
                    name='password'
                    placeholder='******'
                    onChange={handlChange}
                    className='mt-1 p-2 block w-full border border-gray-400 rounded-md' required/>
                         
                </div>
            
                <div>
                    <label className='block text-sm font-medium text-gray-700'>Telecharger une image</label>
                    <input type='file'
                    name='image'
                    placeholder='Upload Image'
                    className='mt-1 p-2 block w-full border border-gray-400 rounded-md' onChange={handlChange}/>
                         
                </div>
                
          </div>

          <button
            type="submit"
            className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
          >
             S'inscrire
          </button>
        </form>
      </div>
    );
  };
  
export default Inscription