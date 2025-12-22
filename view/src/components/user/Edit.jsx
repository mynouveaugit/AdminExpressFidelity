import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      if (onClick) {
        onClick(e.latlng); // renvoie {lat, lng}
      }
    }
  });
  return null;
}
const Edit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);
 const [position, setPosition] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    firstname: "",
    email: "",
    phone_number: "",
    address: "",
    country: "",
    city: "",
    role: "",
    store_name: "",
    caution: "",
    niveau_fiabilite: "",
    image: null,
    can_pickup: false,
    can_receive: false
  });


  // 📌 Charger l’utilisateur existant
useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/users/${id}`);
        if (res.data.success) {
          const u = res.data.user;

          setFormData({
            ...formData,
            ...u,
            can_pickup: u.details?.can_pickup || false,
            can_receive: u.details?.can_receive || false,
          });

          if (u.details?.latitude && u.details?.longitude) {
            setPosition([parseFloat(u.details.latitude), parseFloat(u.details.longitude)]);
          }
        }
      } catch (err) {
        console.error("Erreur chargement utilisateur :", err);
      }
    };
    fetchUser();
    // eslint-disable-next-line
  }, [id]);


  // 📌 Charger les pays
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        setCountries(res.data.countries || []);
      } catch (err) {
        console.error("Erreur récupération pays :", err);
      }
    };
    fetchCountries();
  }, []);
  const [vehicules, setVehicules] = useState([]);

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

  // 📌 Gestion des inputs
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // 📌 Soumission
 // 📌 Soumission
const handleSubmit = async (e) => {

e.preventDefault();
  setLoading(true);

  const data = new FormData();

  Object.keys(formData).forEach((key) => {
    // Ne pas inclure les détails imbriqués ou les champs spécifiques manuellement ici
    if (formData[key] !== null && key !== "can_pickup" && key !== "can_receive" && key !== "details") {
      if (formData[key] !== "") {
        data.append(key, formData[key]);
      }
    }
  });

  // ✅ AJOUT : Position pour Agency ET Delivery
  if (formData.role === "agency" || formData.role === "delivery") {
    if (position) {
      data.append("latitude", position[0]);
      data.append("longitude", position[1]);
    }
  }

  if (formData.role === "agency") {
    data.append("can_pickup", formData.can_pickup ? "true" : "false");
    data.append("can_receive", formData.can_receive ? "true" : "false");
  }



 
  try {
    const res = await axios.put(
      `http://localhost:3000/api/users/update/${id}`,
      data,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    if (res.data.success) {
      alert("Utilisateur modifié avec succès ✅");
      navigate("/admin-dashboard/users");
    } else {
      alert(res.data.error || "Erreur lors de la modification");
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
      {/* Bouton retour */}
      <button
        onClick={() => window.history.back()}
        className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      {/* Formulaire */}
      <form
        className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Modifier Utilisateur</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Nom"
            className="p-2 border rounded-md"
            required
          />
          <input
            name="firstname"
            value={formData.firstname}
            onChange={handleChange}
            placeholder="Prénom"
            className="p-2 border rounded-md"
            required
          />
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            className="p-2 border rounded-md"
            required
          />
          <input
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            placeholder="Téléphone"
            className="p-2 border rounded-md"
            required
          />
          <input
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Adresse"
            className="p-2 border rounded-md"
            required
          />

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

          <input
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Ville"
            className="p-2 border rounded-md"
            required
          />

          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="p-2 border rounded-md"
            required
          >
            <option value="">Sélectionner le rôle</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="seller">Vendeur</option>
            <option value="customer">Client</option>
            <option value="delivery">Livreur</option>
            <option value="agency">Agence</option>
          </select>

          <input
            name="image"
            type="file"
            accept="image/*"
            onChange={handleChange}
          />
        </div>

        {/* Champs spécifiques */}
        {formData.role === "seller" && (
          <div className="mt-4">
            <label>Nom du magasin</label>
            <input
              name="store_name"
              value={formData.store_name}
              onChange={handleChange}
              placeholder="Nom de la boutique"
              className="p-2 border rounded-md w-full"
            />
          </div>
        )}

        {formData.role === "delivery" && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="caution"
              value={formData.details.caution}
              onChange={handleChange}
              placeholder="Caution (FCFA)"
              className="p-2 border rounded-md"
            />
            <input
              name="niveau_fiabilite"
              value={formData.details.niveau_fiabilite}
              onChange={handleChange}
              placeholder="Niveau de fiabilité"
              className="p-2 border rounded-md"
            />

            <select
  name="nomVehicule"
  value={formData.details.nomVehicule || ""}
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
                <input type="checkbox" name="can_pickup" checked={formData.can_pickup} onChange={handleChange} />
                Peut récupérer (pickup)
              </label>

              <label>
                <input type="checkbox" name="can_receive" checked={formData.can_receive} onChange={handleChange} />
                Peut recevoir
              </label>

            </div>
          </>
        )}
{(formData.role === "agency" || formData.role === "delivery") && (
  <>
    <div className="mt-4">
      <p className="text-gray-600 text-sm mb-2 font-semibold">
        📍 {formData.role === "delivery" ? "Zone de départ du livreur" : "Localisation de l'agence"}
      </p>
    </div>
    <div className="w-full mt-4">
      <MapContainer
        center={position || [14.4974, -14.4524]}
        zoom={position ? 15 : 6}
        style={{ height: "350px", width: "100%", borderRadius: "8px", border: "2px solid #bae6fd" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapClickHandler onClick={(latlng) => setPosition([latlng.lat, latlng.lng])} />
        {position && <Marker position={position}></Marker>}
      </MapContainer>
    </div>
  </>
)}

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Modifier Utilisateur"}
        </button>
      </form>
    </div>
  );
};

export default Edit;
