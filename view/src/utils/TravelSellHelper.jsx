import axios from "axios"
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/authContext";
import { FaCheckCircle, FaTimes } from "react-icons/fa";

export const fetchcompetences = async ()=>{
  let competences
  try {
    const response = await  axios.get('http://localhost:3000/api/competence',{
      headers:{
        "Authorization":`Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if(response.data.success){

      competences = response.data.competences

    }
  } catch (error) {
    if(error.response && !error.response.data.succes){
      alert(error.response.data.error)
    }
    
  }
  return competences

 };


export const columns = [
    {
        name:"T. Numero",
        selector:(row)=>row.sno,
         width:"6rem"
    },
    {
      name:"Nom",
      selector:(row)=>row.name,
       width:"8rem"
  },
    {
        name:"Departure",
        selector:(row)=>row.departure,
        width:"8rem"
    },
    {
      name:"Destination",
      selector:(row)=>row.destination,
      width:"8rem"
  },
    {
        name:"Action",
        selector:(row)=>row.action,
        center:"true",
    },
]


export const ServiceButtons = ({ _id, onServiceDelete }) => {
  const [User, setUser] = useState(null);
  const navigate = useNavigate();
  const [valide, setValide] = useState(true); // État local pour "valide"
  const [terminated, setTerminated] = useState(true); // État local pour "valide"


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
          } else {
            setUser(null); // Pas authentifié, donc utilisateur null
          }
        } else {
          setUser(null); // Aucun token trouvé
        }
      } catch (error) {
        console.error("Erreur lors de la vérification :", error);
        setUser(null); // Définit l'utilisateur comme null en cas d'erreur
      }
    };

    verifyUser(); // Vérifie l'utilisateur au montage
  }, []);

  // Fonction pour récupérer la valeur de `valide`
  const fetchValideStatus = async (id) => {
    try {
      const response = await axios.get(`http://localhost:3000/api/Service/validate/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.data.success) {
        setValide(response.data.valide);
        //console.log(valide) // Mettre à jour l’état local
      } else {
        console.error(response.data.message);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération de l'état de validation :", error);
    }
  };

  useEffect(() => {
    fetchValideStatus(_id); // Récupérer la valeur initiale de `valide` au montage
  }, [_id]);


  // Fonction pour récupérer la valeur de `terminated`
  const fetchtTermineStatus = async (id) => {
    try {
      const response = await axios.get(`http://localhost:3000/api/Service/term/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.data.success) {
        setTerminated(response.data.terminated);
        console.log("term",terminated) // Mettre à jour l’état local
      } else {
        console.error(response.data.message);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération de l'état de validation :", error);
    }
  };


  useEffect(() => {
    fetchtTermineStatus(_id); // Récupérer la valeur initiale de `valide` au montage
  }, [_id]);

  const handleStatutUpdate = async (id) => {
    const newStatut = "Ce competence  n'est pas possible pour le moment. Nous avons ajusté les options selon la disponibilité (heure, date , nombre de place) à un competence proche de votre sélection. Acceptez-vous ?"
  
    try {
      const response = await axios.put(
        `http://localhost:3000/api/Service/statut/${id}`,
        { statut: newStatut },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
  
      if (response.data.success) {
        alert("Statut mis à jour avec succès !");
      } else {
        alert("Échec de la mise à jour : " + response.data.message);
      }
    } catch (error) {
      if (error.response && error.response.data) {
        alert("Erreur serveur : " + error.response.data.message);
      } else {
        alert("Erreur réseau ou serveur.");
      }
    }
  };
  

  const handleDelete = async (id) => {
    const confirm = window.confirm("Voulez-vous vraiment supprimer ce Service?");
    if (confirm) {
      try {
        const response = await axios.delete(
          `http://localhost:3000/api/Service/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          onServiceDelete(id);
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        } else {
          alert("Erreur lors de la suppression du competence.");
        }
      }
    }
  };


  const onUpdateTermine = async (id) => {
    const confirm = window.confirm("Voulez-vous vraiment indiquer la fin de ce voyage ?");
    if (confirm) {
      try {
        const response = await axios.put(
          `http://localhost:3000/api/Service/term/${id}`, // URL correcte
          {}, // Corps vide car aucune donnée n'est envoyée dans la requête PUT
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`, // En-tête placé correctement
            },
          }
        );
  
        if (response.data.success) {
          alert("Le voyage a été marqué comme terminé avec succès !");
          //alert(response.data.message); // Succès
          fetchtTermineStatus(id); 
        }
      } catch (error) {
        if (error.response) {
          // Gérer les erreurs renvoyées par l'API
          alert(error.response.data.message || "Une erreur est survenue lors de la mise à jour.");
        } else {
          // Gérer les erreurs réseau ou autres
          alert("Erreur réseau ou problème serveur.");
        }
      }
    }
  };
  
  const onPutPlace = async (id) => {
    const place = prompt("Veuillez entrer un numéro de place (max : 100) :");
  
    if (!place) {
      alert("Vous devez entrer une place.");
      return;
    }
  
    const placeNumber = parseInt(place, 10);
    if (isNaN(placeNumber) || placeNumber <= 0 || placeNumber > 100) {
      alert("Veuillez entrer un nombre valide (entre 1 et 100).");
      return;
    }
  
    try {
      const response = await axios.post(
        `http://localhost:3000/api/Service/addplace/${id}`,
        { place: placeNumber },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
  
      if (response.data.success) {
        alert(response.data.message); // Succès
        fetchValideStatus(id); // Mettre à jour l'état après modification
      } else {
        alert(response.data.message); // Message d'erreur renvoyé par l'API
      }
    } catch (error) {
      if (error.response) {
        // Afficher le message d'erreur de l'API
        alert(error.response.data.message || "Erreur lors de l'ajout de la place.");
      } else {
        // Erreur générique (ex. problème de réseau)
        alert("Erreur réseau ou problème serveur.");
      }
    }
  };
  const [Service, setService] = useState(null); // État pour stocker les données du Service

  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/Service/${_id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          setService(response.data.Service);
          console.log(response.data.Service) 
          
          // Adaptez selon la structure de votre réponse API
        }
      } catch (error) {
        if (error.response && error.response.data) {
          alert(error.response.data.message);
        } else {
          alert("Une erreur est survenue lors de la récupération du Service.");
        }
      }
    };

    fetchService();
  }, [_id]);
  
  return (
    <div className="flex space-x-3">
      <button
        className="px-4 py-1 bg-sky-600 text-white"
        onClick={() => navigate(`/sell-dashboard/Service/${_id}`)}
      >
        View
      </button>
      <button
        className={` bg-gray-600 px-4 py-1 text-white ${
          valide || (Service && User && (Service.competenceId?.departure.ville !== User.ville) )? "cursor-not-allowed" : ""
        }`}
        onClick={() =>
          !(valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)) &&
          navigate(`/sell-dashboard/Services/edit/${_id}`)
        }
        disabled={valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)}
      >
        Edit
      </button>
      <button
        className={`px-4 py-1 text-white ${valide?"bg-green-500":"bg-yellow-600"} ${
          valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)
            ? "cursor-not-allowed"
            : " "
        }`}
        onClick={() =>
          !(valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)) &&
          onPutPlace(_id)
        }
        disabled={valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)}
      >
        {valide ? "Ticket Validé§" : "Valider Ticket"}
      </button>
      <button
        className={`px-4 py-1 text-white ${terminated?"bg-green-500":"bg-yellow-600"} ${
          !valide ||terminated || (Service && User && Service.competenceId?.departure.ville !== User.ville)
            ? "cursor-not-allowed"
            : " "
        }`}
        onClick={() =>
          !(terminated ||(Service && User && Service.competenceId?.departure.ville !== User.ville)) &&
          onUpdateTermine(_id)
        }
        disabled={terminated||(Service && User && Service.competenceId?.departure.ville !== User.ville)}
      >
        {terminated?<FaCheckCircle/> : <FaTimes/> }
      </button>
      <button
        className={` bg-red-600 px-4 py-1 text-white ${
          valide || (Service && User && Service.competenceId?.departure.ville !== User.ville) ? "cursor-not-allowed" : ""
        }`}
        onClick={() =>
          !(valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)) &&
          handleDelete(_id)
        }
        disabled={valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)}
      >
        Delete
      </button>
      <button
  className={` ${Service?.statut==="not"?"bg-orange-700":"bg-purple-700"} px-4 py-1 text-white ${
    valide || (Service && User && Service.competenceId?.departure.ville !== User.ville) ? "cursor-not-allowed" : ""
  }`}
  onClick={() =>
    !(valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)) &&
    handleStatutUpdate(_id)
  }
  disabled={valide || (Service && User && Service.competenceId?.departure.ville !== User.ville)}
>
 {Service?.statut=="not"? "Demande":"En attente"}
</button>

    </div>
  );
  
};


