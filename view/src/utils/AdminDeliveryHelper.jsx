import React from 'react';


// Colonnes pour DataTable
export const columns = [
  { name: "N°", selector: row => row.sno, width: "4rem" },
  { name: "Partenaire", selector: row => row.partner_name, width: "12rem" },
  { name: "Poids", selector: row => `${row.total_weight} kg`, width: "6rem" },
  { name: "Ville", selector: row => row.client_city, width: "7rem" },
  { name: "Pays", selector: row => row.client_country, width: "7rem" },
  {
    name: "Statut",
    selector: row => row.status,
    cell: row => (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full
        ${row.status === 'livré' ? 'bg-green-100 text-green-800' :
          row.status === 'echec' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'}`}>
        {row.status}
      </span>
    ),
    width: "7rem"
  },
  {
    name: "Action",
    selector: row => row.action,
    center: true
  }
];


// Boutons d'action
export const DeliveryRequestButtons = ({ request }) => {
  return (
    <div className="flex space-x-2">
      <button
        className="px-2 py-1 bg-sky-600 text-white text-xs rounded"
        onClick={() => alert(`Demande ID: ${request.id}`)}
      >
        Détails
      </button>
    </div>
  );
};


// Style pour DataTable
export const customStyles = {
  rows: { style: { fontSize: '14px' } },
  headCells: {
    style: { backgroundColor: '#2563eb', color: 'white', fontSize: '15px' },
  },
  cells: { style: { fontSize: '13px' } },
};
