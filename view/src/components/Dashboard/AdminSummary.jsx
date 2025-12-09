import React, { useState, useEffect } from "react";
import SummaryCard from "./SummaryCard";
import { FaUsers, FaBuilding, FaMoneyBillWave, FaChartLine, FaClock, FaMapMarkerAlt, FaIdBadge, FaTrophy, FaStar } from "react-icons/fa";
import axios from "axios";

const AdminSummary = () => {
  const [options, setOptions] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [summaryData, setSummaryData] = useState({
    totalUsers: 0,
    totalServices: 0,
    totalPrice: 0,
  });

  const [data, setData] = useState({
    totalServicesPlanned: 0,
    totalServicesInProgress: 0,
    popularService: "Aucune donnée",
    topClient: "Aucune donnée",
    topAgent: "Aucune donnée",
    bestRatedAgent: "Aucune donnée",
  });

  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Utilisateur non authentifié");
      setIsAuthenticated(false);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    const currentDate = new Date();
    const defaultMonth = String(currentDate.getMonth() + 1).padStart(2, "0");
    const defaultYear = currentDate.getFullYear();
    const [year, month] = selectedDate ? selectedDate.split("-") : [defaultYear, defaultMonth];
  

    try {
      const [usersRes, servicesRes, priceRes, plannedRes, inProgressRes, popularRes, clientRes, agentRes,bestRatedAgent] = await Promise.all([
        axios.get("http://localhost:3000/api/user/total-users", { headers }),
        axios.get("http://localhost:3000/api/user/total-services", { headers }),
        axios.get(`http://localhost:3000/api/user/total-price-month?month=${month}&year=${year}`, { headers }),
        axios.get(`http://localhost:3000/api/user/total-services-planned?month=${month}&year=${year}`, { headers }),
        axios.get(`http://localhost:3000/api/user/total-services-in-progress?month=${month}&year=${year}`, { headers }),
        axios.get(`http://localhost:3000/api/user/popular-service?month=${month}&year=${year}`, { headers }),
        axios.get(`http://localhost:3000/api/user/top-client?month=${month}&year=${year}`, { headers }),
        axios.get(`http://localhost:3000/api/user/top-agent?month=${month}&year=${year}`, { headers }),
        axios.get(`http://localhost:3000/api/user/best-rated-agent?month=${month}&year=${year}`, { headers }),
   
      ]);

      setData({
        totalServicesPlanned: plannedRes.data.totalServices,
        totalServicesInProgress: inProgressRes.data.totalServices,
        popularService: popularRes.data.popularService.serviceName,
        topClient: clientRes.data.topClient,
        topAgent: agentRes.data.topAgent,
        bestRatedAgent:bestRatedAgent.data.bestNote
      });
    

      setSummaryData({
        totalUsers: usersRes.data.totalUsers,
        totalServices: servicesRes.data.totalServices,
        totalPrice: priceRes.data.totalPrice,
      });
    } catch (err) {
      console.error("Erreur lors de la récupération des données du résumé :", err);
      if (err.response?.status === 401) {
        setIsAuthenticated(false);
      }
    }
  };

  

  const generateMonths = () => {
    const startDate = new Date(2024, 8); // Septembre 2024
    const currentDate = new Date();
    const months = [];
    const formatter = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

    while (startDate <= currentDate) {
      const value = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}`;
      months.push({ value, label: formatter.format(startDate) });
      startDate.setMonth(startDate.getMonth() + 1);
    }

    setOptions(months.reverse());
    };

  useEffect(() => {
    fetchData();

    console.log(data)
    generateMonths();
  }, [selectedDate]);


  if (!isAuthenticated) {
    return <div className="p-6 font-outfit bg-red-100 h-screen text-center text-xl font-bold text-red-600">⚠️ Accès refusé : Veuillez vous connecter.</div>;
  }

  return (
    <div className="p-6 font-outfit bg-sky-100 h-screen">
      <h3 className="text-2xl font-bold">Dashboard des Services</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        <SummaryCard icon={<FaUsers />} text="Total Utilisateurs" number={summaryData.totalUsers} color="bg-sky-800" />
        <SummaryCard icon={<FaBuilding />} text="Total Services" number={summaryData.totalServices} color="bg-yellow-600" />
        <SummaryCard icon={<FaMoneyBillWave />} text="Budget/Mois" number={`${summaryData.totalPrice} FCFA`} color="bg-red-600" />
      </div>
      <div className="mt-12">
        <h4 className="text-center text-2xl font-bold">Détails Services du mois</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <SummaryCard icon={<FaChartLine />} text="Services Réalisés" number={data.totalServicesPlanned} color="bg-sky-600" />
          <SummaryCard icon={<FaClock />} text="Services en cours" number={data.totalServicesInProgress} color="bg-gray-600" />
          <SummaryCard icon={<FaMapMarkerAlt />} text="Service Populaire" number={data.popularService} color="bg-red-600" />
          <SummaryCard icon={<FaIdBadge />} text="Top Client" number={data.topClient?.name || "Aucune donnée"} color="bg-gray-600" />
<SummaryCard icon={<FaTrophy />} text="Top Agent" number={data.topAgent?.name || "Aucune donnée"} color="bg-orange-600" />
<SummaryCard icon={<FaStar />} text="Meillere Note" number={data.bestRatedAgent?.name || "Aucune donnée"} color="bg-green-600" />


 </div>
      </div>
      <div className="mt-6 flex gap-4">
      <select
  className="mt-2 p-2 border rounded w-full bg-[#450a0a] text-white"
  value={selectedDate}
  onChange={(e) => {
    console.log("Date sélectionnée :", e.target.value);
    setSelectedDate(e.target.value);
  }}
>
  {options.map((option) => (
    <option key={option.value} value={option.value}>{option.label}</option>
  ))}
</select>

      </div>
    </div>
  );
};

export default AdminSummary;
