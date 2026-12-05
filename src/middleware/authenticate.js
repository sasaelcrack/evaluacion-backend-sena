const { AppError } = require('../utils/errors');
const jwt = require('jsonwebtoken');

function authenticate(req, _res, next) {
  try {
    const match = /^Bearer (\S+)$/.exec(req.get('authorization') || '');
    if (!match) throw new AppError(401, 'Token ausente, inválido o expirado.');
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET no está configurado.');
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const id = payload.id ?? payload.sub;
    const email = payload.email ?? payload.correo;
    if (id == null || typeof email !== 'string') throw new Error('Claims del token incompletos.');
    req.user = { id, email };
    req.bearerToken = match[1];
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' || error.name === 'NotBeforeError') {
      return next(new AppError(401, 'Token ausente, inválido o expirado.'));
    }
    next(error);
  }
}
module.exports = { authenticate };
