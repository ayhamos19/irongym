import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireLogin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { ah } from '../middleware/asyncHandler.js';

const router = Router();
const strip = (u) => { if (!u) return u; const { password, ...rest } = u; return rest; };

router.get('/', requireLogin, ah(async (req, res) => {
  const [[user]] = await pool.query('SELECT * FROM users WHERE id=?', [req.auth.id]);
  const [mesCours] = await pool.query(
    `SELECT c.*, ic.date_inscription FROM cours c JOIN inscriptions_cours ic ON ic.cours_id = c.id WHERE ic.user_id = ? ORDER BY c.date_heure DESC LIMIT 5`,
    [req.auth.id]
  );
  const [mesAbos] = await pool.query(
    `SELECT ma.*, a.nom as abo_nom FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id WHERE ma.user_id=? ORDER BY ma.date_debut DESC LIMIT 3`,
    [req.auth.id]
  );
  res.json({ user: strip(user), mesCours, mesAbonnements: mesAbos });
}));

router.put('/', requireLogin, (req, res, next) => { req.uploadPrefix = `user_${req.auth.id}`; next(); }, upload.single('photo'), ah(async (req, res) => {
  const [[user]] = await pool.query('SELECT * FROM users WHERE id=?', [req.auth.id]);
  const { nom, prenom, telephone, objectif, date_naissance, sexe, password, confirm } = req.body || {};

  const errors = [];
  if (!nom) errors.push('Le nom est obligatoire.');
  if (!prenom) errors.push('Le prénom est obligatoire.');
  if (password && password.length < 6) errors.push('Mot de passe trop court (min. 6 caractères).');
  if (date_naissance && new Date(date_naissance) > new Date()) errors.push('La date de naissance est invalide.');
  if (sexe && !['homme', 'femme', 'autre', 'non_precise'].includes(sexe)) errors.push('Le sexe est invalide.');
  if (password && password !== confirm) errors.push('Les mots de passe ne correspondent pas.');
  if (errors.length) return res.status(400).json({ errors });

  const photo = req.file ? req.file.filename : user.photo;

  if (password) {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'UPDATE users SET nom=?, prenom=?, telephone=?, objectif=?, date_naissance=?, sexe=?, photo=?, password=? WHERE id=?',
      [nom, prenom, telephone || '', objectif || 'remise_en_forme', date_naissance || null, sexe || 'non_precise', photo, hash, req.auth.id]
    );
  } else {
    await pool.query(
      'UPDATE users SET nom=?, prenom=?, telephone=?, objectif=?, date_naissance=?, sexe=?, photo=? WHERE id=?',
      [nom, prenom, telephone || '', objectif || 'remise_en_forme', date_naissance || null, sexe || 'non_precise', photo, req.auth.id]
    );
  }

  const [[updated]] = await pool.query('SELECT * FROM users WHERE id=?', [req.auth.id]);
  res.json({ user: strip(updated), message: 'Profil mis à jour avec succès ! ✅' });
}));

export default router;
