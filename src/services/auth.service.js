const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const repository = require('../repositories/account.repository');
const emailService = require('./email.service');
const { Cuenta } = require('../models/cuenta.model');
const { hashPassword } = require('../utils/password');
const { AppError, normalizeEmail } = require('../utils/validation');
const { getStrategy } = require('../strategies/strategy.registry');

function digest(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function randomSecret() { return crypto.randomBytes(32).toString('base64url'); }
// El correo usa un codigo corto que la persona pueda escribir.
function verificationCode() { return String(crypto.randomInt(100000, 1000000)); }
function oauthCode(provider, state) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET no está configurado.');
  return crypto.createHmac('sha256', process.env.JWT_SECRET)
    .update(`oauth-code:${provider}:${state}`)
    .digest('base64url');
}
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
function ttl(name, fallback, max) {
  const parsed = Number(process.env[name] || fallback);
  if (!Number.isInteger(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}
function issueJwt(account) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET no está configurado.');
  return jwt.sign({ id: account.id, email: account.correo }, process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  });
}
async function deliverVerification(account, code) {
  try {
    await emailService.sendVerification({ toEmail: account.correo, name: account.nombre, code });
    return true;
  } catch (error) {
    console.error('No se pudo enviar el correo de verificación:', error);
    return false;
  }
}

async function register(data) {
  const account = new Cuenta(data);
  const { hash, salt } = await hashPassword(account.password);
  const code = verificationCode();
  const created = await repository.register(account, hash, salt, digest(code), ttl('VERIFICATION_CODE_TTL_SECONDS', 900, 900));
  const emailSent = await deliverVerification(created, code);
  return {
    mensaje: emailSent ? 'Cuenta creada. Revisa tu correo para verificarla.' : 'Cuenta creada, pero no se pudo enviar el correo. Solicita un reenvío.',
    correo_enviado: emailSent
  };
}

async function verifyByEmail(data) {
  const email = normalizeEmail(data.correo);
  if (typeof data.codigo !== 'string' || !data.codigo) throw new AppError(400, 'El código es obligatorio.', [{ campo: 'codigo', mensaje: 'Este campo es obligatorio.' }]);
  const valid = await repository.verifyCodeForEmail(email, digest(data.codigo));
  if (!valid) throw new AppError(400, 'El código es inválido, usado o vencido.');
  return { mensaje: 'Correo verificado correctamente.' };
}
async function verifyByLink(token) {
  if (typeof token !== 'string' || token.length < 20) throw new AppError(400, 'El token es inválido, usado o vencido.');
  const valid = await repository.verifyLink(digest(token));
  if (!valid) throw new AppError(400, 'El token es inválido, usado o vencido.');
  return { mensaje: 'Correo verificado correctamente.' };
}
async function resendVerification(data) {
  const email = normalizeEmail(data.correo);
  const account = await repository.findByEmail(email);
  if (account && !account.verificada) {
    const code = verificationCode();
    await repository.replaceVerification(account.id, digest(code), ttl('VERIFICATION_CODE_TTL_SECONDS', 900, 900));
    const emailSent = await deliverVerification(account, code);
    return { mensaje: emailSent ? 'Si la cuenta puede verificarse, recibirás un nuevo correo.' : 'No se pudo enviar el correo. Inténtalo más tarde.', correo_enviado: emailSent };
  }
  return { mensaje: 'Si la cuenta puede verificarse, recibirás un nuevo correo.', correo_enviado: false };
}
async function login(data) {
  const email = normalizeEmail(data.correo);
  if (typeof data.password !== 'string') throw new AppError(400, 'La contraseña es obligatoria.', [{ campo: 'password', mensaje: 'Este campo es obligatorio.' }]);
  const account = await getStrategy('email').authenticate(email, data.password);
  return { token: issueJwt(account), cuenta: { id: account.id, correo: account.correo, nombre: account.nombre } };
}

async function beginOAuth(provider) {
  const state = randomSecret();
  const authorizationUrl = getStrategy(provider).authorizationUrl(state);
  await repository.createState(provider, digest(state), ttl('OAUTH_STATE_TTL_SECONDS', 600, 600));
  return authorizationUrl;
}
function safeRedirect(code) {
  const base = process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado';
  const url = new URL(base);
  url.searchParams.set('codigo', code);
  return url.toString();
}
async function finishOAuth(provider, query) {
  const state = query.state;
  if (typeof state !== 'string' || !state) throw new AppError(400, 'El state OAuth es inválido o venció.');
  const stateUsed = await repository.consumeState(provider, digest(state));
  if (!stateUsed) {
    // Providers or browsers may retry the same callback. Reuse its pending
    // one-time code instead of turning an already completed login into an error.
    const repeatedCode = oauthCode(provider, state);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (await repository.hasActiveOAuthCode(digest(repeatedCode))) return safeRedirect(repeatedCode);
      await wait(100);
    }
    throw new AppError(400, 'El state OAuth es inválido, usado o vencido.');
  }
  if (query.error) throw new AppError(400, query.error === 'access_denied' ? 'La autenticación fue cancelada.' : 'El proveedor rechazó la autenticación.');
  if (typeof query.code !== 'string' || !query.code) throw new AppError(400, 'El proveedor no entregó un código de autorización.');

  const identity = await getStrategy(provider).authenticate(query.code);
  const linked = await repository.linkOAuthIdentity(provider, identity.subject, identity.email, identity.name);
  const oneTimeCode = oauthCode(provider, state);
  await repository.createOAuthCode(linked.id, digest(oneTimeCode), ttl('OAUTH_CODE_TTL_SECONDS', 300, 300));
  return safeRedirect(oneTimeCode);
}
async function exchangeOAuthCode(data) {
  if (typeof data.codigo !== 'string' || !data.codigo) throw new AppError(401, 'El código OAuth es inválido, usado o vencido.');
  const accountId = await repository.consumeOAuthCode(digest(data.codigo));
  if (!accountId) throw new AppError(401, 'El código OAuth es inválido, usado o vencido.');
  const account = await repository.findPublicById(accountId);
  if (!account) throw new AppError(401, 'El código OAuth es inválido, usado o vencido.');
  return { token: issueJwt(account), cuenta: { id: account.id, correo: account.correo, nombre: account.nombre } };
}
async function profile(user) {
  const id = Number(user.id);
  if (!Number.isInteger(id) || id < 1) throw new AppError(401, 'Token ausente, inválido o expirado.');
  const account = await repository.findPublicById(id);
  if (!account) throw new AppError(404, 'No se encontró la cuenta.');
  return { id: account.id, correo: account.correo, nombre: account.nombre, verificada: account.verificada, creada_en: account.creada_en };
}
module.exports = { register, verifyByEmail, verifyByLink, resendVerification, login, beginOAuth, finishOAuth, exchangeOAuthCode, profile };


