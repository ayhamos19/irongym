import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { signToken, requireLogin } from '../middleware/auth.js';
import { ah } from '../middleware/asyncHandler.js';

const router = Router();

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function publicUser(u) {
  if (!u) return null;
  const { password, ...rest } = u;
  return rest;
}

router.post('/login', ah(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Veuillez remplir tous les champs.' });

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const token = signToken(user);
  res.cookie('irongym_token', token, COOKIE_OPTS);
  res.json({ user: publicUser(user), token, message: `Bienvenue, ${user.prenom} ! 💪` });
}));

router.post('/signup', ah(async (req, res) => {
  const {
    nom, prenom, email, telephone, date_naissance, sexe, objectif, password, confirm,
  } = req.body || {};

  const errors = [];
  if (!nom) errors.push('Le nom est obligatoire.');
  if (!prenom) errors.push('Le prénom est obligatoire.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Email invalide.');
  if (date_naissance && new Date(date_naissance) > new Date()) errors.push('La date de naissance est invalide.');
  if (sexe && !['homme', 'femme', 'autre', 'non_precise'].includes(sexe)) errors.push('Le sexe est invalide.');
  if (!password || password.length < 6) errors.push('Le mot de passe doit faire au moins 6 caractères.');
  if (password !== confirm) errors.push('Les mots de passe ne correspondent pas.');

  if (errors.length) return res.status(400).json({ errors });

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) return res.status(409).json({ errors: ['Cet email est déjà utilisé.'] });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    `INSERT INTO users (nom, prenom, email, telephone, date_naissance, sexe, objectif, password)
     VALUES (?,?,?,?,?,?,?,?)`,
    [nom, prenom, email, telephone || null, date_naissance || null, sexe || 'non_precise', objectif || 'remise_en_forme', hash]
  );

  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  const user = rows[0];
  const token = signToken(user);
  res.cookie('irongym_token', token, COOKIE_OPTS);
  res.status(201).json({ user: publicUser(user), token, message: `Bienvenue chez IronGym, ${prenom} ! 🎉` });
}));

router.post('/logout', (req, res) => {
  res.clearCookie('irongym_token');
  res.json({ ok: true });
});

router.get('/me', requireLogin, ah(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.auth.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  res.json({ user: publicUser(rows[0]) });
}));

export default router;
