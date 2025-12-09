
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";



function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      if (onClick) {
        onClick(e.latlng); // renvoie {lat, lng}
      }
    }
  });
  return null; // ce composant n'affiche rien
}



const Add = () => {
const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(null);
  const [partners, setPartners] = useState([]);
useEffect(() => {
  const fetchPartners = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/partners', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      console.log('Partenaires récupérés: ', response.data);
      setPartners(response.data);
    } catch (err) {
      console.error('Erreur récupération partenaires:', err);
    }
  };

  fetchPartners();
}, []);
const [vehicules, setVehicules] = useState([]);

const [formData, setFormData] = useState({
  name: "",
  firstname: "",
  email: "",
  number: "",
  address: "",
  country: "",
  city: "",
  password: "",
  role: "",
  image: null,
  store_name: "",
  caution: "",
  niveau_fiabilite: "",
  partner_id: "",
  nomVehicule: "" // 🔹 véhicule unique
});
useEffect(() => {
  const fetchVehicules = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/partners/vehicules");
      if (response.data.success) {
        setVehicules(response.data.vehicules);
      }
    } catch (err) {
      console.error("Erreur récupération véhicules:", err);
    }
  };

  fetchVehicules();
}, []);


   const [countries, setCountries] = useState([]); // 📌 Liste des pays

    // 📌 Récupération des pays au chargement
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        console.log("Pays récupérés :", res.data);
       setCountries(res.data.countries); // ✅ on ne garde que le tableau
// Assure-toi que ton contrôleur retourne [{id, name}]
      } catch (err) {
        console.error("Erreur récupération pays :", err);
      }
    };
    fetchCountries();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // ... (dans Add.jsx)

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  const data = new FormData();

  // On n'ajoute pas can_pickup et can_receive ici
  Object.keys(formData).forEach(key => {
    if (formData[key] !== null && key !== "can_pickup" && key !== "can_receive") {
      data.append(key, formData[key]);
    }
  });

  // Si role = agency → ajoute position + can_pickup/can_receive
  if (formData.role === "agency") {
    if (position) {
      data.append("latitude", position[0]);
      data.append("longitude", position[1]);
    }
    data.append("can_pickup", formData.can_pickup ? "true" : "false");
    data.append("can_receive", formData.can_receive ? "true" : "false");
  }



  try {
    const res = await axios.post("http://localhost:3000/api/users/add", data, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    if (res.data.success) {
      alert("Utilisateur ajouté avec succès ✅");
      navigate("/admin-dashboard/users");
    } else {
      alert(res.data.error || "Erreur lors de l'ajout");
    }
  } catch (err) {
    console.error("Erreur :", err);
    alert(err.response?.data?.error || "Erreur serveur");
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="bg-sky-100 w-full min-h-screen pt-2 pb-20 p-6 rounded-md font-outfit">
      <button
        onClick={() => window.history.back()}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      <form
        className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Ajouter un Nouveau Utilisateur</h2>

        {/* Champs communs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="name" placeholder="Nom" onChange={handleChange} className="p-2 border rounded-md" required />
          <input name="firstname" placeholder="Prénom" onChange={handleChange} className="p-2 border rounded-md" required />
          <input name="email" type="email" placeholder="Email" onChange={handleChange} className="p-2 border rounded-md" required />
          <input name="number" placeholder="Téléphone" onChange={handleChange} className="p-2 border rounded-md" required />
          <input name="address" placeholder="Adresse" onChange={handleChange} className="p-2 border rounded-md" required />
        <select
            name="country"
            value={formData.country}
            onChange={handleChange}
            className="p-2 border rounded-md"
            required
          >
            <option value="">Sélectionner un pays</option>
            {countries.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <input name="city" placeholder="Ville" onChange={handleChange} className="p-2 border rounded-md" required />
          <input name="password" type="password" placeholder="Mot de passe" onChange={handleChange} className="p-2 border rounded-md" required />

          <select name="role" onChange={handleChange} className="p-2 border rounded-md" required>
            <option value="">Sélectionner le rôle</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="seller">Vendeur</option>
            <option value="customer">Client</option>
            <option value="delivery">Livreur</option>
            <option value="agency">Agence</option>
          </select>

          <input name="image" type="file" accept="image/*" onChange={handleChange} />
        </div>

        {/* Champs spécifiques selon le rôle */}
        {formData.role === "seller" && (
          <div className="mt-4">
            <label>Nom du magasin</label>
            <input name="store_name" placeholder="Nom de la boutique" onChange={handleChange} className="p-2 border rounded-md w-full" />
          </div>
        )}


{formData.role === "delivery" && (
  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
    <input 
      name="cni" 
      type="file" 
      accept="image/*" 
      onChange={handleChange}   // ⚠️ pas handleExtraChange
      className="p-2 border rounded-md" 
      required 
    />
    <input 
      name="caution" 
      placeholder="Caution (FCFA)" 
      onChange={handleChange} 
      className="p-2 border rounded-md" 
   
    />
    <input 
      name="niveau_fiabilite" 
      placeholder="Niveau de fiabilité" 
      onChange={handleChange} 
      className="p-2 border rounded-md" 
    />
      {/* 🔹 Sélection du partenaire */}
    <select
      name="partner_id"
      value={formData.partner_id || ""}
      onChange={handleChange}
      className="p-2 border rounded-md col-span-2"
      required
    >
      <option value="">Sélectionner un partenaire</option>
      {partners.map((p) => (
        <option key={p.id_partner} value={p.id_partner}>
          {p.nom_partner} ({p.type_partner})
        </option>
      ))}
    </select>

    <select
  name="nomVehicule"
  value={formData.nomVehicule}
  onChange={handleChange}
  className="p-2 border rounded-md col-span-2"
  required
>
  <option value="">Sélectionner un véhicule</option>
  {vehicules.map((v) => (
    <option key={v.NomVehicule} value={v.NomVehicule}>
      {v.NomVehicule} (Capacité: {v.capacity}, Volume: {v.min_volume}-{v.max_volume})
    </option>
  ))}
</select>

  </div>
)}

{formData.role === "agency" && (
  <>
  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
    <label>
      <input
        type="checkbox"
        name="can_pickup"
        checked={formData.can_pickup || false}
        onChange={(e) => setFormData(prev => ({ ...prev, can_pickup: e.target.checked }))}
      />
      Peut récupérer (pickup)
    </label>

    <label>
      <input
        type="checkbox"
        name="can_receive"
        checked={formData.can_receive || false}
        onChange={(e) => setFormData(prev => ({ ...prev, can_receive: e.target.checked }))}
      />
      Peut recevoir
    </label>

    <p className="col-span-2 text-gray-500 text-sm">
      Cliquez sur la carte pour définir la position (latitude / longitude).
    </p>
  </div>
    <div className="w-full mt-4">
  <MapContainer
    center={[14.4974, -14.4524]}
    zoom={6}
    style={{ height: "400px", width: "100%", borderRadius: "8px" }}
  >
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

    {/* Gère le clic sur la carte */}
    <MapClickHandler onClick={(latlng) => setPosition([latlng.lat, latlng.lng])} />

    {/* Affiche un marker si une position est choisie */}
    {position && <Marker position={position}></Marker>}
  </MapContainer>
</div>
</>
)}




        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Ajouter Utilisateur"}
        </button>
      </form>
    </div>
  );
};

export default Add;
