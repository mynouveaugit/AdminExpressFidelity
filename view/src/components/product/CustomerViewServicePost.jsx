import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useAuth } from "../../context/authContext";
import { toast } from "react-toastify";

const CustomerViewServicePost = () => {
  const { id } = useParams(); // Récupération de l'ID depuis l'URL
  const [service, setService] = useState(null); // Stocker les données du service
  const [employee, setEmployee] = useState(); // Stocker les données de l'employé
  const [servicePost, setServicePost] = useState(null); // Stocker les données du servicePost
  const [rating, setRating] = useState(0); // Stocker la note sélectionnée
  const navigate = useNavigate();
  const { User } = useAuth();

  // Charger les données du servicePost et service liés
  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/servicepost/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (response.data.success) {
          setServicePost(response.data.servicePost);
          setService(response.data.servicePost.serviceId);
          setEmployee(response.data.servicePost.userId);
          setRating(response.data.servicePost.note || 0); // Charger la note initiale (0 par défaut)
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
        alert(error.response?.data?.error || "Une erreur est survenue.");
      }
    };

    fetchServiceData();
  }, [id]);

  const handleDeleteServicePost = async () => {
    const confirmDelete = window.confirm("Voulez-vous vraiment supprimer ce service ?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:3000/api/servicepost/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      alert("Service supprimé avec succès !");
      window.history.back(); // Retour à la page précédente
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
      alert(error.response?.data?.error || "Erreur lors de la suppression.");
    }
  };

  // Gestion du clic pour soumettre une note
  const handleSubmitRating = async () => {
    try {
      if (rating < 0 || rating > 5) {
        toast.error("Veuillez sélectionner une note entre 0 et 5.");
        return;
      }

      const response = await axios.put(
        `http://localhost:3000/api/servicepost/${id}/rate`,
        { note: rating },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setServicePost(response.data.updatedServicePost);
         alert("Note mise à jour avec succès !");
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la note :", error);
      toast.error("Erreur lors de la mise à jour de la note. Veuillez réessayer.");
    }
  };

  // Gestion du clic sur l'image d'un employé
  const handleImageClick = (_id) => {
    navigate(`/customer-dashboard/service/user/${_id}`); // Redirige vers une page spécifique à l'utilisateur
  };

  if (!service) {
    return <p className="text-center mt-10 text-gray-600">Chargement des informations du service...</p>;
  }

  return (
    <div className="font-outfit bg-gray-100 w-full min-h-screen p-6 pt-20 ml-10">
      {/* Bouton de retour */}
      <div className="mb-4 flex justify-between items-center ml-20">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-xl text-red-500 hover:text-red-800"
        >
          <FaArrowLeft size={20} className="mr-2" />
          Retour
        </button>
      </div>

      {/* Détails du service */}
      <div className="max-w-4xl mx-auto bg-white p-8 shadow rounded-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">{service.title}</h2>

        <div className="flex flex-col md:flex-row gap-6">
          <div>
            <img
              src={`http://localhost:3000/${service.image}`}
              alt={service.title}
              className="w-full h-auto max-h-64 rounded-md shadow"
            />
          </div>
          <div className="flex-grow">
            <p className="text-gray-700">
              <strong>Référence:</strong> {service.ref}
            </p>
            <p className="text-gray-700">
              <strong>Prix:</strong> {service.price} FCFA
            </p>
            <p className="text-gray-700">
              <strong>Description:</strong> {service.description}
            </p>
            <p className="text-gray-700">
              <strong>Compétence associée:</strong> {service.competenceId?.competence || "Non spécifiée"}
            </p>
            <p className="text-gray-700">
              <strong>Demander Le:</strong> {new Date(servicePost?.createAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start mt-6">
  <label className="text-gray-800 font-medium mb-2">Statut :</label>
  <p className="text-gray-600">
    {servicePost?.terminated ? "Service terminé, Fait Le : " + new Date(servicePost.updateAt).toLocaleDateString("fr-FR") : "Service en cours"}
  </p>
  <p className="text-orange-600">
    {servicePost?.accept=="oui" ? "Service accepté": "Service En cours d'acceptation N'B : le service annulera en cas de non acceptaion"}
  </p>
  {servicePost?.accept!=="oui" ?
  <button
          onClick={handleDeleteServicePost}
          className="mt-6 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-800"
        >
          Annuler le service
        </button>
        :" "

  }
</div>
      </div>
      <div className="max-w-4xl mx-auto mt-8 bg-white p-8 shadow rounded-xl">
  <h3 className="text-2xl font-semibold text-gray-800 mb-4">
    L'Agent traitant la service
  </h3>

  <ul className="space-y-4">
    {employee && (
      <li
        key={employee._id}
        className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg shadow"
      >
        <img
          src={`http://localhost:3000/${employee?.profileImage}` || "https://via.placeholder.com/50"}
          alt={employee?.name || "Employé"}
          className="h-12 w-12 rounded-full object-cover shadow cursor-pointer"
          onClick={() => handleImageClick(employee._id)}
        />
        <div>
          <p className="text-lg font-semibold text-gray-800">{employee?.name}</p>
          <p className="text-sm text-gray-600">
            {employee?.profil || "Position non spécifiée"}
          </p>
        </div>
        <div className="px-4 py-2 ml-auto bg-blue-500 text-white rounded-md hover:bg-blue-700">
          {servicePost?.terminated ? "Service terminé" : "Service non terminé"}
        </div>
      </li>
    )}
  </ul>
</div>

      {/* Section de notation */}
      <div className="max-w-4xl mx-auto mt-8 bg-white p-8 shadow rounded-xl">
        <h3 className="text-2xl font-semibold text-gray-800 mb-4">Noter ce service</h3>

        <div className="flex flex-col space-y-4">
          {/* Sélecteur pour la note */}
          <div>
            <label className="text-gray-800 font-medium">Votre note :</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="mt-2 p-2 border rounded-lg w-32"
            >
              {[0, 1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? "étoile" : "étoiles"}
                </option>
              ))}
            </select>
          </div>



          <button
            onClick={handleSubmitRating}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Mettre à jour la note
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerViewServicePost;
