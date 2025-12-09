import React from "react";
import { useNavigate } from "react-router-dom"; // Utiliser pour la navigation
import { FaCheckCircle, FaHourglassHalf, FaStar } from "react-icons/fa"; // Icônes pour l'état et les étoiles

const ServiceCardPost = ({ id, image, title, description, price, terminated, note }) => {
  const navigate = useNavigate(); // Hook pour naviguer entre les pages

  // Gestion du clic sur l'image
  const handleImageClick = () => {
    navigate(`/customer-dashboard/servicepost/${id}`); // Redirige vers une page basée sur l'ID du service
  };

  // Fonction pour afficher les étoiles en fonction de la note
  const renderStars = (note) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar key={i} className={i <= note ? "text-yellow-500" : "text-gray-300"} />
      );
    }
    return <div className="flex space-x-1 mt-2">{stars}</div>;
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
        
        {/* Ajout des informations supplémentaires */}
        <div className="flex items-center space-x-2 mt-4">
          {/* Icône basée sur l'état 'terminated' */}
          {terminated ? (
            <FaCheckCircle className="text-green-500 text-xl" title="Confirmé" />
          ) : (
            <FaHourglassHalf className="text-yellow-500 text-xl" title="En attente" />
          )}
          <span className="text-gray-500">
            {terminated ? "Confirmé" : "En attente"}
          </span>
        </div>

        {/* Ajout des étoiles si une note est fournie */}
        {note !== undefined && renderStars(note)}
      </div>
    </div>
  );
};

export default ServiceCardPost;
