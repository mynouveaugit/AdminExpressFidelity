import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const AddDeliveryUser = () => {
  const navigate = useNavigate();
  const { id: partnerId } = useParams(); // 📌 lier au partenaire
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    firstname: "",
    email: "",
    number: "",
    address: "",
    country: "",
    city: "",
    password: "",
    image: null, // photo de profil
    cni: null, // carte nationale
    caution: "",
     nomVehicule: "" // 🔹 véhicule unique

  });

  const [countries, setCountries] = useState([]);

  // 📌 Récupération des pays
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users/country");
        setCountries(res.data.countries);
      } catch (err) {
        console.error("Erreur récupération pays :", err);
      }
    };
    fetchCountries();
  }, []);

  // 📌 Gestion changement champ
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };
  const [vehicules, setVehicules] = useState([]);

  // 📌 Soumission formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });

    try {
      const res = await axios.post(
        `http://localhost:3000/api/partners/${partnerId}/deliveries`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.data.success) {
        alert("Livreur ajouté avec succès ✅");
        navigate(-1);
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
        <h2 className="text-2xl font-bold mb-6">Ajouter un nouveau livreur</h2>

        {/* Informations utilisateur */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Nom
            </label>
            <input
              name="name"
              placeholder="Nom"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Prénom
            </label>
            <input
              name="firstname"
              placeholder="Prénom"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="Email"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Téléphone
            </label>
            <input
              name="number"
              placeholder="Numéro de téléphone"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Adresse
            </label>
            <input
              name="address"
              placeholder="Adresse complète"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Pays
            </label>
            <select
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            >
              <option value="">Sélectionner un pays</option>
              {countries.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Ville
            </label>
            <input
              name="city"
              placeholder="Ville"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Mot de passe
            </label>
            <input
              name="password"
              type="password"
              placeholder="Mot de passe"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
              required
            />
          </div>

          <div className="col-span-2">
            <label className="block text-gray-700 font-semibold mb-2">
              Photo de profil
            </label>
          <input 
  name="profile"    // ✅ pas "image"
  type="file" 
  accept="image/*" 
  onChange={handleChange} 
  className="p-2 border rounded-md" 
  required 
/>

          </div>
        </div>

        {/* Informations livreur */}
        <h3 className="text-xl font-bold mt-6 mb-4">Informations livreur</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Carte nationale d’identité (CNI)
            </label>
          <input 
  name="cni" 
  type="file" 
  accept="image/*" 
  onChange={handleChange} 
  className="p-2 border rounded-md" 
  required 
/>

          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Caution (FCFA)
            </label>
            <input
              name="caution"
              placeholder="Ex: 50000"
              onChange={handleChange}
              className="p-2 border rounded-md w-full"
            
            />
          </div>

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

        <button
          type="submit"
          className="w-full mt-6 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          {loading ? "Enregistrement..." : "Ajouter le livreur"}
        </button>
      </form>
    </div>
  );
};

export default AddDeliveryUser;
