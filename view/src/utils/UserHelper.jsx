import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";



export const UserButtons = ({ _id,onUserDeleted}) => {
  const [view, setView] = useState(true);
 const handleDelete = async () => {
  if (!window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;

  try {
    await axios.delete(`http://localhost:3000/api/users/${_id}`);
    alert("✅ Utilisateur supprimé avec succès !");
    if (onUserDeleted) onUserDeleted(); // retour à la liste
  } catch (err) {
    console.error("Erreur suppression :", err);

    // Si l'API renvoie un message précis (ex: manager lié)
    if (err.response && err.response.data && err.response.data.error) {
      alert(`❌ Suppression impossible : ${err.response.data.error}`);
    } else {
      alert("Erreur inconnue lors de la suppression.");
    }
  }
};

  const navigate = useNavigate();

  return (
    <div className="flex space-x-3">
      <button
        className={`px-4 py-1 ${view? "bg-sky-600":"bg-orange-600"}  text-white`}
        onClick={() => {
          navigate(`/admin-dashboard/users/${_id}`);
        }}      >
      view user
      </button>

   <button
        className={`px-4 py-1 ${view? "bg-orange-600":"bg-red-600"}  text-white`}
        onClick={() => {
          navigate(`/admin-dashboard/users/edit/${_id}`);
        }}      >
      update user
      </button>

 <button
        className="px-4 py-1 bg-red-600 text-white"
        onClick={handleDelete}
      >
        Delete User
      </button>


    </div>
  );
};


export const columns = [
  {
      name:"Num",
      selector:(row)=>row.sno,
      width:"60px"
  },
  {
      name:"Nom",
      selector:(row)=>row.name,
      sortable:true,
      width:"100px"

  },
    {
    name:"email",
    selector:(row)=>row.email,
    width:"150px"
  
  },
  {
    name:"Téléphone",
    selector:(row)=>row.telephone,
    width:"150px"
  
  },
{
  name:"city",
  selector:(row)=>row.city,
  sortable:true,
  width:"150px"
},
{
  name:"country",
  selector:(row)=>row.country,
  sortable:true,
  width:"150px"
},
{
  name:"address",
  selector:(row)=>row.address,
  sortable:true,
  width:"150px"
},
{
  name:"role",
  selector:(row)=>row.role,
  sortable:true,
  width:"100px"
},

  {
      name:"Action",
      selector:(row)=>row.action,
      center:"true",
  },
]
