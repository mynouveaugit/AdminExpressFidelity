import axios from "axios"
import { useNavigate } from "react-router-dom"
export const columns = [
    {
        name:"C. Numero",
        selector:(row)=>row.sno,
         width:"6rem"
    },
    {
        name:"Competence",
        selector:(row)=>row.competence,
        width:"15rem"
    },
  {
    name:"Reference",
    selector:(row)=>row.reference,
    width:"8rem"
      },
    {
        name:"Action",
        selector:(row)=>row.action,
        center:"true",
    },
]

export const CompetenceButtons = ({ _id, oncompetencesDelete }) => {
  const navigate = useNavigate();
  const handleDelete = async (id) => {
    const confirm = window.confirm("Voulez-vous vraiment supprimer ce competence ?");
    if (confirm) {
      try {
        const response = await axios.delete(
          `http://localhost:3000/api/competence/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        if (response.data.success) {
          oncompetencesDelete(id);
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

  return (
    <div className="flex space-x-3">
      <button
        className="px-4 py-1 bg-sky-600 text-white"
        onClick={() => navigate(`/admin-dashboard/competence/${_id}`)}
      >
        View
      </button>
      <button
        className="px-4 py-1 bg-green-600 text-white"
        onClick={() => navigate(`/admin-dashboard/competences/edit/${_id}`)}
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

  

