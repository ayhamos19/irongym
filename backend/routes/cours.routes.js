import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireLogin, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/cours — list (upcoming, active) with filters
router.get('/', requireLogin, async (req, res) => {
  const { search = '', categorie = '' } = req.query;
  const where = ['c.actif = 1', 'c.date_heure > NOW()'];
  const params = [];
  if (search) { where.push('c.titre LIKE ?'); params.push(`%${search}%`); }
  if (categorie) { where.push('c.categorie = ?'); params.push(categorie); }

  const [cours] = await pool.query(
    `SELECT c.*, (SELECT COUNT(*) FROM inscriptions_cours WHERE cours_id=c.id) AS inscrits
     FROM cours c WHERE ${where.join(' AND ')} ORDER BY c.date_heure ASC`,
    params
  );
  const [mine] = await pool.query('SELECT cours_id FROM inscriptions_cours WHERE user_id=?', [req.auth.id]);
  res.json({ cours, mesInscriptions: mine.map((r) => r.cours_id) });
});

// GET /api/cours/:id — detail
router.get('/:id', requireLogin, async (req, res) => {
  const id = Number(req.params.id);
  const [[c]] = await pool.query(
    `SELECT c.*, (SELECT COUNT(*) FROM inscriptions_cours WHERE cours_id=c.id) AS inscrits FROM cours c WHERE c.id=?`,
    [id]
  );
  if (!c) return res.status(404).json({ error: 'Cours introuvable.' });

  const [[chk]] = await pool.query('SELECT id FROM inscriptions_cours WHERE user_id=? AND cours_id=?', [req.auth.id, id]);

  let inscrits = [];
  if (['admin', 'subadmin'].includes(req.auth.role)) {
    const [rows] = await pool.query(
      `SELECT u.id, u.nom, u.prenom, u.email, ic.date_inscription FROM users u JOIN inscriptions_cours ic ON ic.user_id=u.id WHERE ic.cours_id=?`,
      [id]
    );
    inscrits = rows;
  }
  res.json({ cours: c, isInscrit: !!chk, participants: inscrits });
});

// POST /api/cours (admin) — create
router.post('/', requireLogin, requireAdmin, async (req, res) => {
  const { titre, description, coach, categorie, capacite_max, duree_minutes, date_heure } = req.body || {};
  const errors = [];
  if (!titre) errors.push('Le titre est obligatoire.');
  if (!coach) errors.push('Le coach est obligatoire.');
  if (!date_heure) errors.push('La date/heure est obligatoire.');
  if (errors.length) return res.status(400).json({ errors });

  const [result] = await pool.query(
    `INSERT INTO cours (titre, description, coach, categorie, capacite_max, duree_minutes, date_heure) VALUES (?,?,?,?,?,?,?)`,
    [titre, description || '', coach, categorie || 'autre', Number(capacite_max) || 20, Number(duree_minutes) || 60, date_heure]
  );
  res.status(201).json({ id: result.insertId, message: 'Cours ajouté avec succès ! 🎉' });
});

// PUT /api/cours/:id (admin) — update
router.put('/:id', requireLogin, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [[c]] = await pool.query('SELECT * FROM cours WHERE id=?', [id]);
  if (!c) return res.status(404).json({ error: 'Cours introuvable.' });

  const { titre, description, coach, categorie, capacite_max, duree_minutes, date_heure, actif } = req.body || {};
  if (!titre || !coach || !date_heure) return res.status(400).json({ errors: ['Veuillez remplir tous les champs obligatoires.'] });

  await pool.query(
    `UPDATE cours SET titre=?, description=?, coach=?, categorie=?, capacite_max=?, duree_minutes=?, date_heure=?, actif=? WHERE id=?`,
    [titre, description || '', coach, categorie || 'autre', Number(capacite_max) || 20, Number(duree_minutes) || 60, date_heure, actif ? 1 : 0, id]
  );
  res.json({ message: 'Cours modifié avec succès ! ✅' });
});

// DELETE /api/cours/:id (admin)
router.delete('/:id', requireLogin, requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM cours WHERE id=?', [Number(req.params.id)]);
  res.json({ message: 'Cours supprimé.' });
});

// POST /api/cours/:id/inscrire
router.post('/:id/inscrire', requireLogin, async (req, res) => {
  const id = Number(req.params.id);
  const [[c]] = await pool.query('SELECT * FROM cours WHERE id=? AND actif=1', [id]);
  if (!c) return res.status(404).json({ error: 'Cours introuvable.' });

  const [[{ n }]] = await pool.query('SELECT COUNT(*) as n FROM inscriptions_cours WHERE cours_id=?', [id]);
  if (n >= c.capacite_max) return res.status(400).json({ error: 'Ce cours est complet.' });

  try {
    await pool.query('INSERT IGNORE INTO inscriptions_cours (user_id, cours_id) VALUES (?,?)', [req.auth.id, id]);
    res.json({ message: 'Inscription confirmée ! À bientôt 💪' });
  } catch {
    res.status(409).json({ error: 'Vous êtes déjà inscrit.' });
  }
});

// DELETE /api/cours/:id/inscrire — desinscrit
router.delete('/:id/inscrire', requireLogin, async (req, res) => {
  await pool.query('DELETE FROM inscriptions_cours WHERE user_id=? AND cours_id=?', [req.auth.id, Number(req.params.id)]);
  res.json({ message: 'Vous avez été désinscrit du cours.' });
});

export default router;
