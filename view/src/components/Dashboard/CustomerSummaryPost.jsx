import React, { useState, useEffect } from "react";
import ServiceCardPost from "./ServiceCardPost"; // Nouveau composant importé
import axios from "axios";
import { useAuth } from "../../context/authContext";

const CustomerSummaryPost = () => {
  const { User } = useAuth();
  const [Services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); // Pour la barre de recherche
  const [priceFilter, setPriceFilter] = useState(""); // Pour filtrer par prix
  const [loading, setLoading] = useState(false); // Ajout d'un état de chargement

  const fetchServices = async () => {
    setLoading(true); // Début du chargement
    try {
      const response = await axios.get("http://localhost:3000/api/servicepost", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      // Filtrer les données pour inclure uniquement celles correspondant au demandeur
      const userServices = response.data.servicePosts.filter(
        (servicePost) => servicePost.demandeur._id == User._id
      );
  
      const sortedData = userServices.sort(
        (a, b) => (new Date(b.updateAt) - new Date(a.updateAt))
      );
            setServices(sortedData); // Services d'origine

      console.log(userServices)
      setFilteredServices(sortedData); // Services affichés après filtre/recherche
    } catch (error) {
      console.error("Erreur lors de la récupération des service", error);
    } finally {
      setLoading(false); // Fin du chargement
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
      service.serviceId.title.toLowerCase().includes(value)
    );
    setFilteredServices(filtered);
  };

  // Filtrage par fourchette de prix
  const handleFilterByPrice = () => {
    if (!priceFilter) return;

    const price = parseInt(priceFilter, 10);
    const filtered = Services.filter((service) => service.serviceId.price <= price);
    setFilteredServices(filtered);
  };

  return (
    <div className="font-outfit bg-sky-100 pt-20 pl-[7rem] pr-10 pb-40">
      <h3 className="text-2xl font-bold mb-4">Vos Services Demandé</h3>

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

      {/* Affichage pendant le chargement */}
      {loading ? (
        <div className="text-center">
          <p>Chargement des services...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <ServiceCardPost
                key={service._id}
                id={service._id} // Passer l'ID ici
                image={`http://localhost:3000/${service.serviceId.image}` || "https://via.placeholder.com/150"}
                title={service.serviceId.title}
                description={service.serviceId.description}
                price={service.serviceId.price}
                terminated={service.terminated}
                note={service.note}
              />
            ))
          ) : (
            <p>
              Aucun service ne correspond à vos critères de recherche ou de
              filtre.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerSummaryPost;
