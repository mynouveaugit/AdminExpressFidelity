import React, { useState, useEffect } from "react";
import ServiceCard from "./ServiceCard"; // Nouveau composant importé
import axios from "axios";
import { useAuth } from "../../context/authContext";

const CustomerSummary = () => {
  const { User } = useAuth();
  const [Services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); // Pour la barre de recherche
  const [priceFilter, setPriceFilter] = useState(""); // Pour filtrer par prix
  const [loading, setLoading] = useState(true); // État pour le chargement

  const fetchServices = async () => {
    try {
      setLoading(true); // Activer le chargement
      const response = await axios.get("http://localhost:3000/api/service", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const sortedData = response.data.services.sort((a, b) => b.updateAt - a.updateAt);
      setServices(sortedData); // Services d'origine
      setFilteredServices(sortedData); // Services affichés après filtre/recherche
    } catch (error) {
      console.error("Erreur lors de la récupération des voyages:", error);
    } finally {
      setLoading(false); // Désactiver le chargement
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Filtrage en fonction de la barre de recherche
  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);

    const filtered = Services.filter((service) =>
      service.title.toLowerCase().includes(value)
    );
    setFilteredServices(filtered);
  };

  // Filtrage par fourchette de prix
  const handleFilterByPrice = () => {
    if (!priceFilter) return;

    const price = parseInt(priceFilter, 10);
    const filtered = Services.filter((service) => service.price <= price);
    setFilteredServices(filtered);
  };

  return (
    <div className="font-outfit bg-sky-100 pt-20 pl-[7rem] pr-10 pb-40">
      <h3 className="text-2xl font-bold mb-4">Bienvenue sur ServicePlatform , votre platforme de service à la demande </h3>

      {/* Barre de recherche et filtre */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearch}
          placeholder="Rechercher un service..."
          className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-md"
        />
        <div className="flex items-center gap-4">
          <input
            type="number"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            placeholder="Prix max"
            className="w-full md:w-1/4 px-4 py-2 border border-gray-300 rounded-md"
          />
          <button
            onClick={handleFilterByPrice}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Filtrer
          </button>
        </div>
      </div>

      {/* Liste des services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p>Chargement des services...</p>
        ) : filteredServices.length > 0 ? (
          filteredServices.map((service) => (
            <ServiceCard
              key={service._id}
              id={service._id} // Passer l'ID ici
              image={`http://localhost:3000/${service.image}` || "https://via.placeholder.com/150"}
              title={service.title}
              description={service.description}
              price={service.price}
            />
          ))
        ) : (
          <p>Aucun service ne correspond à vos critères de recherche ou de filtre.</p>
        )}
      </div>
    </div>
  );
};

export default CustomerSummary;
