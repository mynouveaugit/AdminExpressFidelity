import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineArrowLeft, HiOutlineBuildingStorefront, HiOutlineMapPin,
  HiOutlineArchiveBox, HiOutlineCurrencyDollar, HiOutlineTruck, HiOutlineCheck, HiOutlineMagnifyingGlass
} from 'react-icons/hi2';

const AddLivraison = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [sellers, setSellers] = useState([]);
  const [zones, setZones] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [sellerSearch, setSellerSearch] = useState("");
  const [showSellerDropdown, setShowSellerDropdown] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState(null); 

  const [deliverySearch, setDeliverySearch] = useState("");
  const [showDeliveryDropdown, setShowDeliveryDropdown] = useState(false);

  const [zoneSearch, setZoneSearch] = useState("");
  const [showZoneDropdown, setShowZoneDropdown] = useState(false);

  const [formData, setFormData] = useState({
    customer_number: "",
    city: "Bamako",
    zone_id: "",
    quartier: "",
    indication: "",
    product_type: "",
    montant_colis: "",
    payment_mode: "À la livraison", 
    delivery_fee: "",
    delivery_user_id: "" 
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [sellersRes, zonesRes, deliveryRes, categoriesRes] = await Promise.all([
          axios.get('http://localhost:3000/api/users/sellers/all', { headers }),
          axios.get('http://localhost:3000/api/zones'),
          axios.get('http://localhost:3000/api/users/deliveries/all', { headers }),
          axios.get('http://localhost:3000/api/products/categories', { headers })
        ]);
        
        if (sellersRes.data.success) setSellers(sellersRes.data.sellers || []);
        setZones(zonesRes.data || []);
        if (deliveryRes.data.success) setDeliveries(deliveryRes.data.deliveries || []);
        if (categoriesRes.data.success) setCategories(categoriesRes.data.categories || []);
      } catch (error) { console.error(error); }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectSeller = (seller) => {
    setSelectedSeller(seller);
    setSellerSearch(`${seller.store_name || seller.firstname} - ${seller.telephone || seller.phone_number}`);
    setShowSellerDropdown(false);
  };

  const filteredSellers = sellers.filter(s => {
    const term = sellerSearch.toLowerCase();
    return (s.firstname?.toLowerCase().includes(term) || 
            s.store_name?.toLowerCase().includes(term) || 
            s.telephone?.includes(term) || 
            s.phone_number?.includes(term));
  });

  const handleSelectDelivery = (delivery) => {
    if (!delivery) {
      setFormData(prev => ({ ...prev, delivery_user_id: "" }));
      setDeliverySearch(""); 
    } else {
      setFormData(prev => ({ ...prev, delivery_user_id: delivery.id }));
      setDeliverySearch(`${delivery.firstname} ${delivery.lastname || ''} - ${delivery.telephone}`);
    }
    setShowDeliveryDropdown(false);
  };

  const filteredDeliveries = deliveries.filter(d => {
    const term = deliverySearch.toLowerCase();
    return (d.firstname?.toLowerCase().includes(term) || 
            d.lastname?.toLowerCase().includes(term) || 
            d.telephone?.includes(term));
  });

  const handleSelectZone = (zone) => {
    setFormData(prev => ({ 
      ...prev, 
      zone_id: zone.id_zone 
    }));
    setZoneSearch(zone.city);
    setShowZoneDropdown(false);
  };

  const filteredZones = zones.filter(z => 
    z.city?.toLowerCase().includes(zoneSearch.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSeller) return alert("Veuillez sélectionner un vendeur valide dans la liste.");
    if (!formData.zone_id) return alert("Veuillez sélectionner une zone valide dans la liste.");
    
    setLoading(true);

    let rawPhone = formData.customer_number.trim();
    if (rawPhone.startsWith('00223')) rawPhone = rawPhone.substring(5);
    if (!rawPhone.startsWith('+223')) rawPhone = `+223${rawPhone}`;

    const payload = {
      seller_id: selectedSeller.id,
      seller_name: selectedSeller.store_name || selectedSeller.firstname,
      seller_phone: selectedSeller.telephone || selectedSeller.phone_number,
      seller_address: `${selectedSeller.quartier || ''}, ${selectedSeller.city || 'Bamako'}, Mali`,
      customer_phone: rawPhone,
      customer_city: formData.city,
      customer_quartier: formData.quartier,
      indication: formData.indication,
      product_type: formData.product_type,
      montant_colis: formData.montant_colis,
      payment_mode: formData.payment_mode,
      delivery_fee: formData.delivery_fee,
      delivery_user_id: formData.delivery_user_id || null 
    };

    try {
      const res = await axios.post('http://localhost:3000/api/tasks/admin-task', payload, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.status === 200 || res.status === 201 || res.data.success) {
        alert("Livraison créée avec succès ! ✅");
        navigate('/admin-dashboard/livraisons');
      }
    } catch (err) {
      alert("Erreur serveur lors de la création de la livraison.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#24224A] min-h-screen p-4 md:p-8 font-outfit relative">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#FFFFFF] hover:text-[#FFB930] transition-all mb-8 group">
        <div className="p-2 rounded-xl group-hover:bg-[#C54897] transition-all"><HiOutlineArrowLeft size={20} /></div> Retour
      </button>

      <form className="max-w-4xl mx-auto bg-[#24224A] rounded-[2.5rem] shadow-sm border border-[#FFFFFF]/20 p-6 md:p-12 mb-10" onSubmit={handleSubmit}>
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="w-20 h-20 bg-[#C54897] text-[#FFFFFF] rounded-3xl flex items-center justify-center mb-4 shadow-sm">
            <HiOutlineArchiveBox size={40} />
          </div>
          {/* Seul ce titre garde le gras (extrabold) selon tes instructions */}
          <h2 className="text-3xl font-extrabold text-[#FFFFFF] tracking-tight">Nouvelle Livraison</h2>
        </div>

        <div className="mb-10 space-y-4">
          <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineBuildingStorefront size={20}/> Départ</h4>
          <div className="bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-[2rem]">
            <label className="text-sm text-[#FFFFFF] mb-2 block ml-2">Rechercher le vendeur (*)</label>
            <div className="relative">
              <div className="flex items-center bg-[#24224A] rounded-2xl shadow-sm border border-[#FFFFFF]/20 focus-within:border-[#7CB888] px-4 py-1">
                <HiOutlineMagnifyingGlass className="text-[#FFFFFF]" size={20} />
                <input 
                  type="text" placeholder="Tapez un nom, une boutique ou un numéro..." 
                  value={sellerSearch}
                  onChange={(e) => { 
                    setSellerSearch(e.target.value); 
                    setShowSellerDropdown(true); 
                    setSelectedSeller(null); 
                  }}
                  onFocus={() => setShowSellerDropdown(true)}
                  className="w-full bg-transparent py-3 px-3 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none"
                />
              </div>
              {showSellerDropdown && sellerSearch.length > 0 && (
                <div className="absolute z-20 w-full mt-2 bg-[#24224A] rounded-2xl shadow-xl border border-[#FFFFFF]/20 max-h-60 overflow-y-auto p-2">
                  {filteredSellers.length > 0 ? filteredSellers.map(s => (
                    <div key={s.id} onClick={() => handleSelectSeller(s)} className="p-3 hover:bg-[#C54897] rounded-xl cursor-pointer transition-colors border-b border-[#FFFFFF]/10 last:border-0">
                      <p className="text-[#FFFFFF]">{s.store_name || s.firstname}</p>
                      <p className="text-sm text-[#FFFFFF]">{s.telephone || s.phone_number}</p>
                    </div>
                  )) : <div className="p-4 text-center text-[#FFB930] text-sm">Aucun vendeur trouvé</div>}
                </div>
              )}
            </div>
            {selectedSeller && (
              <div className="mt-4 p-5 bg-[#24224A] rounded-2xl border border-[#FFFFFF]/20 shadow-sm animate-in fade-in slide-in-from-top-2">
                <p className="text-sm text-[#7CB888] mb-2">📍 Adresse de départ pré-remplie</p>
                <p className="text-base text-[#FFFFFF] ml-5">{selectedSeller.quartier || "Quartier non défini"}, {selectedSeller.city || "Bamako"}, {selectedSeller.country || "Mali"}</p>
              </div>
            )}
          </div>
        </div>

        <div className="mb-10 space-y-4">
          <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineMapPin size={20}/> Destination</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-[2rem]">
            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Numéro client (*)</label>
              <input type="number" name="customer_number" value={formData.customer_number} onChange={handleChange} placeholder="Ex: 70123456" className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Ville (*)</label>
              <select name="city" value={formData.city} onChange={handleChange} className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm cursor-pointer" required>
                <option value="Bamako">Bamako</option>
                <option value="Kati">Kati</option>
                <option value="Ségou">Ségou</option>
              </select>
            </div>
            
            <div className="space-y-2 relative">
              <label className="text-sm text-[#FFFFFF] ml-2">Commune / zone (Recherche) (*)</label>
              <div className="flex items-center bg-[#24224A] rounded-2xl shadow-sm border border-[#FFFFFF]/20 focus-within:border-[#7CB888] px-4 py-1">
                <HiOutlineMagnifyingGlass className="text-[#FFFFFF]" size={20} />
                <input 
                  type="text" 
                  placeholder="Rechercher une zone..." 
                  value={zoneSearch}
                  onChange={(e) => { 
                    setZoneSearch(e.target.value); 
                    setShowZoneDropdown(true); 
                    setFormData(prev => ({ ...prev, zone_id: "" })); 
                  }}
                  onFocus={() => setShowZoneDropdown(true)}
                  className="w-full bg-transparent py-3 px-3 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none"
                />
              </div>
              {showZoneDropdown && (
                <div className="absolute z-20 w-full mt-2 bg-[#24224A] rounded-2xl shadow-xl border border-[#FFFFFF]/20 max-h-60 overflow-y-auto p-2">
                  {filteredZones.length > 0 ? filteredZones.map(z => (
                    <div key={z.id_zone} onClick={() => handleSelectZone(z)} className="p-3 hover:bg-[#C54897] rounded-xl cursor-pointer transition-colors border-b border-[#FFFFFF]/10 last:border-0">
                      <p className="text-[#FFFFFF]">{z.city}</p>
                    </div>
                  )) : <div className="p-4 text-center text-[#FFB930] text-sm">Aucune zone trouvée</div>}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Quartier exact (*)</label>
              <input list="quartiers" name="quartier" value={formData.quartier} onChange={handleChange} placeholder="Ex: ACI 2000..." className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" required autoComplete="off" />
              <datalist id="quartiers"><option value="ACI 2000" /><option value="Badalabougou" /><option value="Faladié" /></datalist>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Indication</label>
              <textarea name="indication" value={formData.indication} onChange={handleChange} placeholder="Ex: Derrière la station Shell..." className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm resize-none h-24"></textarea>
            </div>
          </div>
        </div>

        <div className="mb-10 space-y-4">
          <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineCurrencyDollar size={20}/> Valeur & finances</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-[2rem]">
            
            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Type de produit (Recherche)</label>
              <input 
                list="categories-list" 
                name="product_type" 
                value={formData.product_type} 
                onChange={handleChange} 
                placeholder="Chercher une catégorie..." 
                className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" 
              />
              <datalist id="categories-list">
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.nom_categorie} />
                ))}
              </datalist>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Valeur du colis (*)</label>
              <input type="number" name="montant_colis" value={formData.montant_colis} onChange={handleChange} placeholder="Ex: 15000 (Mettre 0 si document)" className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" required />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Mode de paiement (*)</label>
              <select name="payment_mode" value={formData.payment_mode} onChange={handleChange} className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm cursor-pointer" required>
                <option value="À la livraison">À la livraison (Cash)</option>
                <option value="Pré-payé">Pré-payé (OM / Moov)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[#FFFFFF] ml-2">Frais de livraison (*)</label>
              <input type="number" name="delivery_fee" value={formData.delivery_fee} onChange={handleChange} placeholder="Ex: 1000" className="w-full bg-[#24224A] rounded-2xl py-4 px-6 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none border border-[#FFFFFF]/20 focus:border-[#7CB888] shadow-sm" required />
            </div>
          </div>
        </div>

        <div className="mb-10 space-y-4">
          <h4 className="text-lg text-[#7CB888] flex items-center gap-2"><HiOutlineTruck size={20}/> Livreur</h4>
          <div className="bg-[#24224A] border border-[#FFFFFF]/20 p-6 rounded-[2rem]">
            <label className="text-sm text-[#FFFFFF] mb-2 block ml-2">Assigner un livreur (Recherche)</label>
            
            <div className="relative">
              <div className="flex items-center bg-[#24224A] rounded-2xl shadow-sm border border-[#FFFFFF]/20 focus-within:border-[#7CB888] px-4 py-1">
                <HiOutlineMagnifyingGlass className="text-[#FFFFFF]" size={20} />
                <input 
                  type="text" placeholder="Rechercher par nom ou numéro..." 
                  value={deliverySearch}
                  onChange={(e) => { 
                    setDeliverySearch(e.target.value); 
                    setShowDeliveryDropdown(true); 
                    setFormData(prev => ({ ...prev, delivery_user_id: "" }));
                  }}
                  onFocus={() => setShowDeliveryDropdown(true)}
                  className="w-full bg-transparent py-3 px-3 text-[#FFFFFF] placeholder-[#FFFFFF]/50 outline-none"
                />
              </div>

              {showDeliveryDropdown && (
                <div className="absolute z-20 w-full mt-2 bg-[#24224A] rounded-2xl shadow-xl border border-[#FFFFFF]/20 max-h-60 overflow-y-auto p-2">
                  <div 
                    onClick={() => handleSelectDelivery(null)} 
                    className="p-3 bg-[#24224A] hover:bg-[#C54897] rounded-xl cursor-pointer transition-colors border-b border-[#FFFFFF]/10 mb-2"
                  >
                    <p className="text-[#FFFFFF]">⏳ En attente (Assigner plus tard)</p>
                  </div>

                  {filteredDeliveries.length > 0 ? filteredDeliveries.map(d => (
                    <div key={d.id} onClick={() => handleSelectDelivery(d)} className="p-3 hover:bg-[#C54897] rounded-xl cursor-pointer transition-colors border-b border-[#FFFFFF]/10 last:border-0">
                      <p className="text-[#FFFFFF]">{d.firstname} {d.lastname || ''}</p>
                      <p className="text-sm text-[#FFFFFF]">{d.telephone}</p>
                    </div>
                  )) : (
                    deliverySearch.length > 0 && <div className="p-4 text-center text-[#FFB930] text-sm">Aucun livreur trouvé</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 mt-10 pt-10 border-t border-[#FFFFFF]/20">
          <button type="button" onClick={() => navigate(-1)} className="w-full sm:w-1/3 py-5 rounded-2xl text-[#FFFFFF] bg-[#24224A] border border-[#FFFFFF]/20 hover:bg-[#C54897] transition-colors">Annuler</button>
          
          <button type="submit" disabled={loading} className="w-full sm:w-2/3 bg-[#7CB888] hover:opacity-90 text-[#FFFFFF] py-5 rounded-[2rem] shadow-xl active:scale-[0.98] flex items-center justify-center gap-3 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all">
            {loading ? <div className="w-6 h-6 border-4 border-[#FFFFFF]/30 border-t-[#FFFFFF] rounded-full animate-spin"></div> : <><HiOutlineCheck size={24}/> Enregistrer la livraison</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddLivraison;