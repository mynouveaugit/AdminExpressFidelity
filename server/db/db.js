// db.js
import mysql from "mysql2";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "", // ajoute ton mot de passe si nécessaire
  database: "deliverydb",
  waitForConnections: true,
  connectionLimit: 10, // max 10 connexions simultanées
  queueLimit: 0
});

// ✅ Test de connexion
db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Erreur de connexion à MySQL :", err);
  } else {
    console.log("✅ Connexion MySQL réussie");
    connection.release(); // libère la connexion
  }
});

export default db;
