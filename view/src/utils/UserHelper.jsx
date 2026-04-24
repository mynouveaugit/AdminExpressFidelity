import axios from "axios";
import { useNavigate } from "react-router-dom";
import { HiOutlineEye, HiOutlinePencilSquare, HiOutlineTrash, HiOutlineLockClosed, HiOutlineLockOpen } from 'react-icons/hi2';

export const UserButtons = ({ _id, status, onUserUpdated }) => {
  const navigate = useNavigate();

  // Fonction pour supprimer définitivement
  const handleDelete = async () => {
    if (!window.confirm("🚨 ATTENTION : Voulez-vous VRAIMENT supprimer définitivement cet utilisateur ? (La désactivation est recommandée)")) return;
    try {
      await axios.delete(`http://localhost:3000/api/users/${_id}`);
      alert("✅ Utilisateur supprimé avec succès !");
      if (onUserUpdated) onUserUpdated(); 
    } catch (err) {
      alert(`❌ Suppression impossible : ${err.response?.data?.error || "Erreur"}`);
    }
  };

  // ✅ NOUVELLE FONCTION : Basculer le statut (Activer/Désactiver)
  const handleToggleStatus = async () => {
    const action = status === 'active' ? 'désactiver' : 'activer';
    if (!window.confirm(`Voulez-vous ${action} le compte de cet utilisateur ?`)) return;

    try {
      await axios.put(`http://localhost:3000/api/users/toggle-status/${_id}`);
      alert(`✅ Compte ${action === 'désactiver' ? 'désactivé' : 'activé'} avec succès !`);
      if (onUserUpdated) onUserUpdated(); // Rafraîchit la liste
    } catch (err) {
      alert("❌ Erreur lors de la modification du statut.");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button onClick={() => navigate(`/admin-dashboard/users/${_id}`)} className="p-2 bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg transition-colors" title="Voir profil">
        <HiOutlineEye size={18} />
      </button>

      <button onClick={() => navigate(`/admin-dashboard/users/edit/${_id}`)} className="p-2 bg-purple-50 text-purple-500 hover:bg-purple-500 hover:text-white rounded-lg transition-colors" title="Modifier">
        <HiOutlinePencilSquare size={18} />
      </button>

      {/* ✅ LE NOUVEAU BOUTON DÉSACTIVER / ACTIVER */}
      <button 
        onClick={handleToggleStatus} 
        className={`p-2 rounded-lg transition-colors ${status === 'active' ? 'bg-amber-50 text-amber-500 hover:bg-amber-500 hover:text-white' : 'bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white'}`}
        title={status === 'active' ? "Désactiver le compte" : "Réactiver le compte"}
      >
        {status === 'active' ? <HiOutlineLockClosed size={18} /> : <HiOutlineLockOpen size={18} />}
      </button>

      <button onClick={handleDelete} className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors" title="Supprimer (Dangereux)">
        <HiOutlineTrash size={18} />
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
