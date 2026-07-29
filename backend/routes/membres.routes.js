import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireLogin, requireAdmin } from '../middleware/auth.js';

const router = Router();
const strip = (u) => { if (!u) return u; const { password, ...rest } = u; return rest; };

// GET /api/membres  (admin) — list with filters
router.get('/', requireLogin, requireAdmin, async (req, res) => {
  const { search = '', role = '', objectif = '' } = req.query;
  const where = [];
  const params = [];
  if (search) { where.push('(u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ?)'); params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (role) { where.push('u.role = ?'); params.push(role); }
  if (objectif) { where.push('u.objectif = ?'); params.push(objectif); }

  const sql = `SELECT u.*,
      (SELECT COUNT(*) FROM inscriptions_cours WHERE user_id=u.id) AS nb_cours,
      (SELECT ma.statut FROM membres_abonnements ma WHERE ma.user_id=u.id AND ma.statut='actif' ORDER BY ma.date_fin DESC LIMIT 1) AS abo_statut,
      (SELECT a.nom FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id WHERE ma.user_id=u.id AND ma.statut='actif' ORDER BY ma.date_fin DESC LIMIT 1) AS abo_nom
    FROM users u
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY u.date_inscription DESC`;

  const [rows] = await pool.query(sql, params);
  res.json({ membres: rows.map(strip) });
});

// GET /api/membres/:id  (admin) — detail + cours + abonnements
router.get('/:id', requireLogin, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [[m]] = await pool.query('SELECT * FROM users WHERE id=?', [id]);
  if (!m) return res.status(404).json({ error: 'Membre introuvable.' });
  const [cours] = await pool.query(
    `SELECT c.*, ic.date_inscription FROM cours c JOIN inscriptions_cours ic ON ic.cours_id=c.id WHERE ic.user_id=? ORDER BY c.date_heure DESC`,
    [id]
  );
  const [abos] = await pool.query(
    `SELECT ma.*, a.nom as abo_nom, a.prix FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id WHERE ma.user_id=? ORDER BY ma.date_debut DESC`,
    [id]
  );
  res.json({ membre: strip(m), cours, abonnements: abos });
});

// PUT /api/membres/:id (admin) — edit
router.put('/:id', requireLogin, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [[m]] = await pool.query('SELECT * FROM users WHERE id=?', [id]);
  if (!m) return res.status(404).json({ error: 'Membre introuvable.' });

  const isOwnerAdmin = req.auth.role === 'admin';
  if (!isOwnerAdmin && ['admin', 'subadmin'].includes(m.role)) {
    return res.status(403).json({ error: 'Vous ne pouvez pas modifier un administrateur.' });
  }

  const canManageRole = isOwnerAdmin && m.role !== 'admin';
  const { nom, prenom, telephone, date_naissance, sexe, objectif, password } = req.body || {};
  let { role } = req.body || {};
  role = canManageRole ? (role || m.role) : m.role;
  if (m.role === 'admin') role = 'admin';

  const errors = [];
  if (!nom || !prenom) errors.push('Le nom et prénom sont obligatoires.');
  if (date_naissance && new Date(date_naissance) > new Date()) errors.push('La date de naissance est invalide.');
  if (sexe && !['homme', 'femme', 'autre', 'non_precise'].includes(sexe)) errors.push('Le sexe est invalide.');
  if (!['membre', 'admin', 'subadmin'].includes(role)) errors.push('Le rôle est invalide.');
  if (!canManageRole && role !== m.role) errors.push('Vous ne pouvez pas modifier ce rôle.');
  if (errors.length) return res.status(400).json({ errors });

  if (password) {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'UPDATE users SET nom=?, prenom=?, telephone=?, date_naissance=?, sexe=?, objectif=?, role=?, password=? WHERE id=?',
      [nom, prenom, telephone || null, date_naissance || null, sexe || 'non_precise', objectif || 'remise_en_forme', role, hash, id]
    );
  } else {
    await pool.query(
      'UPDATE users SET nom=?, prenom=?, telephone=?, date_naissance=?, sexe=?, objectif=?, role=? WHERE id=?',
      [nom, prenom, telephone || null, date_naissance || null, sexe || 'non_precise', objectif || 'remise_en_forme', role, id]
    );
  }
  res.json({ message: 'Membre modifié avec succès ! ✅' });
});

// DELETE /api/membres/:id (admin)
router.delete('/:id', requireLogin, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.auth.id) return res.status(400).json({ error: 'Vous ne pouvez pas vous supprimer vous-même.' });

  const [[target]] = await pool.query('SELECT role FROM users WHERE id=?', [id]);
  if (!target) return res.status(404).json({ error: 'Membre introuvable.' });
  if (target.role === 'admin') return res.status(403).json({ error: "Le compte admin principal ne peut pas être supprimé." });
  if (target.role === 'subadmin' && req.auth.role !== 'admin') {
    return res.status(403).json({ error: 'Vous ne pouvez pas supprimer un sous-admin.' });
  }

  await pool.query('DELETE FROM users WHERE id=?', [id]);
  res.json({ message: 'Membre supprimé.' });
});

export default router;
