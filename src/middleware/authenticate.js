const crypto = require('node:crypto');
const { AppError } = require('../utils/validation');

function unauthorized() {
  return new AppError(401, 'Token ausente, inválido o expirado.');
}

function authenticate(req, _res, next) {
  try {
    const header = req.get('authorization') || '';
    const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(header);
    if (!match) throw unauthorized();
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET no está configurado.');

    const token = match[1];
    const [encodedHeader, encodedPayload, signature] = token.split('.');
    const headerData = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (headerData.alg !== 'HS256' || !payload || typeof payload !== 'object') throw unauthorized();

    const expected = crypto.createHmac('sha256', secret).update(`${encodedHeader}.${encodedPayload}`).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw unauthorized();
    if (!Number.isFinite(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) throw unauthorized();
    if (payload.nbf != null && (!Number.isFinite(payload.nbf) || payload.nbf > Math.floor(Date.now() / 1000))) throw unauthorized();

    const accountId = payload.id ?? payload.sub;
    const email = payload.email ?? payload.correo;
    if (accountId == null || typeof email !== 'string') throw unauthorized();
    req.user = { id: accountId, email };
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    if (error instanceof SyntaxError || error instanceof TypeError) return next(unauthorized());
    return next(error);
  }
}

module.exports = { authenticate };
