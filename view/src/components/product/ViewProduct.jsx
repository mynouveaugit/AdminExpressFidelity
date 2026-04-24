import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { HiOutlineArrowLeft, HiOutlineTag, HiOutlineUserCircle, HiOutlineScale } from 'react-icons/hi2';

const ViewProduct = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/products/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        if (response.data.success) setProduct(response.data.product[0]);
      } catch (error) { console.error(error); }
    };
    fetchProduct();
  }, [id]);

  if (!product) return <div className="p-20 text-center animate-pulse text-[#7c3aed]">Chargement...</div>;

  return (
    <div className="bg-[#f8fafc] min-h-screen p-8 font-outfit">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#7c3aed] font-bold mb-8 transition-colors">
        <HiOutlineArrowLeft size={20} /> Retour
      </button>

      <div className="max-w-5xl mx-auto bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
        {/* Partie Image */}
        <div className="md:w-1/3 bg-[#f8fafc] p-10 flex items-center justify-center border-r border-gray-50">
          <img src={product.image || "https://via.placeholder.com/400"} alt={product.nom_produit} className="w-full h-auto rounded-[2rem] shadow-2xl transform hover:scale-105 transition-transform duration-500" />
        </div>

        {/* Partie Détails */}
        <div className="md:w-2/3 p-12">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <span className="bg-purple-100 text-[#7c3aed] px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">{product.category}</span>
                    <h1 className="text-4xl font-extrabold text-[#1e293b] mt-4">{product.nom_produit}</h1>
                </div>
                <div className="text-right text-3xl font-black text-[#7c3aed]">
                    {product.price} <span className="text-sm font-bold">FCFA</span>
                </div>
            </div>

            <p className="text-gray-500 text-lg leading-relaxed mb-10">{product.description || "Aucune description fournie pour ce produit."}</p>

            <div className="grid grid-cols-2 gap-6 mb-10">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                    <HiOutlineScale className="text-gray-400" size={24} />
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Poids</p>
                        <p className="font-bold">{product.poids ? product.poids + ' g' : 'N/A'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                    <HiOutlineTag className="text-gray-400" size={24} />
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">ID Produit</p>
                        <p className="font-bold text-sm">#{product.id}</p>
                    </div>
                </div>
            </div>

            {/* Vendeur Card */}
            <div className="p-6 bg-[#0f172a] rounded-[2rem] text-white flex items-center gap-6">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
                    <HiOutlineUserCircle size={32} className="text-[#7c3aed]" />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Marchand Propriétaire</p>
                    <h3 className="text-xl font-bold">{product.seller_name} {product.seller_firstname}</h3>
                    <p className="text-sm text-gray-400">{product.seller_email} • {product.seller_phone}</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProduct;