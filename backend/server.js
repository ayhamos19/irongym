import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureSchema } from './config/db.js';

import authRoutes from './routes/auth.routes.js';
import membresRoutes from './routes/membres.routes.js';
import coursRoutes from './routes/cours.routes.js';
import equipementsRoutes from './routes/equipements.routes.js';
import abonnementsRoutes from './routes/abonnements.routes.js';
import subadminsRoutes from './routes/subadmins.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import profilRoutes from './routes/profil.routes.js';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Safety net: log unexpected errors instead of letting Node crash the whole
// process (e.g. a brief network blip to the DB). Any route that forgot to be
// wrapped in ah() would otherwise take the entire site down for every user.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection (server kept alive):', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception (server kept alive):', err);
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/membres', membresRoutes);
app.use('/api/cours', coursRoutes);
app.use('/api/equipements', equipementsRoutes);
app.use('/api/abonnements', abonnementsRoutes);
app.use('/api/subadmins', subadminsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/profil', profilRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true, name: 'IronGym API' }));

// Centralized error handler — every route is wrapped in ah() so async errors
// (DB failures, etc.) land here as a normal JSON 500 instead of crashing.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || 'Erreur serveur, veuillez réessayer.' });
});

const PORT = process.env.PORT || 4000;
ensureSchema().finally(() => {
  app.listen(PORT, () => console.log(`IronGym API running on http://localhost:${PORT}`));
});
