const jwt = require('jsonwebtoken');

const JWT_SECRET = 'mcdjamal_secret_key_2026';

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Accès non autorisé' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
}

function requireProducer(req, res, next) {
  if (req.userRole !== 'producer') {
    return res.status(403).json({ error: 'Accès réservé aux producteurs' });
  }
  next();
}

module.exports = { authenticate, requireProducer, JWT_SECRET };