
import React, { useEffect } from "react";
import { useAuth } from "../context/authContext";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/Dashboard/AdminSidebar";
import Navbar from '../components/Dashboard/Navbar';
import io from "socket.io-client";
import axios from "axios";

// Connecte au serveur Socket.io
const socket = io("http://localhost:3000"); // 🔁 à adapter si autre port

const AdminDashboard = () => {
  const { User, loading } = useAuth();
useEffect(() => {
  // Connexion Socket.IO
  socket.on("connect", () => {
    console.log("✅ Connecté au serveur socket (ID)", socket.id);
  });

  socket.on("deliveryStatusUpdated", async ({ requestId, newStatus }) => {
    console.log("📦 Événement reçu du socket !");
    console.log("🆔 Request ID :", requestId);
    console.log("📌 Nouveau statut :", newStatus);

    try {
      const res = await axios.get("http://localhost:3000/api/requestpartner");
      const requestData = res.data;
      console.log("📋 Données de la demande :", requestData);
    } catch (err) {
      console.error("❌ Erreur lors de la récupération des infos :", err.message);
    }
  });

  // 🔍 Récupère toutes les notifications au chargement
  const fetchNotifications = async () => {
    try {
      const resAll = await axios.get("http://localhost:3000/api/notifications");
      console.log("📬 Toutes les notifications :", resAll.data);
    } catch (err) {
      console.error("❌ Erreur lors de la récupération des notifications :", err.message);
    }

    try {
      const resOne = await axios.get("http://localhost:3000/api/notifications/d8eed5d3-9248-4e1a-83b2-159e5726cae9");
      console.log("🔔 Notification spécifique :", resOne.data);
    } catch (err) {
      console.error("❌ Erreur lors de la récupération de la notification spécifique :", err.message);
    }



    try {
      const res = await axios.get("http://localhost:3000/api/requestpartner");
      const requestData = res.data;
      console.log("📋 Données de la demande :", requestData);
    } catch (err) {
      console.error("❌ Erreur lors de la récupération des infos :", err.message);
    }
  };

  fetchNotifications();

  return () => {
    socket.off("deliveryStatusUpdated");
  };
}, []);



  return (
    <div className="flex">
      <AdminSidebar />
      <div className="flex-1 ml-64 bg-gray-100 h-screen overflow-y-auto">
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
};

export default AdminDashboard;
