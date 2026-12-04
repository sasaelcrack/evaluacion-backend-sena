const service = require('../services/auth.service');
const { AppError } = require('../utils/validation');

async function register(req, res) { res.status(201).json(await service.register(req.body)); }
async function verifyByEmail(req, res) { res.json(await service.verifyByEmail(req.body)); }
async function verifyByLink(req, res) { res.json(await service.verifyByLink(req.query.token)); }
async function resendVerification(req, res) { res.json(await service.resendVerification(req.body)); }
async function login(req, res) { res.json(await service.login(req.body)); }
async function beginGoogle(_req, res) { res.redirect(302, await service.beginOAuth('google')); }
async function googleCallback(req, res) { res.redirect(302, await service.finishOAuth('google', req.query)); }
async function beginFacebook(_req, res) { res.redirect(302, await service.beginOAuth('facebook')); }
async function facebookCallback(req, res) { res.redirect(302, await service.finishOAuth('facebook', req.query)); }
async function exchangeOAuthCode(req, res) { res.json(await service.exchangeOAuthCode(req.body)); }
function oauthResult(req, res, next) {
  const code = req.query.codigo;
  if (typeof code !== 'string' || !code) return next(new AppError(400, 'No se recibió un código OAuth.'));
  res.status(200).json({ mensaje: 'Código OAuth de un solo uso. Canjéalo en POST /api/auth/oauth/token.', codigo: code });
}
async function profile(req, res) { res.json(await service.profile(req.user)); }

module.exports = { register, verifyByEmail, verifyByLink, resendVerification, login, beginGoogle,
  googleCallback, beginFacebook, facebookCallback, exchangeOAuthCode, oauthResult, profile };
