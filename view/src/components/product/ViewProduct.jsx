import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';

const ViewProduct = () => {
  const { id } = useParams(); // ID du produit depuis l'URL
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/products/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          setProduct(response.data.product[0]); // ⚡ car ton findById renvoie un tableau MySQL
          console.log('Produit récupéré:', response.data.product[0]);
        }
      } catch (error) {
        const message =
          error.response?.data?.error || 'Erreur lors du chargement du produit.';
        alert(message);
      }
    };

    fetchProduct();
  }, [id]);

  if (!product) {
    return (
      <p className="text-center mt-10 text-gray-600">
        Chargement des informations du produit...
      </p>
    );
  }

  return (
    <div className="font-outfit bg-gray-100 w-full min-h-screen p-6">
      {/* Bouton retour */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-xl text-red-500 hover:text-red-800 mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      {/* Détails produit */}
      <div className="max-w-4xl mx-auto bg-white p-8 shadow rounded-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          {product.nom_produit}
        </h2>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Image si disponible */}
          {product.image && (
            <div>
              <img
                src={product.image}
                alt={product.nom_produit}
                className="w-full h-auto max-h-64 rounded-md shadow"
              />
            </div>
          )}

          {/* Infos principales */}
          <div className="flex-grow">
            <p className="text-gray-700">
              <strong>Catégorie:</strong> {product.category}
            </p>
            <p className="text-gray-700">
              <strong>Prix:</strong> {product.price} FCFA
            </p>
            <p className="text-gray-700">
              <strong>ID Produit:</strong> {product.id}
            </p>
            <p className="text-gray-700">
              <strong>Description:</strong> {product.description}
            </p>
            <p className="text-gray-700">
              <strong>Poids:</strong> {product.poids ? product.poids + ' g' : 'N/A'}
            </p>

            {/* Infos vendeur */}
            <div className="mt-4 p-4 bg-gray-50 rounded-md shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Vendeur</h3>
              <p className="text-gray-700">
                <strong>Nom:</strong> {product.seller_name} {product.seller_firstname}
              </p>
              <p className="text-gray-700">
                <strong>Email:</strong> {product.seller_email}
              </p>
              <p className="text-gray-700">
                <strong>Téléphone:</strong> {product.seller_phone}
              </p>
            </div>
          </div>
        </div>

        {/* Dates supplémentaires */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <label className="text-sm font-medium text-gray-600">Date de création:</label>
            <p className="mt-1 text-gray-800">
              {product.created_at
                ? new Date(product.created_at).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Dernière mise à jour:</label>
            <p className="mt-1 text-gray-800">
              {product.updated_at
                ? new Date(product.updated_at).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProduct;
