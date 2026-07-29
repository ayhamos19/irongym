import { Router } from 'express';
import crypto from 'crypto';
import { pool } from '../config/db.js';
import { requireLogin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireLogin, async (req, res) => {
  const [abos] = await pool.query('SELECT * FROM abonnements WHERE actif=1 ORDER BY prix ASC');
  const [[monAbo]] = await pool.query(
    `SELECT ma.*, a.nom as abo_nom, a.description FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id WHERE ma.user_id=? AND ma.statut='actif' ORDER BY ma.date_fin DESC LIMIT 1`,
    [req.auth.id]
  );

  let history;
  if (['admin', 'subadmin'].includes(req.auth.role)) {
    [history] = await pool.query(
      `SELECT ma.*, a.nom as abo_nom, u.prenom, u.nom FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id JOIN users u ON u.id=ma.user_id ORDER BY ma.date_debut DESC LIMIT 30`
    );
  } else {
    [history] = await pool.query(
      `SELECT ma.*, a.nom as abo_nom FROM membres_abonnements ma JOIN abonnements a ON a.id=ma.abonnement_id WHERE ma.user_id=? ORDER BY ma.date_debut DESC`,
      [req.auth.id]
    );
  }
  res.json({ abonnements: abos, monAbonnement: monAbo || null, historique: history });
});

// GET /api/abonnements/:id — for payment summary
router.get('/:id', requireLogin, async (req, res) => {
  const [[abo]] = await pool.query('SELECT * FROM abonnements WHERE id=? AND actif=1', [Number(req.params.id)]);
  if (!abo) return res.status(404).json({ error: 'Cette formule est introuvable ou inactive.' });
  res.json({ abonnement: abo });
});

// POST /api/abonnements/:id/payer — process a (simulated) card payment
router.post('/:id/payer', requireLogin, async (req, res) => {
  if (['admin', 'subadmin'].includes(req.auth.role)) {
    return res.status(403).json({ error: 'Les administrateurs ne peuvent pas acheter un abonnement.' });
  }
  const aboId = Number(req.params.id);
  const [[abo]] = await pool.query('SELECT * FROM abonnements WHERE id=? AND actif=1', [aboId]);
  if (!abo) return res.status(404).json({ error: 'Cette formule est introuvable ou inactive.' });

  const { card_name, card_number, expiry, cvv } = req.body || {};
  const errors = [];
  const digits = (card_number || '').replace(/\D+/g, '');
  const cvvDigits = (cvv || '').replace(/\D+/g, '');
  if (!card_name) errors.push('Le nom sur la carte est obligatoire.');
  if (digits.length < 13 || digits.length > 19) errors.push('Le numéro de carte est invalide.');
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry || '')) errors.push("La date d'expiration doit être au format MM/AA.");
  if (cvvDigits.length < 3 || cvvDigits.length > 4) errors.push('Le code CVV est invalide.');
  if (errors.length) return res.status(400).json({ errors });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query("UPDATE membres_abonnements SET statut='expire' WHERE user_id=? AND statut='actif'", [req.auth.id]);

    const debut = new Date();
    const fin = new Date(debut.getTime() + abo.duree_jours * 86400000);
    const fmt = (d) => d.toISOString().slice(0, 10);
    const reference = 'PAY-' + crypto.randomBytes(5).toString('hex').toUpperCase();

    await conn.query(
      'INSERT INTO paiements (user_id, abonnement_id, montant, methode, reference) VALUES (?,?,?,?,?)',
      [req.auth.id, abo.id, abo.prix, 'carte', reference]
    );
    await conn.query(
      'INSERT INTO membres_abonnements (user_id, abonnement_id, date_debut, date_fin) VALUES (?,?,?,?)',
      [req.auth.id, abo.id, fmt(debut), fmt(fin)]
    );
    await conn.commit();
    res.json({ message: `Paiement confirmé. Votre abonnement "${abo.nom}" est actif jusqu'au ${fmt(fin).split('-').reverse().join('/')}.`, reference });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ errors: ['Paiement impossible pour le moment. Veuillez réessayer.'] });
  } finally {
    conn.release();
  }
});

export default router;
