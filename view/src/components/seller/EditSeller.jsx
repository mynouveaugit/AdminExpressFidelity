import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  HiOutlineArrowLeft, HiOutlinePencilSquare, HiOutlineBuildingStorefront, 
  HiOutlinePhoto, HiOutlineLockClosed, HiOutlineShoppingBag, HiOutlineCalendarDays
} from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";
import bcrypt from "bcryptjs";

const EditSeller = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const [stats, setStats] = useState({
    total_orders: 0,
    last_delivery_date: null,
    full_address: ""
  });

  const [formData, setFormData] = useState({
    name: "",
    firstname: "",
    email: "",
    phone_number: "",
    country: "",
    city: "",
    quartier: "",
    role: "seller",
    password: "", 
    image: null,
    
    store_name: "",
    type_boutique: "",
    ramassage: false,
    indication_ramassage: ""
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/users/${id}`);
        if (res.data.success) {
          const u = Array.isArray(res.data.user) ? res.data.user[0] : res.data.user;
          
          setFormData({
            ...u,
            password: "", 
            name: u.lastname || u.name || "",
            firstname: u.firstname || "",
            email: u.email || "",
            phone_number: u.telephone || u.phone_number || "",
            country: u.country || "",
            city: u.city || "",
            quartier: u.quartier || "",
            store_name: u.store_name || u.details?.store_name || "",
            type_boutique: u.shop_type || u.details?.type_boutique || "",
            ramassage: u.ramassage === 1 || u.ramassage === true || u.details?.ramassage === 1 || u.details?.ramassage === true,
            indication_ramassage: u.indication_ramassage || u.details?.indication_ramassage || "",
          });

          setStats({
            total_orders: u.total_orders || u.details?.total_courses || 0,
            last_delivery_date: u.last_delivery_date || u.details?.derniere_livraison || null,
            full_address: u.address || ""
          });

          if (u.image) setImagePreview(u.image);
        }
      } catch (err) {
        console.error("Erreur chargement vendeur :", err);
      }
    };
    fetchUser();
  }, [id]);

  useEffect(() => {
    axios.get("http://localhost:3000/api/users/country").then(res => {
      setCountries(res.data.countries || []);
    });
  }, []);

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    
    if (files && files[0]) {
      const file = files[0];
      setFormData(prev => ({ ...prev, [name]: file }));
      setImagePreview(URL.createObjectURL(file));
    } else if (type === "checkbox") {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    let passwordToSend = formData.password;
    if (showPasswordInput && passwordToSend.trim() !== "") {
      const salt = bcrypt.genSaltSync(10);
      passwordToSend = bcrypt.hashSync(passwordToSend, salt);
    }

    const fullAddress = `${formData.quartier}, ${formData.city}, ${formData.country}`;

    Object.keys(formData).forEach((key) => {
      if (key === "ramassage") return; 

      if (formData[key] !== null) {
        if (key === "password") {
          if (showPasswordInput && formData.password.trim() !== "") {
            data.append("password", passwordToSend);
          }
        } else if (formData[key] !== "") {
          data.append(key, formData[key]);
        }
      }
    });

    data.append("ramassage", formData.ramassage ? "true" : "false");
    data.append("address", fullAddress); 

    try {
      const res = await axios.put(
        `http://localhost:3000/api/users/update/${id}`,
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.data.success) {
        alert("Profil vendeur mis à jour ! ✅");
        navigate("/admin-dashboard/seller");
      } else {
        alert(res.data.error || "Erreur lors de la modification");
      }
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de la modification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit relative">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] hover:text-[#FFB930] transition-all mb-8 group">
        <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-all"><HiOutlineArrowLeft size={20} /></div>
        Retour
      </button>

      <div className="max-w-5xl mx-auto mb-6">
        {/* BANDEAU DE STATISTIQUES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-[#24224A] p-6 rounded-3xl shadow-sm border border-[#FFFFFF]/20 flex items-center gap-4">
                <div className="bg-[#C54897] text-[#FFFFFF] p-3 rounded-xl"><HiOutlineShoppingBag size={24}/></div>
                <div>
                    <p className="text-sm text-[#FFFFFF]/70">Commandes totales</p>
                    <p className="text-xl text-[#FFFFFF]">{stats.total_orders}</p>
                </div>
            </div>
            <div className="bg-[#24224A] p-6 rounded-3xl shadow-sm border border-[#FFFFFF]/20 flex items-center gap-4">
                <div className="bg-[#C54897] text-[#FFFFFF] p-3 rounded-xl"><HiOutlineCalendarDays size={24}/></div>
                <div>
                    <p className="text-sm text-[#FFFFFF]/70">Dernière livraison</p>
                    <p className="text-base text-[#FFFFFF]">
                        {stats.last_delivery_date ? new Date(stats.last_delivery_date).toLocaleDateString('fr-FR') : "Aucune livraison"}
                    </p>
                </div>
            </div>
            <div className="bg-[#24224A] p-6 rounded-3xl shadow-sm border border-[#FFFFFF]/20 flex items-center gap-4">
                <div className="bg-[#C54897] text-[#FFFFFF] p-3 rounded-xl"><HiOutlineBuildingStorefront size={24}/></div>
                <div className="truncate">
                    <p className="text-sm text-[#FFFFFF]/70">Adresse complète</p>
                    <p className="text-base text-[#FFFFFF] truncate" title={stats.full_address}>{stats.full_address || "Non définie"}</p>
                </div>
            </div>
        </div>

        <form className="bg-[#24224A] rounded-[2.5rem] shadow-sm border border-[#FFFFFF]/20 p-6 md:p-12 font-outfit" onSubmit={handleSubmit}>
          
          <div className="flex flex-col items-center mb-12 text-center relative">
            <div className="w-20 h-20 bg-[#C54897] text-[#FFFFFF] rounded-3xl flex items-center justify-center mb-4 shadow-sm"><HiOutlinePencilSquare size={40} /></div>
            <h2 className="text-3xl font-extrabold text-[#FFFFFF] tracking-tight">Modifier le vendeur</h2>
            <p className="text-[#FFB930] mt-2">Édition des informations commerciales ID #{id}</p>
          </div>

          {/* SECTION 1 : IDENTITÉ & LOCALISATION */}
          <div className="mb-10 space-y-4">
              <h4 className="text-lg text-[#7CB888] mb-4 flex items-center gap-2">Propriétaire & localisation</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Prénom</label>
                      <input name="firstname" value={formData.firstname} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" required />
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Nom</label>
                      <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" required />
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Email</label>
                      <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" />
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Téléphone</label>
                      <input name="phone_number" value={formData.phone_number} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" required />
                  </div>
                  
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Pays</label>
                      <select name="country" value={formData.country} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" required>
                          <option value="">-- Sélectionner pays --</option>
                          {countries.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                      </select>
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Ville</label>
                      <input name="city" value={formData.city} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" required />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Quartier exact</label>
                      <input name="quartier" value={formData.quartier} onChange={handleChange} placeholder="Ex: Badalabougou" className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-2xl py-4 px-6 focus:border-[#7CB888] outline-none" required />
                  </div>
              </div>
          </div>

          {/* SECTION 2 : BOUTIQUE */}
          <div className="mb-10 p-6 bg-[#24224A] rounded-[2rem] border border-[#FFFFFF]/20 space-y-6">
              <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineBuildingStorefront size={20}/> Informations boutique</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Nom de l'enseigne</label>
                      <input name="store_name" value={formData.store_name} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-4 px-6 focus:border-[#7CB888] outline-none text-center text-lg" required />
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm text-[#FFFFFF] ml-2 block">Type de vendeur</label>
                      <select name="type_boutique" value={formData.type_boutique} onChange={handleChange} className="w-full bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 rounded-xl py-4 px-6 focus:border-[#7CB888] outline-none" required>
                          <option value="">-- Sélectionner type --</option>
                          <option value="physique">Boutique physique</option>
                          <option value="en_ligne">Boutique en ligne (Réseaux, E-commerce)</option>
                          <option value="Beaute">Beauté & Santé</option>
                          <option value="Electronique">Électronique</option>
                          <option value="Mode">Mode & Vêtements</option>
                          <option value="Alimentation">Alimentation</option>
                      </select>
                  </div>
              </div>

              <div className="bg-[#24224A] p-6 rounded-2xl border border-[#FFFFFF]/20 space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer text-[#FFFFFF]">
                      <input type="checkbox" name="ramassage" checked={formData.ramassage} onChange={handleChange} className="w-5 h-5 accent-[#7CB888]" /> 
                      Activer le service de ramassage Fidelity Express
                  </label>

                  {formData.ramassage && (
                      <textarea 
                          name="indication_ramassage" 
                          placeholder="Indications spécifiques (Ex: Code porte, horaires d'ouverture...)" 
                          onChange={handleChange} 
                          value={formData.indication_ramassage}
                          className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-xl py-3 px-4 outline-none resize-none h-24 mt-2 focus:border-[#7CB888] transition-colors" 
                      ></textarea>
                  )}
              </div>
          </div>

          {/* SECTION 3 : SÉCURITÉ & PHOTO */}
          <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="p-8 bg-[#24224A] rounded-[2.5rem] border border-[#FFFFFF]/20 space-y-6 flex flex-col justify-center relative overflow-hidden">
                  <div className="flex justify-between items-center gap-4 relative z-10">
                      <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineLockClosed size={20}/> Sécurité du compte</h4>
                      <button
                          type="button"
                          onClick={() => setShowPasswordInput(!showPasswordInput)}
                          className="flex items-center gap-2 text-[#FFFFFF] bg-[#24224A] border border-[#FFFFFF]/20 px-4 py-2 rounded-lg transition-all hover:bg-[#C54897]"
                      >
                          {showPasswordInput ? "✖ Annuler" : "🔑 Modifier"}
                      </button>
                  </div>

                  {showPasswordInput ? (
                      <div className="relative z-10">
                          <input
                              name="password"
                              type="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Saisissez le nouveau mot de passe"
                              className="w-full bg-[#24224A] text-[#FFFFFF] placeholder-[#FFFFFF]/50 border border-[#FFFFFF]/20 rounded-2xl py-3.5 px-6 focus:border-[#7CB888] outline-none shadow-sm"
                              autoComplete="new-password"
                              required
                          />
                      </div>
                  ) : (
                      <p className="text-sm text-[#FFFFFF] relative z-10 bg-[#24224A] p-4 rounded-xl border border-[#FFFFFF]/20">Le mot de passe actuel est masqué (haché brypt) pour des raisons de sécurité système.</p>
                  )}
              </div>

              <div className="p-8 bg-[#24224A] rounded-[2.5rem] border-2 border-dashed border-[#FFFFFF]/20 flex flex-col sm:flex-row items-center gap-6 relative group">
                  <div className="shrink-0 relative">
                      {imagePreview ? (
                          <img 
                              src={imagePreview} 
                              alt="Aperçu Vendeur" 
                              className="w-24 h-24 rounded-2xl object-cover border-4 border-[#24224A] shadow-sm transition-transform group-hover:scale-105"
                          />
                      ) : (
                          <div className="w-24 h-24 bg-[#C54897] rounded-2xl text-[#FFFFFF] flex items-center justify-center border-4 border-[#24224A] shadow-sm">
                              <HiOutlinePhoto size={32} />
                          </div>
                      )}
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-3">
                      <p className="text-sm text-[#FFFFFF] mb-1">Photo / logo du vendeur</p>
                      <label className="block cursor-pointer">
                          <span className="inline-flex items-center gap-2 bg-[#24224A] text-[#FFFFFF] border border-[#FFFFFF]/20 hover:bg-[#C54897] py-2.5 px-5 rounded-full transition-all shadow-sm">
                              <HiOutlinePhoto size={16}/>
                              {imagePreview ? 'Changer de photo' : 'Uploader logo'}
                          </span>
                          <input 
                              name="image" 
                              type="file" 
                              accept="image/jpeg,image/png,image/webp" 
                              onChange={handleChange} 
                              className="hidden"
                          />
                      </label>
                      <p className="text-sm text-[#FFFFFF]/70">Formats acceptés : JPG, WEBP, PNG (Max 5MB)</p>
                  </div>
              </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-[#7CB888] hover:opacity-90 text-[#FFFFFF] py-5 rounded-[2rem] shadow-xl transition-all active:scale-[0.98] text-lg flex items-center justify-center gap-3 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {loading ? (
                <div className="w-6 h-6 border-4 border-[#FFFFFF]/30 border-t-[#FFFFFF] rounded-full animate-spin"></div>
            ) : (
                <>
                  <HiOutlinePencilSquare size={22} />
                  Sauvegarder les modifications
                </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditSeller;