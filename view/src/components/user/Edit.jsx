import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineMapPin, 
  HiOutlineTruck, HiOutlineBuildingOffice, HiOutlineBuildingStorefront, 
  HiOutlinePhoto, HiOutlineShieldCheck, HiOutlineLockClosed
} from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import bcrypt from "bcryptjs";

// Gestionnaire de clic sur la carte (Logique originale préservée)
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
  const [vehicules, setVehicules] = useState([]);
  const [showPasswordInput, setShowPasswordInput] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    firstname: "",
    email: "",
    phone_number: "",
    address: "",
    country: "",
    city: "",
    quartier: "", // ✅ Nouveau champ
    role: "",
    // Champs Vendeur
    store_name: "",
    type_boutique: "", // ✅ Nouveau champ
    ramassage: false,  // ✅ Nouveau champ
    indication_ramassage: "", // ✅ Nouveau champ
    // Champs Livreur/Agence
    caution: "",
    niveau_fiabilite: "",
    password: "", 
    image: null,
    can_pickup: false,
    can_receive: false,
    details: {} // Stockage des données spécifiques (backend structure)
  });

  // 📌 1. Charger l’utilisateur existant (Logique Intégrale)
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/users/${id}`);
        if (res.data.success) {
          const u = res.data.user;

          setFormData({
            ...u,
            password: "", // 💡 RÈGLE 1 : On force le champ password à vide au chargement
            quartier: u.quartier || "", // Récupération du quartier si existant
            // Récupération des données spécifiques vendeur si présentes
            store_name: u.details?.store_name || "",
            type_boutique: u.details?.type_boutique || "",
            ramassage: u.details?.ramassage === 1 || u.details?.ramassage === true,
            indication_ramassage: u.details?.indication_ramassage || "",
            // Récupération des données agence/livreur
            can_pickup: u.details?.can_pickup || false,
            can_receive: u.details?.can_receive || false,
            details: u.details || {}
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
  }, [id]);

  // 📌 2. Charger les pays & véhicules (Logique Intégrale)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [countryRes, vehiculeRes] = await Promise.all([
          axios.get("http://localhost:3000/api/users/country"),
          axios.get("http://localhost:3000/api/partners/vehicules")
        ]);
        setCountries(countryRes.data.countries || []);
        if (vehiculeRes.data.success) {
          setVehicules(vehiculeRes.data.vehicules);
        }
      } catch (err) {
        console.error("Erreur récupération données :", err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    if (files) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else if (type === "checkbox") {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // 📌 3. Soumission (Logique bcrypt + FormData Intégrale + Position)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();

    // --- LOGIQUE DE SÉCURISATION DU MOT DE PASSE ---
    let passwordToSend = formData.password;
    if (showPasswordInput && passwordToSend.trim() !== "") {
      const salt = bcrypt.genSaltSync(10);
      passwordToSend = bcrypt.hashSync(passwordToSend, salt);
    }

    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null && key !== "can_pickup" && key !== "can_receive" && key !== "ramassage" && key !== "details") {
        // 💡 RÈGLE 2 : On n'ajoute le password que s'il est explicitement modifié
        if (key === "password") {
          if (showPasswordInput && formData.password.trim() !== "") {
            data.append("password", passwordToSend);
          }
        } else if (formData[key] !== "") {
          data.append(key, formData[key]);
        }
      }
    });

    // Ajout spécifique des booléens et de l'adresse complète
    const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;
    data.append("address", fullAddress); // Le backend gère la validation
    data.append("quartier", formData.quartier);

    if (formData.role === "seller") {
      data.append("ramassage", formData.ramassage ? "true" : "false");
    }

    // Position pour Agency ET Delivery
    if ((formData.role === "agency" || formData.role === "delivery") && position) {
      data.append("latitude", position[0]);
      data.append("longitude", position[1]);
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
      alert(err.response?.data?.error || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen p-4 md:p-8 font-outfit">
      {/* Bouton retour stylisé */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-gray-500 font-bold mb-8 hover:text-[#7c3aed] transition-all group"
      >
        <div className="p-2 rounded-xl group-hover:bg-purple-50 transition-all">
          <HiOutlineArrowLeft size={20} />
        </div>
        Retour
      </button>

      <form
        className="max-w-5xl shadow-sm mx-auto bg-white rounded-[2.5rem] border border-gray-100 p-6 md:p-12 font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="w-20 h-20 bg-purple-50 text-[#7c3aed] rounded-3xl flex items-center justify-center mb-4 shadow-sm">
            <HiOutlinePencilSquare size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-[#1e293b] tracking-tight">Modifier l'Utilisateur</h2>
          <p className="text-gray-400 mt-2 font-medium">Mise à jour du profil ID #{id}</p>
        </div>

        {/* SECTION 1 : INFORMATIONS GÉNÉRALES */}
        <div className="space-y-6">
            <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
               <span className="w-10 h-[2px] bg-[#7c3aed] rounded-full"></span> Identité & Localisation
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 ml-1">NOM</label>
                    <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" required />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 ml-1">PRÉNOM</label>
                    <input name="firstname" value={formData.firstname} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-[#7c3aed]/20 outline-none" required />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 ml-1">EMAIL</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6" required />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 ml-1">TÉLÉPHONE</label>
                    <input name="phone_number" value={formData.phone_number} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6" required />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 ml-1 uppercase">Pays</label>
                    <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6 font-bold" required>
                        <option value="">Sélectionner</option>
                        {countries.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 ml-1 uppercase">Ville</label>
                    <input name="city" value={formData.city} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6" required />
                </div>

                {/* ✅ Ajout du champ Quartier (Obligatoire pour recréer l'adresse) */}
                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-gray-600 ml-1 uppercase">Quartier</label>
                    <input name="quartier" placeholder="Ex: Badalabougou" value={formData.quartier} onChange={handleChange} className="w-full bg-[#f0f5ff] border-none rounded-2xl py-4 px-6" required />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-[#7c3aed] ml-1 uppercase tracking-widest">Rôle Système</label>
                    <select name="role" value={formData.role} onChange={handleChange} className="w-full bg-[#7c3aed] text-white border-none rounded-2xl py-4 px-6 font-black shadow-lg" required>
                        <option value="admin">Administrateur</option>
                        <option value="manager">Manager</option>
                        <option value="seller">Vendeur</option>
                        <option value="customer">Client</option>
                        <option value="delivery">Livreur</option>
                        <option value="agency">Agence</option>
                    </select>
                </div>

                <div className="md:col-span-2 flex items-center gap-4 bg-gray-50 p-6 rounded-[2rem] border-2 border-dashed border-gray-200">
                    <div className="bg-white p-3 rounded-xl shadow-sm text-gray-400"><HiOutlinePhoto size={24}/></div>
                    <div className="flex-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Photo de profil (Laissez vide pour conserver)</p>
                        <input name="image" type="file" accept="image/*" onChange={handleChange} className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-purple-100 file:text-[#7c3aed]" />
                    </div>
                </div>
            </div>
        </div>

        {/* SECTION 2 : CHAMPS SPÉCIFIQUES PAR RÔLE */}

        {/* ✅ SELLER (Mise à jour avec les nouveaux champs) */}
        {formData.role === "seller" && (
            <div className="mt-10 p-8 bg-purple-50 rounded-[2.5rem] border border-purple-100 space-y-6 animate-in fade-in zoom-in-95">
              <h4 className="text-purple-600 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineBuildingStorefront size={20}/> Détails de la Boutique</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-purple-400 ml-1">NOM DU MAGASIN</label>
                  <input name="store_name" value={formData.store_name} onChange={handleChange} className="w-full bg-white border-none rounded-2xl py-4 px-6 shadow-sm focus:ring-2 focus:ring-purple-200 outline-none" required />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-purple-400 ml-1">TYPE DE BOUTIQUE</label>
                  <select name="type_boutique" value={formData.type_boutique} onChange={handleChange} className="w-full bg-white border-none rounded-2xl py-4 px-6 shadow-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold text-gray-600" required>
                    <option value="">-- Sélectionner --</option>
                    <option value="Electronique">Électronique</option>
                    <option value="Mode">Mode & Vêtements</option>
                    <option value="Alimentation">Alimentation</option>
                    <option value="Beaute">Beauté & Santé</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4 border border-purple-100/50">
                <label className="flex items-center gap-3 cursor-pointer font-bold text-purple-700">
                  <input type="checkbox" name="ramassage" checked={formData.ramassage} onChange={handleChange} className="w-5 h-5 accent-purple-600" /> 
                  Activer le service de Ramassage à domicile
                </label>

                {formData.ramassage && (
                  <textarea 
                    name="indication_ramassage" 
                    placeholder="Indications spécifiques (ex: Horaires d'ouverture, consignes au gardien...)" 
                    onChange={handleChange} 
                    value={formData.indication_ramassage}
                    className="w-full bg-[#f8fafc] rounded-xl py-3 px-4 outline-none resize-none h-24 text-sm mt-2 border border-purple-50" 
                    required
                  ></textarea>
                )}
              </div>
            </div>
        )}

        {/* DELIVERY (Dark Style) */}
        {formData.role === "delivery" && (
            <div className="mt-10 p-8 bg-[#0f172a] text-white rounded-[2.5rem] space-y-8 shadow-xl animate-in fade-in slide-in-from-top-4">
              <h4 className="text-emerald-400 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineShieldCheck size={20}/> Certification Livreur</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-bold ml-1 uppercase">Caution (FCFA)</label>
                    <input name="caution" value={formData.details?.caution || ""} onChange={(e) => setFormData(prev => ({ ...prev, details: { ...prev.details, caution: e.target.value }}))} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none focus:ring-1 focus:ring-emerald-400" />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-bold ml-1 uppercase">Niveau de fiabilité</label>
                    <input name="niveau_fiabilite" value={formData.details?.niveau_fiabilite || ""} onChange={(e) => setFormData(prev => ({ ...prev, details: { ...prev.details, niveau_fiabilite: e.target.value }}))} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] text-gray-400 font-bold ml-1 uppercase">Véhicule Attitré</label>
                    <select name="nomVehicule" value={formData.details?.nomVehicule || ""} onChange={(e) => setFormData(prev => ({ ...prev, details: { ...prev.details, nomVehicule: e.target.value }}))} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 font-bold text-white col-span-2" required>
                        <option value="" className="text-black">-- Choisir un véhicule --</option>
                        {vehicules.map(v => <option key={v.NomVehicule} value={v.NomVehicule} className="text-black">{v.NomVehicule}</option>)}
                    </select>
                </div>
              </div>
            </div>
        )}

        {/* AGENCY */}
        {formData.role === "agency" && (
            <div className="mt-10 p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h4 className="text-blue-600 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineBuildingOffice size={20}/> Opérations Agence</h4>
              <div className="flex gap-8 px-4 font-bold text-gray-600">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" name="can_pickup" checked={formData.can_pickup} onChange={handleChange} className="w-5 h-5 rounded border-blue-300 text-blue-600" />
                  <span className="group-hover:text-blue-600 transition-colors">Pickup</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" name="can_receive" checked={formData.can_receive} onChange={handleChange} className="w-5 h-5 rounded border-blue-300 text-blue-600" />
                  <span className="group-hover:text-blue-600 transition-colors">Réception</span>
                </label>
              </div>
            </div>
        )}

        {/* CARTE (Agency & Delivery) */}
        {(formData.role === "agency" || formData.role === "delivery") && (
            <div className="mt-10 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                <h4 className="text-[#1e293b] font-black flex items-center gap-2 uppercase text-xs tracking-widest">
                    <HiOutlineMapPin size={20} className="text-[#7c3aed]"/> Localisation Géographique
                </h4>
                <div className="rounded-[2rem] overflow-hidden border-4 border-white shadow-xl h-[350px] relative">
                    <MapContainer center={position || [12.63, -8.0]} zoom={position ? 15 : 6} style={{ height: "100%", width: "100%" }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <MapClickHandler onClick={(latlng) => setPosition([latlng.lat, latlng.lng])} />
                        {position && <Marker position={position}></Marker>}
                    </MapContainer>
                </div>
            </div>
        )}

        {/* SECTION 3 : SÉCURITÉ / MOT DE PASSE (Dark Slate Style) */}
        <div className="mt-12 p-8 bg-[#0f172a] text-white rounded-[2.5rem] shadow-xl space-y-6">
            <div className="flex justify-between items-center gap-4">
                <h4 className="text-gray-400 font-black flex items-center gap-2 uppercase text-xs tracking-widest"><HiOutlineLockClosed/> Sécurité du Compte</h4>
                <button
                    type="button"
                    onClick={() => setShowPasswordInput(!showPasswordInput)}
                    className={`flex items-center gap-2 text-xs font-black uppercase px-4 py-2 rounded-lg transition-all ${showPasswordInput ? 'bg-red-500 text-white' : 'bg-white/10 text-emerald-400 hover:bg-white/20'}`}
                >
                    {showPasswordInput ? "✖ Annuler" : "🔑 Modifier le mot de passe"}
                </button>
            </div>

            {showPasswordInput && (
                <div className="mt-6 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <input
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Saisissez le nouveau mot de passe"
                        className="w-full bg-white border border-purple-200 text-black rounded-2xl py-4 px-6 focus:ring-4 focus:ring-[#7c3aed]/20 outline-none"
                        autoComplete="new-password"
                        required
                    />
                    <p className="text-[10px] text-gray-400 mt-2 ml-2 font-black uppercase tracking-widest italic">
                        Le mot de passe sera haché (bcrypt) avant l'envoi sécurisé.
                    </p>
                </div>
            )}
        </div>

        {/* BOUTON SOUMISSION FINAL */}
        <button 
          type="submit" 
          disabled={loading} 
          className="w-full mt-12 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-black py-5 rounded-[2rem] shadow-xl shadow-purple-500/20 transition-all transform active:scale-[0.98] text-lg flex items-center justify-center gap-3"
        >
          {loading ? (
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
              <>Enregistrer les modifications</>
          )}
        </button>
      </form>
    </div>
  );
};

export default Edit;