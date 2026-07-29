import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret_in_production';

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

export function requireLogin(req, res, next) {
  const token = req.cookies?.irongym_token || (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Non authentifié.' });
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Session invalide ou expirée.' });
  }
}

export function optionalAuth(req, res, next) {
  const token = req.cookies?.irongym_token || (req.headers.authorization || '').replace('Bearer ', '');
  if (token) {
    try {
      req.auth = jwt.verify(token, JWT_SECRET);
    } catch {
      req.auth = null;
    }
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.auth || !['admin', 'subadmin'].includes(req.auth.role)) {
    return res.status(403).json({ error: "Accès réservé à l'administration." });
  }
  next();
}

export function requireOwnerAdmin(req, res, next) {
  if (!req.auth || req.auth.role !== 'admin') {
    return res.status(403).json({ error: "Accès réservé à l'administrateur principal." });
  }
  next();
}
