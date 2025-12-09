import React, { useState, useEffect } from "react";
import SummaryCard from "./SummaryCard";
import { FaMapMarkerAlt, FaMoneyBillWave, FaRegTimesCircle } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../context/authContext";
const SellSummary = () => {
  const [ServiceData, setServiceData] = useState({
    totalVoyages: 0,
    totalEffectues: 0,
    budgetEffectue: 0,
  });
  const { User, loading } = useAuth();
  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Token not found");
    
        const config = {
          headers: { Authorization: `Bearer ${token}` },
        };
        const res = await axios.get("http://localhost:3000/api/Service/sellstat", config);
        setServiceData(res.data.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des statistiques de voyage :", error);
      }
    };
    
    fetchServiceData();
  }, []);

  return (
    <div className="p-6 font-outfit bg-sky-100 h-screen">
      <h3 className="text-2xl font-bold">Dashboard Overview</h3>
      {ServiceData ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        <SummaryCard
          icon={<FaMapMarkerAlt />}
          text="Total Voyages Réservés"
          number={ServiceData.totalVoyages}
          color="bg-green-600"
        />
        <SummaryCard
          icon={<FaRegTimesCircle />}
          text="Total Voyages Effectués"
          number={ServiceData.totalEffectues}
          color="bg-red-600"
        />
        <SummaryCard
          icon={<FaMoneyBillWave />}
          text="Budget Effectué"
          number={`${ServiceData.budgetEffectue} FCFA`}
          color="bg-blue-600"
        />
      </div>
      ) : (
        <p>Chargement des données...</p>
      )}
    </div>
  );
};

export default SellSummary;
