const { AppError } = require('../utils/errors');

async function obtenerPersonasActivas(token) {
  const baseUrl = process.env.GESTION_API_URL;
  if (!baseUrl) throw new AppError(500, 'Falta configurar GESTION_API_URL.');

  let url;
  try { url = new URL('/api/usuarios/activos/completo', baseUrl); }
  catch { throw new AppError(500, 'GESTION_API_URL no es válida.'); }

  const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
  if (url.protocol !== 'https:' && !localHosts.has(url.hostname)) {
    throw new AppError(500, 'GESTION_API_URL debe usar HTTPS fuera del entorno local.');
  }

  const configuredTimeout = Number(process.env.GESTION_TIMEOUT_MS) || 90000;
  const timeout = Math.min(Math.max(configuredTimeout, 1000), 120000);
  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
      signal: AbortSignal.timeout(timeout)
    });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new AppError(503, 'El servicio de gestión tardó demasiado en responder.');
    }
    throw new AppError(502, 'No se pudo contactar el servicio de gestión.');
  }

  if (response.status === 401 || response.status === 403) {
    throw new AppError(401, 'Token ausente, inválido o expirado.');
  }
  if (!response.ok) {
    throw new AppError(response.status >= 500 ? 503 : 502, 'El servicio de gestión no pudo entregar las personas.');
  }
  let people;
  try { people = await response.json(); }
  catch { throw new AppError(502, 'El servicio de gestión devolvió una respuesta inválida.'); }
  if (!Array.isArray(people)) throw new AppError(502, 'El servicio de gestión devolvió un formato inválido.');
  return people;
}

module.exports = { obtenerPersonasActivas };
