import axios from "axios"
import { useNavigate } from "react-router-dom"

export const columns = [
    {
        name:"D. Numero",
        selector:(row)=>row.sno,
         width:"10rem"
    },
    {
        name:"Nom du Departement",
        selector:(row)=>row.name,
        sortable:true,
        width:"10rem"
    },
    {
      name:"Ville",
      selector:(row)=>row.ville,
      sortable:true,
      width:"20rem"
  },
    {
        name:"Action",
        selector:(row)=>row.action,
        center:"true",
    },
]

export const DepartementButtons = ({ _id, onDepartementDelete }) => {
    const navigate = useNavigate();
  
    const handleDelete = async (id) => {
      const confirm = window.confirm("Voulez-vous vraiment supprimer ce département ?");
      if (confirm) {
        try {
          const response = await axios.delete(
            `http://localhost:3000/api/departement/${id}`,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`,
              },
            }
          );
  
          if (response.data.success) {
            // Supprime le département de la liste
            onDepartementDelete(id);
          }
        } catch (error) {
          if (error.response && !error.response.data.success) {
            alert(error.response.data.error);
          } else {
            alert("Erreur lors de la suppression du département.");
          }
        }
      }
    };
  
    return (
      <div className="flex space-x-3">
        <button
          className="px-4 py-1 bg-sky-600 text-white"
          onClick={() => navigate(`/admin-dashboard/departement/${_id}`)}
        >
          Edit
        </button>
        <button
          className="px-4 py-1 bg-red-600 text-white"
          onClick={() => handleDelete(_id)}
        >
          Delete
        </button>
      </div>
    );
  };
  

