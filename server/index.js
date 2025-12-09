// index.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import './db/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import partnerRoutes from './routes/partnerRoutes.js';
import zoneRoutes from './routes/zoneRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { Server } from 'socket.io';
import http from 'http';
import { startWatcher } from './services/DeliveryWatcher.js';
import notificationRoutes from './routes/notificationRoutes.js';




dotenv.config(); // 👉 À appeler en haut avant d'utiliser process.env

const app = express();
const server = http.createServer(app);

export const io = new Server(server, {
  cors: { origin: "*" }
});

// ✅ Middleware
app.use(express.json());
app.use(cors());

// ✅ Headers CORS personnalisés
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// ✅ Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/tasks', taskRoutes);
//app.use('/api/notifications', notificationRoutes);

// ✅ Démarrer Socket.io Watcher
//startWatcher();


// ✅ Bon : démarrer via server.listen()
const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`🚀 Serveur HTTP + Socket lancé sur http://localhost:${port}`);
});
