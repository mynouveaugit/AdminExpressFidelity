import React from "react";
import { useNavigate } from "react-router-dom"; // Utiliser pour la navigation

const ServiceCard = ({ id, image, title, description, price }) => {
  const navigate = useNavigate(); // Hook pour naviguer entre les pages

  // Gestion du clic sur l'image
  const handleImageClick = () => {
    navigate(`/customer-dashboard/service/${id}`); // Redirige vers une page basée sur l'ID du service
  };

  return (
    <div className="rounded flex flex-col bg-white shadow-md">
      <img
        src={image}
        alt={title}
        className="h-40 w-full object-cover rounded-t cursor-pointer"
        onClick={handleImageClick} // Appelle la fonction au clic
      />
      <div className="p-4">
        <h4 className="text-lg font-bold">{title}</h4>
        <p className="text-gray-700">{description}</p>
        <div className="mt-3">
          <span className="text-lg font-bold text-green-600">{price} FCFA</span>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
