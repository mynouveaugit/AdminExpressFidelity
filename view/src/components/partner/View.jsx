import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function PartnerView() {
  const { id } = useParams();
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [rates, setRates] = useState([]); // 🔹 tarifs

  useEffect(() => {
    axios
      .get(`http://localhost:3000/api/partners/${id}`)
      .then((res) => {
        setPartner(res.data);
        console.log("Données partenaire:", res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur lors du fetch partenaire:", err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    axios
      .get(`http://localhost:3000/api/partners/${id}/rates`)
      .then((res) => {
        setRates(res.data || []);
        console.log("Données tarifs:", res.data);
      })
      .catch((err) => {
        console.error("Erreur lors du fetch des tarifs:", err);
      });
  }, [id]);




const handleDeleteDelivery = async (userId) => {
  if (!window.confirm("Voulez-vous vraiment supprimer ce livreur ?")) return;

  try {
    await axios.delete(`http://localhost:3000/api/partners/${id}/deliveries/${userId}`);
    alert("✅ Livreur supprimé avec succès !");

    // Mise à jour locale : on enlève le livreur du state
    setPartner((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
    }));
  } catch (err) {
    console.error("Erreur lors de la suppression du livreur :", err);
    alert(err.response?.data?.message || "❌ Échec de la suppression");
  }
};

  const handleRemoveVehicule = async (vehiculeId) => {
    if (!window.confirm("Voulez-vous vraiment retirer ce véhicule de ce partenaire ?")) return;

    try {
      await axios.delete(
        `http://localhost:3000/api/partners/manual/vehicules/${partner.details.id_partner}/${vehiculeId}`
      );

      alert("✅ Véhicule retiré avec succès !");
      // Mise à jour locale (on enlève le véhicule du state)
      setPartner((prev) => ({
        ...prev,
        vehicules: prev.vehicules.filter((v) => v.IdVehicule !== vehiculeId),
      }));
    } catch (err) {
      console.error("Erreur lors de la suppression du véhicule:", err);
      alert(err.response?.data?.message || "❌ Échec de la suppression");
    }
  };
    const handleDeleteRate = async (rateId) => {
    if (!window.confirm("⚠️ Voulez-vous vraiment supprimer ce tarif ?")) return;

    try {
      const res = await axios.delete(`http://localhost:3000/api/partners/rates/${rateId}`);

      if (res.status === 200) {
        alert("✅ Tarif supprimé avec succès !");
        // 🔄 Met à jour la liste localement
        setRates((prev) => prev.filter((r) => r.id_tarif !== rateId));
      } else {
        alert(res.data.message || "Erreur lors de la suppression du tarif.");
      }
    } catch (err) {
      console.error("Erreur suppression tarif :", err);
      alert(err.response?.data?.message || "Erreur serveur lors de la suppression.");
    }
  };

  if (loading) return <p>⏳ Chargement...</p>;
  if (!partner) return <p>❌ Partenaire introuvable</p>;

  return (
    <div className="max-w-6xl mx-auto bg-white p-8 shadow rounded-xl">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">
        Partenaire : {partner.nom_partner}
      </h2>

      {/* Infos générales */}
      <div className="space-y-2 text-gray-700 mb-6">
        <p><strong>📌 ID:</strong> {partner.id_partner}</p>
        <p><strong>📊 Taux de réussite:</strong> {partner.success_rate}</p>
        <p><strong>⏱️ Respect délais:</strong> {partner.deadline}</p>
        <p><strong>🏷️ Type:</strong> <span className="capitalize">{partner.type_partner}</span></p>
      </div>

      {/* Affichage dynamique selon type */}
      {partner.type_partner === "application" && partner.details && (
        <>
          <h3 className="text-xl font-semibold mb-4">⚙️ Détails Application</h3>
          <div className="space-y-2 text-gray-700">
            <p><strong>create_request_task:</strong> {partner.details.create_request_task}</p>
            <p><strong>fetch_request_task:</strong> {partner.details.fetch_request_task}</p>
            <p><strong>get_order_request:</strong> {partner.details.get_order_request}</p>
            <p><strong>tarif_request:</strong> {partner.details.tarif_request}</p>
            <p><strong>webhook_url:</strong> {partner.details.webhook_url}</p>
            <p><strong>requete_webhook:</strong> {partner.details.requete_webhook}</p>
            <p><strong>token:</strong> {partner.details.token}</p>
          </div>
        </>
      )}

      {partner.type_partner === "manual" && partner.details && (
        <>
          <h3 className="text-xl font-semibold mb-4">🏢 Détails Structure (Manual)</h3>
          <div className="space-y-2 text-gray-700">
            <p><strong>Nom structure:</strong> {partner.details.nom_structure}</p>
            <p><strong>Adresse:</strong> {partner.details.adresse_structure}</p>
            <p><strong>Contact:</strong> {partner.details.contact_structure}</p>
            <p><strong>Numéro Immatricule:</strong> {partner.details.numero_immatricule}</p>
          </div>
        </>
      )}

      {partner.type_partner === "freelancer" && partner.details && (
        <>
          <h3 className="text-xl font-semibold mb-4">👤 Détails Freelance</h3>
          <div className="space-y-2 text-gray-700">
            <p>
              <strong>CNI:</strong>
              {partner.details.cni ? (
                <img
                  src={partner.details.cni}
                  alt="CNI"
                  className="w-64 border rounded mt-2"
                />
              ) : (
                " Non disponible"
              )}
            </p>
            <p><strong>Caution:</strong> {partner.details.caution}</p>
            <p><strong>Niveau de fiabilité:</strong> {partner.details.niveau_fiabilite}</p>
            <p><strong>Adresse:</strong> {partner.details.adresse_structure}</p>
            <p><strong>Contact:</strong> {partner.details.contact_structure}</p>
          </div>
        </>
      )}

      {/* 🔹 Tableau des véhicules */}
      <div className="mt-10">
        <h3 className="text-xl font-semibold mb-4">🚗 Véhicules associés</h3>
        {partner.vehicules && partner.vehicules.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">ID</th>
                  <th className="p-2 border">Nom</th>
                  <th className="p-2 border">Capacité</th>
                  <th className="p-2 border">Description</th>
                  <th className="p-2 border">Volume max</th>
                  <th className="p-2 border">Capacité min</th>
                  <th className="p-2 border">Volume min</th>
                  <th className="p-2 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {partner.vehicules.map((vehicule) => (
                  <tr key={vehicule.IdVehicule} className="text-center">
                    <td className="p-2 border">{vehicule.IdVehicule}</td>
                    <td className="p-2 border">{vehicule.NomVehicule}</td>
                    <td className="p-2 border">{vehicule.capacity}</td>
                    <td className="p-2 border">{vehicule.description}</td>
                    <td className="p-2 border">{vehicule.max_volume}</td>
                    <td className="p-2 border">{vehicule.min_capacity}</td>
                    <td className="p-2 border">{vehicule.min_volume}</td>
                    <td className="p-2 border">
                      <button
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        onClick={() => handleRemoveVehicule(vehicule.IdVehicule)}
                      >
                        ❌ Retirer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">Aucun véhicule associé à ce partenaire.</p>
        )}
      </div>

      {/* 🔹 Tableau des livreurs associés */}
    {/* 🔹 Tableau des livreurs associés */}
<div className="mt-8">
  <h3 className="text-xl font-semibold mb-4">👥 Livreurs associés</h3>
  {partner.users && partner.users.length > 0 ? (
    <div className="overflow-x-auto">
      <table className="w-full border border-gray-300 rounded-lg">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">Photo</th>
            <th className="p-2 border">Nom</th>
            <th className="p-2 border">Prénom</th>
            <th className="p-2 border">Email</th>
            <th className="p-2 border">Téléphone</th>
            <th className="p-2 border">Adresse</th>
            <th className="p-2 border">Ville</th>
            <th className="p-2 border">Pays</th>
            <th className="p-2 border">Action</th> {/* Nouvelle colonne */}
          </tr>
        </thead>
        <tbody>
          {partner.users.map((user) => (
            <tr key={user.id} className="text-center">
              <td className="p-2 border">
                <img
                  src={user.image}
                  alt={user.name}
                  className="w-12 h-12 rounded-full mx-auto"
                />
              </td>
              <td className="p-2 border">{user.name}</td>
              <td className="p-2 border">{user.firstname}</td>
              <td className="p-2 border">{user.email}</td>
              <td className="p-2 border">{user.phone_number}</td>
              <td className="p-2 border">{user.address}</td>
              <td className="p-2 border">{user.city}</td>
              <td className="p-2 border">{user.country}</td>
              <td className="p-2 border">
                <button
                  className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  onClick={() => handleDeleteDelivery(user.id)}
                >
                  ❌ Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="text-gray-500">Aucun livreur associé à ce partenaire.</p>
  )}
</div>
      {/* 🔹 Tableau des zones associées */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">🌍 Zones associées</h3>
        {partner.zones && partner.zones.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">ID Zone</th>
                  <th className="p-2 border">Pays</th>
                  <th className="p-2 border">Ville</th>
                </tr>
              </thead>
              <tbody>
                {partner.zones.map((zone) => (
                  <tr key={zone.id_zone} className="text-center">
                    <td className="p-2 border">{zone.id_zone}</td>
                    <td className="p-2 border">{zone.country}</td>
                    <td className="p-2 border">{zone.city}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">Aucune zone associée à ce partenaire.</p>
        )}
      </div>
 {/* 🔹 Tableau des TARIFS */}
      {/* 🔹 Tableau des tarifs */}
<div className="mt-8">
  <h3 className="text-xl font-semibold mb-4">💰 Tarifs du partenaire</h3>
  {rates && rates.length > 0 ? (
    <div className="overflow-x-auto">
      <table className="w-full border border-gray-300 rounded-lg">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">Zone départ</th>
            <th className="p-2 border">Zone arrivée</th>
            <th className="p-2 border">Pays départ</th>
            <th className="p-2 border">Pays arrivée</th>
            <th className="p-2 border">Poids min</th>
            <th className="p-2 border">Poids max</th>
            <th className="p-2 border">Tarif</th>
            <th className="p-2 border">Devise</th>
            <th className="p-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rates.map((rate) => (
            <tr key={rate.id_tarif} className="text-center">
              <td className="p-2 border">{rate.zone_depart}</td>
              <td className="p-2 border">{rate.zone_arrivee}</td>
              <td className="p-2 border">{rate.country_depart}</td>
              <td className="p-2 border">{rate.country_arrive}</td>
              <td className="p-2 border">{rate.min_poids}</td>
              <td className="p-2 border">{rate.max_poids}</td>
              <td className="p-2 border">{rate.tarif}</td>
              <td className="p-2 border">{rate.devise}</td>
              <td className="p-2 border space-x-2">
                <button
                  onClick={() =>
                    navigate(`/admin-dashboard/edit-rate/${rate.id_tarif}`)
                  }
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  ✏️ Modifier
                </button>
                <button
                  onClick={() => handleDeleteRate(rate.id_tarif)}
                  className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  ❌ Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="text-gray-500">Aucun tarif pour ce partenaire.</p>
  )}
</div>

      <div className="mt-6">
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate("/admin-dashboard/partner")}
        >
          ⬅️ Retour à la liste
        </button>
      </div>
    </div>
  );
}
