import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireLogin, requireOwnerAdmin } from '../middleware/auth.js';
import { ah } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', requireLogin, requireOwnerAdmin, ah(async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, prenom, nom, email, telephone, date_inscription FROM users WHERE role='subadmin' ORDER BY date_inscription DESC"
  );
  res.json({ subadmins: rows });
}));

router.post('/', requireLogin, requireOwnerAdmin, ah(async (req, res) => {
  const { prenom, nom, email, telephone, password } = req.body || {};
  const errors = [];
  if (!prenom || !nom || !email || !password) errors.push('Prénom, nom, email et mot de passe sont obligatoires.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Email invalide.');
  if (password && password.length < 6) errors.push('Le mot de passe doit contenir au moins 6 caractères.');
  if (errors.length) return res.status(400).json({ errors });

  const [exists] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
  if (exists.length) return res.status(409).json({ errors: ['Cet email est déjà utilisé.'] });

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (nom, prenom, email, telephone, password, role) VALUES (?, ?, ?, ?, ?, 'subadmin')",
    [nom, prenom, email, telephone || '', hash]
  );
  res.status(201).json({ message: 'Sous-admin ajouté avec succès.' });
}));

router.post('/:id/demote', requireLogin, requireOwnerAdmin, ah(async (req, res) => {
  await pool.query("UPDATE users SET role='membre' WHERE id=? AND role='subadmin'", [Number(req.params.id)]);
  res.json({ message: 'Sous-admin converti en membre.' });
}));

router.delete('/:id', requireLogin, requireOwnerAdmin, ah(async (req, res) => {
  await pool.query("DELETE FROM users WHERE id=? AND role='subadmin'", [Number(req.params.id)]);
  res.json({ message: 'Sous-admin supprimé.' });
}));

export default router;
