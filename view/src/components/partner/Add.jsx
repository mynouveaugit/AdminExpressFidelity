import React, { useState } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const AddPartner = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(""); // ✅ user selectionné

  // Champs communs
  const [nomPartner, setNomPartner] = useState("");
  const [typePartner, setTypePartner] = useState("");


  const [createRequestTask, setCreateRequestTask] = useState("");
  const [fetchRequestTask, setFetchRequestTask] = useState("");
  const [getOrderRequest, setGetOrderRequest] = useState("");
  const [tarifRequest, setTarifRequest] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [requeteWebhook, setRequeteWebhook] = useState("");
  const [token, setToken] = useState("");

  const [nomStructure, setNomStructure] = useState("");
  const [adresseStructure, setAdresseStructure] = useState("");
  const [contactStructure, setContactStructure] = useState("");
  const [numeroImmatricule, setNumeroImmatricule] = useState("");

  const [cniFile, setCniFile] = useState(null);
  const [caution, setCaution] = useState("");
  const [niveauFiabilite, setNiveauFiabilite] = useState("");

  // ✅ Stocker les users
  const [users, setUsers] = useState([]);
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nomPartner || !typePartner) {
      return alert("⚠️ Veuillez remplir le nom du partenaire et sélectionner un type");
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("nom_partner", nomPartner);
      formData.append("type_partner", typePartner);

      if (typePartner === "application") {
        formData.append("create_request_task", createRequestTask);
        formData.append("fetch_request_task", fetchRequestTask);
        formData.append("get_order_request", getOrderRequest);
        formData.append("tarif_request", tarifRequest);
        formData.append("webhook_url", webhookUrl);
        formData.append("requete_webhook", requeteWebhook);
        formData.append("token", token);
      }

      if (typePartner === "manual") {
        formData.append("nom_structure", nomStructure);
        formData.append("adresse_structure", adresseStructure);
        formData.append("contact_structure", contactStructure);
        formData.append("numero_immatricule", numeroImmatricule);
        formData.append("user_id", userId); // ✅ on envoie l’ID user
      }

      if (typePartner === "freelancer") {
        if (cniFile) formData.append("cni", cniFile);
        formData.append("caution", caution);
        formData.append("adresse_structure", adresseStructure);
        formData.append("contact_structure", contactStructure);
      }

      const res = await axios.post("http://localhost:3000/api/partners", formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.partner) {
        alert("✅ Partenaire créé avec succès");
        navigate("/admin-dashboard/partner");
      } else {
        alert(res.data.message || "Erreur lors de la création");
      }
    } catch (err) {
      console.error("Erreur création partenaire:", err);
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

   useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/users", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setUsers(res.data.Users || []);
      } catch (err) {
        console.error("Erreur chargement utilisateurs:", err);
      }
    };
    fetchUsers();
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
        encType="multipart/form-data"
      >
        <h2 className="text-2xl font-bold mb-6">Ajouter un Partenaire</h2>

        {/* Champs communs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block mb-2 font-semibold">Nom du partenaire</label>
            <input type="text" value={nomPartner} onChange={(e) => setNomPartner(e.target.value)} className="p-2 border rounded-md w-full" required />
          </div>
     
          <div>
            <label className="block mb-2 font-semibold">Type de partenaire</label>
            <select value={typePartner} onChange={(e) => setTypePartner(e.target.value)} className="p-2 border rounded-md w-full" required>
              <option value="">-- Choisir un type --</option>
              <option value="application">Application</option>
              <option value="manual">Structure manuelle</option>
              <option value="freelancer">Freelancer</option>
            </select>
          </div>
        </div>

        {/* Application */}
        {typePartner === "application" && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-semibold mb-3">Détails Application</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Create Request Task URL" value={createRequestTask} onChange={(e) => setCreateRequestTask(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Fetch Request Task URL" value={fetchRequestTask} onChange={(e) => setFetchRequestTask(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Get Order Request URL" value={getOrderRequest} onChange={(e) => setGetOrderRequest(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Tarif Request URL" value={tarifRequest} onChange={(e) => setTarifRequest(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Webhook URL" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Requête Webhook" value={requeteWebhook} onChange={(e) => setRequeteWebhook(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Token" value={token} onChange={(e) => setToken(e.target.value)} className="p-2 border rounded-md"/>
            </div>
          </div>
        )}

        {/* Manual */}
        {typePartner === "manual" && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-semibold mb-3">Détails Structure</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Nom de la structure" value={nomStructure} onChange={(e) => setNomStructure(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Adresse" value={adresseStructure} onChange={(e) => setAdresseStructure(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Contact" value={contactStructure} onChange={(e) => setContactStructure(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Numéro d'immatricule" value={numeroImmatricule} onChange={(e) => setNumeroImmatricule(e.target.value)} className="p-2 border rounded-md"/>
            </div>
             {/* ✅ Sélection utilisateur */}
        <div className="mb-6">
          <label className="block mb-2 font-semibold">Utilisateur associé</label>
          <select value={userId} onChange={(e) => setUserId(e.target.value)} className="p-2 border rounded-md w-full" required>
            <option value="">-- Choisir un utilisateur --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

          </div>
        )}

        {/* Freelancer */}
        {typePartner === "freelancer" && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-semibold mb-3">Détails Freelancer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
<input name="cni" type="file" accept="image/*" onChange={(e) => setCniFile(e.target.files[0])} className="p-2 border rounded-md" required />
              <input placeholder="Caution" value={caution} onChange={(e) => setCaution(e.target.value)} className="p-2 border rounded-md"/>
              
              <input placeholder="Adresse" value={adresseStructure} onChange={(e) => setAdresseStructure(e.target.value)} className="p-2 border rounded-md"/>
              <input placeholder="Contact" value={contactStructure} onChange={(e) => setContactStructure(e.target.value)} className="p-2 border rounded-md"/>
            </div>
          </div>
        )}

        <button type="submit" className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md">
          {loading ? "Création en cours..." : "Créer le Partenaire"}
        </button>
      </form>
    </div>
  );
};

export default AddPartner;
