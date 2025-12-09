import React, { useState, useEffect } from "react";
import SummaryCard from "./SummaryCard";
import { FaCheckCircle, FaClock, FaMoneyBillWave, FaStar, FaTrophy } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../context/authContext";

const EmployeeSummary = () => {
      const { User, logout } = useAuth();
  
  const [options, setOptions] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [summaryData, setSummaryData] = useState({
    totalCompletedServices: 0,
    totalOngoingServices: 0,
    totalPrice: 0,
    totalRatings: 0,
    ranking: 0,
  });
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    const userId = User._id; // Récupérer l'ID de l'agent connecté
    if (!token || !userId) {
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
      const [completedRes, ongoingRes, budgetRes, ratingsRes, rankingRes] = await Promise.all([
        axios.get(`http://localhost:3000/api/user/completed-services?month=${month}&year=${year}&userId=${userId}`, { headers }),
        axios.get(`http://localhost:3000/api/user/ongoing-services?month=${month}&year=${year}&userId=${userId}`, { headers }),
        axios.get(`http://localhost:3000/api/user/monthly-budget?month=${month}&year=${year}&userId=${userId}`, { headers }),
        axios.get(`http://localhost:3000/api/user/service-ratings?month=${month}&year=${year}&userId=${userId}`, { headers }),
        axios.get(`http://localhost:3000/api/user/agent-ranking?month=${month}&year=${year}&userId=${userId}`, { headers }),
      ]);

      setSummaryData({
        totalCompletedServices: completedRes.data.count, // ✅ Correction ici
        totalOngoingServices: ongoingRes.data.count, // ✅ Correction ici
        totalPrice: budgetRes.data.totalBudget, // ✅ Correction ici
        totalRatings: ratingsRes.data.totalRating, // ✅ Correction ici
        ranking: rankingRes.data.agentRank ?? "Non classé", // ✅ Gérer null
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
    generateMonths();
  }, [selectedDate]);

  if (!isAuthenticated) {
    return <div className="p-6 font-outfit bg-red-100 h-screen text-center text-xl font-bold text-red-600">⚠️ Accès refusé : Veuillez vous connecter.</div>;
  }

  return (
    <div className="p-6 font-outfit bg-sky-100 h-screen">
      <h3 className="text-2xl font-bold">Tableau de bord Agent</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        <SummaryCard icon={<FaCheckCircle />} text="Services Réalisés" number={summaryData.totalCompletedServices} color="bg-sky-800" />
        <SummaryCard icon={<FaClock />} text="Services en cours" number={summaryData.totalOngoingServices} color="bg-yellow-600" />
        <SummaryCard icon={<FaMoneyBillWave />} text="Budget/Mois" number={`${summaryData.totalPrice} FCFA`} color="bg-red-600" />
        <SummaryCard icon={<FaStar />} text="Notes de vos services" number={summaryData.totalRatings} color="bg-orange-800" />
        <SummaryCard icon={<FaTrophy />} text="Classement" number={summaryData.ranking} color="bg-green-800" />
      </div>

      <div className="mt-6 flex gap-4">
        <select
          className="mt-2 p-2 border rounded w-full bg-[#450a0a] text-white"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default EmployeeSummary;
