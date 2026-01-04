import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const EditPartner = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [partnerLoaded, setPartnerLoaded] = useState(false);
  
  // ✅ AJOUT : State pour stocker l'ID de l'enfant (id_manual, id_freelancer, id_app)
  const [childId, setChildId] = useState(""); 

  // Champs communs
  const [nomPartner, setNomPartner] = useState("");
  const [typePartner, setTypePartner] = useState("");

  // Application
  const [createRequestTask, setCreateRequestTask] = useState("");
  const [fetchRequestTask, setFetchRequestTask] = useState("");
  const [getOrderRequest, setGetOrderRequest] = useState("");
  const [tarifRequest, setTarifRequest] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [requeteWebhook, setRequeteWebhook] = useState("");
  const [token, setToken] = useState("");

  // Manual & Freelancer
  const [nomStructure, setNomStructure] = useState("");
  const [adresseStructure, setAdresseStructure] = useState("");
  const [contactStructure, setContactStructure] = useState("");
  const [numeroImmatricule, setNumeroImmatricule] = useState("");

  const [cniFile, setCniFile] = useState(null);
  const [cniPreview, setCniPreview] = useState("");
  const [caution, setCaution] = useState("");

  useEffect(() => {
    const fetchPartner = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/partners/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const p = res.data;
        console.log("Données partenaire récupérées:", p);
        
        setNomPartner(p.nom_partner || "");
        setTypePartner(p.type_partner || "");

        // ✅ RECUPERATION DE L'ID ENFANT
        if (p.details) {
           setChildId(p.details.id_manual || p.details.id_freelancer || p.details.id_app || "");
        }

        if (p.type_partner === "application" && p.details) {
          setCreateRequestTask(p.details.create_request_task || "");
          setFetchRequestTask(p.details.fetch_request_task || "");
          setGetOrderRequest(p.details.get_order_request || "");
          setTarifRequest(p.details.tarif_request || "");
          setWebhookUrl(p.details.webhook_url || "");
          setRequeteWebhook(p.details.requete_webhook || "");
          setToken(p.details.token || "");
        }

        if (p.type_partner === "manual" && p.details) {
          setNomStructure(p.details.nom_structure || "");
          setAdresseStructure(p.details.adresse_structure || "");
          setContactStructure(p.details.contact_structure || "");
          setNumeroImmatricule(p.details.numero_immatricule || "");
        }

        if (p.type_partner === "freelancer" && p.details) {
          setAdresseStructure(p.details.adresse_structure || "");
          setContactStructure(p.details.contact_structure || "");
          setCaution(p.details.caution || "");
          setCniPreview(p.details.cni || ""); 
        }

        setPartnerLoaded(true);
      } catch (err) {
        console.error("Erreur chargement partenaire:", err);
        alert("Impossible de charger le partenaire");
        navigate("/admin-dashboard/partner");
      }
    };

    fetchPartner();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("nom_partner", nomPartner);
      formData.append("type_partner", typePartner);

      // ✅ ENVOI DE L'ID ENFANT POUR QUE LE BACKEND SACHE QUOI MODIFIER
      if (typePartner === "application") {
        formData.append("id_app", childId); // Important
        formData.append("create_request_task", createRequestTask);
        formData.append("fetch_request_task", fetchRequestTask);
        formData.append("get_order_request", getOrderRequest);
        formData.append("tarif_request", tarifRequest);
        formData.append("webhook_url", webhookUrl);
        formData.append("requete_webhook", requeteWebhook);
        formData.append("token", token);
      }

      if (typePartner === "manual") {
        formData.append("id_manual", childId); // Important
        formData.append("nom_structure", nomStructure);
        formData.append("adresse_structure", adresseStructure);
        formData.append("contact_structure", contactStructure);
        formData.append("numero_immatricule", numeroImmatricule);
      }

      if (typePartner === "freelancer") {
        formData.append("id_freelancer", childId); // Important
        if (cniFile) formData.append("cni", cniFile);
        formData.append("caution", caution);
        formData.append("adresse_structure", adresseStructure);
        formData.append("contact_structure", contactStructure);
      }

      await axios.put(`http://localhost:3000/api/partners/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Partenaire mis à jour");
      navigate("/admin-dashboard/partner");
    } catch (err) {
      console.error("Erreur update partenaire:", err);
      alert(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  if (!partnerLoaded) {
    return <div className="p-6 text-center">Chargement du partenaire...</div>;
  }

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
        <h2 className="text-2xl font-bold mb-6">Modifier un Partenaire</h2>

        {/* ✅✅✅ SECTION RESTAURÉE : CHAMPS COMMUNS ✅✅✅ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-gray-700 font-bold mb-2">Nom du Partenaire</label>
            <input
              type="text"
              value={nomPartner}
              onChange={(e) => setNomPartner(e.target.value)}
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 font-bold mb-2">Type de Partenaire</label>
            <select
              value={typePartner}
              onChange={(e) => setTypePartner(e.target.value)}
              className="w-full p-2 border rounded-md"
              disabled // Généralement on évite de changer le type lors d'une édition
            >
              <option value="manual">Manual</option>
              <option value="application">Application</option>
              <option value="freelancer">Freelancer</option>
            </select>
          </div>
        </div>

        {/* ✅✅✅ SECTION AJOUTÉE : MANUAL ✅✅✅ */}
        {typePartner === "manual" && (
          <div className="bg-orange-50 p-4 rounded-lg mb-6 border border-orange-200">
            <h3 className="font-semibold mb-3 text-orange-800">Détails Manual</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-sm">Nom Structure</label>
                <input value={nomStructure} onChange={(e) => setNomStructure(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block mb-1 text-sm">N° Immatriculation</label>
                <input value={numeroImmatricule} onChange={(e) => setNumeroImmatricule(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block mb-1 text-sm">Adresse</label>
                <input value={adresseStructure} onChange={(e) => setAdresseStructure(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block mb-1 text-sm">Contact</label>
                <input value={contactStructure} onChange={(e) => setContactStructure(e.target.value)} className="w-full p-2 border rounded" />
              </div>
            </div>
          </div>
        )}

        {/* ✅✅✅ SECTION AJOUTÉE : APPLICATION ✅✅✅ */}
        {typePartner === "application" && (
          <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
            <h3 className="font-semibold mb-3 text-blue-800">Détails API Application</h3>
            <div className="grid grid-cols-1 gap-4">
               <div><label className="block text-sm">URL Webhook</label><input value={webhookUrl} onChange={(e)=>setWebhookUrl(e.target.value)} className="w-full p-2 border rounded"/></div>
               <div><label className="block text-sm">Token</label><input value={token} onChange={(e)=>setToken(e.target.value)} className="w-full p-2 border rounded"/></div>
               {/* Ajoutez les autres champs API ici si nécessaire */}
            </div>
          </div>
        )}

        {/* ✅ SECTION EXISTANTE : FREELANCER */}
        {typePartner === "freelancer" && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
            <h3 className="font-semibold mb-3 text-gray-700">Détails Freelancer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2">Carte d’identité (CNI)</label>
                <input
                  name="cni"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCniFile(e.target.files[0])}
                  className="p-2 border rounded-md w-full"
                />
                {cniPreview && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">Image actuelle :</p>
                    <img
                      src={cniPreview}
                      alt="CNI actuelle"
                      className="mt-1 rounded-md border w-32 h-auto shadow-sm"
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block mb-2">Caution (F CFA)</label>
                <input type="number" value={caution} onChange={(e) => setCaution(e.target.value)} className="p-2 border rounded-md w-full"/>
              </div>
              <div>
                <label className="block mb-2">Adresse</label>
                <input value={adresseStructure} onChange={(e) => setAdresseStructure(e.target.value)} className="p-2 border rounded-md w-full"/>
              </div>
              <div>
                <label className="block mb-2">Contact</label>
                <input value={contactStructure} onChange={(e) => setContactStructure(e.target.value)} className="p-2 border rounded-md w-full"/>
              </div>
            </div>
          </div>
        )}

        <button type="submit" className="w-full mt-5 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-md shadow-lg transition duration-200">
          {loading ? "Mise à jour en cours..." : "Mettre à jour le Partenaire"}
        </button>
      </form>
    </div>
  );
};

export default EditPartner;