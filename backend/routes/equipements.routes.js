import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireLogin, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { ah } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', optionalAuth, ah(async (req, res) => {
  const { search = '', categorie = '', etat = '' } = req.query;
  const where = [];
  const params = [];
  if (search) { where.push('nom LIKE ?'); params.push(`%${search}%`); }
  if (categorie) { where.push('categorie = ?'); params.push(categorie); }
  if (etat) { where.push('etat = ?'); params.push(etat); }

  const [rows] = await pool.query(
    `SELECT * FROM equipements ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY categorie, nom`,
    params
  );
  res.json({ equipements: rows });
}));

router.post('/', requireLogin, requireAdmin, (req, res, next) => { req.uploadPrefix = 'equip'; next(); }, upload.single('image'), ah(async (req, res) => {
  const { nom, description, categorie, quantite, etat, date_achat } = req.body || {};
  const errors = [];
  if (!nom) errors.push('Le nom est obligatoire.');
  if (Number(quantite) < 1) errors.push('La quantité doit être au moins 1.');
  if (errors.length) return res.status(400).json({ errors });

  const image = req.file ? req.file.filename : null;
  const [result] = await pool.query(
    `INSERT INTO equipements (nom, description, categorie, quantite, etat, date_achat, image) VALUES (?,?,?,?,?,?,?)`,
    [nom, description || '', categorie || 'autre', Number(quantite) || 1, etat || 'bon', date_achat || null, image]
  );
  res.status(201).json({ id: result.insertId, message: 'Équipement ajouté avec succès ! ✅' });
}));

router.put('/:id', requireLogin, requireAdmin, (req, res, next) => { req.uploadPrefix = 'equip'; next(); }, upload.single('image'), ah(async (req, res) => {
  const id = Number(req.params.id);
  const [[e]] = await pool.query('SELECT * FROM equipements WHERE id=?', [id]);
  if (!e) return res.status(404).json({ error: 'Équipement introuvable.' });

  const { nom, description, categorie, quantite, etat, date_achat } = req.body || {};
  if (!nom) return res.status(400).json({ errors: ['Le nom est obligatoire.'] });

  const image = req.file ? req.file.filename : e.image;
  await pool.query(
    `UPDATE equipements SET nom=?, description=?, categorie=?, quantite=?, etat=?, date_achat=?, image=? WHERE id=?`,
    [nom, description || '', categorie || 'autre', Number(quantite) || 1, etat || 'bon', date_achat || null, image, id]
  );
  res.json({ message: 'Équipement modifié avec succès ! ✅' });
}));

router.delete('/:id', requireLogin, requireAdmin, ah(async (req, res) => {
  await pool.query('DELETE FROM equipements WHERE id=?', [Number(req.params.id)]);
  res.json({ message: 'Équipement supprimé.' });
}));

export default router;
