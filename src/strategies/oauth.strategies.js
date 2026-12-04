const { URL, URLSearchParams } = require('node:url');
const { AppError, normalizeEmail } = require('../utils/validation');

function graphVersion() {
  const version = process.env.FACEBOOK_GRAPH_VERSION || 'v27.0';
  if (!/^v\d+\.\d+$/.test(version)) throw new AppError(503, 'FACEBOOK_GRAPH_VERSION no es válida.');
  return version;
}

async function requestJson(url, options) {
  let response;
  try { response = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) }); }
  catch { throw new AppError(502, 'No se pudo completar la autenticación con el proveedor.'); }
  if (!response.ok) throw new AppError(502, 'El proveedor rechazó la autenticación.');
  try { return await response.json(); }
  catch { throw new AppError(502, 'El proveedor devolvió una respuesta no válida.'); }
}

class GoogleStrategy {
  get credentials() {
    const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret, GOOGLE_REDIRECT_URI: redirectUri } = process.env;
    if (!id || !secret || !redirectUri) throw new AppError(503, 'Google OAuth no está configurado.');
    return { id, secret, redirectUri };
  }
  authorizationUrl(state) {
    const { id, redirectUri } = this.credentials;
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({ client_id: id, redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' });
    return url.toString();
  }
  async authenticate(code) {
    const { id, secret, redirectUri } = this.credentials;
    const token = await requestJson('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirectUri, grant_type: 'authorization_code' })
    });
    if (!token.access_token) throw new AppError(502, 'Google no entregó un token de acceso.');
    const profile = await requestJson('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { authorization: `Bearer ${token.access_token}` }
    });
    if (!profile.sub || !profile.email || profile.email_verified !== true) {
      throw new AppError(400, 'Google no proporcionó una identidad con correo verificado.');
    }
    return { subject: String(profile.sub), email: normalizeEmail(profile.email), name: String(profile.name || 'Usuario de Google').trim().slice(0, 100) || 'Usuario de Google' };
  }
}

class FacebookStrategy {
  get credentials() {
    const { FACEBOOK_APP_ID: id, FACEBOOK_APP_SECRET: secret, FACEBOOK_REDIRECT_URI: redirectUri } = process.env;
    if (!id || !secret || !redirectUri) throw new AppError(503, 'Facebook OAuth no está configurado.');
    return { id, secret, redirectUri };
  }
  authorizationUrl(state) {
    const { id, redirectUri } = this.credentials;
    const url = new URL('https://www.facebook.com/' + graphVersion() + '/dialog/oauth');
    url.search = new URLSearchParams({ client_id: id, redirect_uri: redirectUri, response_type: 'code', scope: 'email public_profile', state });
    return url.toString();
  }
  async authenticate(code) {
    const { id, secret, redirectUri } = this.credentials;
    const tokenUrl = new URL('https://graph.facebook.com/' + graphVersion() + '/oauth/access_token');
    tokenUrl.search = new URLSearchParams({ client_id: id, client_secret: secret, redirect_uri: redirectUri, code });
    const token = await requestJson(tokenUrl.toString(), {});
    if (!token.access_token) throw new AppError(502, 'Facebook no entregó un token de acceso.');
    const profileUrl = new URL('https://graph.facebook.com/' + graphVersion() + '/me');
    profileUrl.search = new URLSearchParams({ fields: 'id,name,email', access_token: token.access_token });
    const profile = await requestJson(profileUrl.toString(), {});
    if (!profile.id) throw new AppError(502, 'Facebook no devolvió una identidad válida.');
    if (!profile.email) throw new AppError(400, 'Facebook no proporcionó un correo. Habilita el permiso de correo o usa otro método.');
    return { subject: String(profile.id), email: normalizeEmail(profile.email), name: String(profile.name || 'Usuario de Facebook').trim().slice(0, 100) || 'Usuario de Facebook' };
  }
}

module.exports = { GoogleStrategy, FacebookStrategy };




