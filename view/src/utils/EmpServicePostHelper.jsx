import axios from "axios";
import { useEffect, useState } from "react";
import { FaCheckCircle, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export const columns = [
  {
    name: "T. Numero",
    selector: (row) => row.sno,
    width: "4rem",
  },
  {
    name: "Titre",
    selector: (row) => row.title,
    width: "10rem",
  },
  {
    name: "Competence",
    selector: (row) => row.competence,
    width: "8rem",
  },
  {
    name: "Contact - Client",
    selector: (row) => row.phone,
    width: "7rem",
  },
  {
    name: "Date",
    selector: (row) => new Date(row.date).toLocaleDateString("fr-FR"), // Correction ici
    width: "7rem",
  },
  {
    name: "Action",
    selector: (row) => row.action,
    center: true, // Correction ici (boolean au lieu de string)
  },
];

export const ServiceButtons = ({ _id, onServiceDelete }) => {
  const navigate = useNavigate();
  const [servicePost, setServicePost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/servicepost/${_id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (response.data.success) {
          setServicePost(response.data.servicePost);
        }
      } catch (error) {
        alert(error.response?.data?.error || "Une erreur est survenue.");
      } finally {
        setLoading(false);
      }
    };

    fetchServiceData();
  }, [_id]);


  const confirm = async (id) => {
    const isConfirmed = window.confirm("Voulez-vous vraiment confirmer la terminaison de ce service ?");
    if (isConfirmed) {
      try {
        const response = await axios.put(`http://localhost:3000/api/servicepost/${id}`, {}, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (response.data.success) {
          onServiceDelete(id);
        }
      } catch (error) {
        alert(error.response?.data?.error || "Erreur lors de la suppression du service");
      }
    }
  };

  const handleAccept = async (id) => {
    const userResponse = window.confirm("Voulez-vous accepter ce service ?");
    
    const acceptValue = userResponse ? "OUI" : "NON";

    try {
      const response = await axios.put(`http://localhost:3000/api/servicepost/accept/${id}`, 
        { accept: acceptValue },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      alert(response.data.message);

      if (acceptValue === "OUI") {
      


        if (response.data.success) {
          onServiceDelete(id);
        }      }
    } catch (error) {
      alert(error.response?.data?.error || "Erreur lors du traitement de la demande");
    }
  };

  if (loading) {
    return <p>Chargement...</p>;
  }

  if (!servicePost) {
    return <p>Erreur : Données du service introuvables.</p>;
  }

  return (
    <div className="flex space-x-3">
      <button
        className="px-4 py-1 bg-sky-600 text-white"
        onClick={() => navigate(`/employee-dashboard/tache/${_id}`)}
      >
        Voir Tâche
      </button>
      <button
        className={`px-4 py-1 ${servicePost?.terminated ? "bg-green-600" : "bg-red-600"} text-white`}
        onClick={() => confirm(_id)}
        disabled={(servicePost?.accept!=="oui" || servicePost?.terminated)?true:false}
      >
        {servicePost?.terminated ? "Service Terminé  " : "Service en cours"}
      </button>
      <button
        className="px-4 py-1 bg-blue-600 text-white"
        onClick={() => handleAccept(_id)}
        disabled={servicePost?.accept=="oui"?true:false}

      >
        {servicePost?.accept=="oui"? "Accepté ✅" : "Accepter ?"}

      </button>
    </div>
  );
};
