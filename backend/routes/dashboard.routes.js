import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireLogin, requireAdmin } from '../middleware/auth.js';
import { ah } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', requireLogin, ah(async (req, res) => {
  const isAdmin = ['admin', 'subadmin'].includes(req.auth.role);
  const payload = { role: req.auth.role };

  if (isAdmin) {
    const [[{ n: totalMembres }]] = await pool.query("SELECT COUNT(*) n FROM users WHERE role='membre'");
    const [[{ n: totalCours }]] = await pool.query('SELECT COUNT(*) n FROM cours WHERE actif=1');
    const [[{ n: abosActifs }]] = await pool.query("SELECT COUNT(*) n FROM membres_abonnements WHERE statut='actif'");
    const [[{ n: totalEquip }]] = await pool.query('SELECT COUNT(*) n FROM equipements');
    payload.stats = { totalMembres, totalCours, abosActifs, totalEquip };
  } else {
    const [[{ n: mesInscriptions }]] = await pool.query('SELECT COUNT(*) n FROM inscriptions_cours WHERE user_id=?', [req.auth.id]);
    const [[monAbo]] = await pool.query(
      `SELECT ma.*, a.nom as abo_nom, a.prix FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id WHERE ma.user_id=? AND ma.statut='actif' ORDER BY ma.date_fin DESC LIMIT 1`,
      [req.auth.id]
    );
    payload.stats = { mesInscriptions, monAbo: monAbo || null };
  }

  const [prochainsCours] = await pool.query(
    `SELECT c.*, (SELECT COUNT(*) FROM inscriptions_cours WHERE cours_id=c.id) AS inscrits
     FROM cours c WHERE c.actif=1 AND c.date_heure > NOW() ORDER BY c.date_heure ASC LIMIT 6`
  );
  const [mesInscritsIds] = await pool.query('SELECT cours_id FROM inscriptions_cours WHERE user_id=?', [req.auth.id]);
  payload.prochainsCours = prochainsCours;
  payload.mesInscriptionsIds = mesInscritsIds.map((r) => r.cours_id);

  res.json(payload);
}));

router.get('/admin', requireLogin, requireAdmin, ah(async (req, res) => {
  const [[{ n: membres }]] = await pool.query("SELECT COUNT(*) n FROM users WHERE role='membre'");
  const [[{ n: admins }]] = await pool.query("SELECT COUNT(*) n FROM users WHERE role='admin'");
  const [[{ n: subadmins }]] = await pool.query("SELECT COUNT(*) n FROM users WHERE role='subadmin'");
  const [[{ n: cours }]] = await pool.query('SELECT COUNT(*) n FROM cours WHERE actif=1');
  const [[{ n: abonnements }]] = await pool.query("SELECT COUNT(*) n FROM membres_abonnements WHERE statut='actif'");
  const [[{ n: equipements }]] = await pool.query('SELECT COUNT(*) n FROM equipements');

  const [recentUsers] = await pool.query(
    'SELECT id, prenom, nom, email, role, date_inscription FROM users ORDER BY date_inscription DESC LIMIT 6'
  );
  const [recentAbos] = await pool.query(`
    SELECT ma.date_debut, ma.date_fin, ma.statut, a.nom AS abo_nom, u.prenom, u.nom
    FROM membres_abonnements ma
    JOIN abonnements a ON a.id = ma.abonnement_id
    JOIN users u ON u.id = ma.user_id
    ORDER BY ma.date_debut DESC LIMIT 6
  `);

  res.json({
    stats: { membres, admins, subadmins, cours, abonnements, equipements },
    recentUsers,
    recentAbos,
  });
}));

export default router;
