import axios from "axios"
import { useEffect, useState } from "react";
import { FaCheckCircle, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom"

export const columns = [
    {
        name:"T. Numero",
        selector:(row)=>row.sno,
         width:"8rem"
    },
    {
        name:"Titre",
        selector:(row)=>row.title,
        width:"16rem"
    },
    {
      name:"Competence",
      selector:(row)=>row.competence,
      width:"15rem"
  },
    {
        name:"Action",
        selector:(row)=>row.action,
        center:"true",
    },
]


export const ServiceButtons = ({ _id, onServiceDelete }) => {
  const navigate = useNavigate();
  const handleDelete = async (id) => {
    const confirm = window.confirm("Voulez-vous vraiment supprimer ce service ?");
    if (confirm) {
      try {
        const response = await axios.delete(
          `http://localhost:3000/api/service/${id}`,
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
          alert("Erreur lors de la suppression du service");
        }
      }
    }
  };
  
  return (
    <div className="flex space-x-3">
    <button
      className={"px-4 py-1 bg-sky-600  text-white"}
      onClick={() => {
        navigate(`/employee-dashboard/service/${_id}`);
      }} >
          Voir Le Service
    </button>
  </div>
  );
};


