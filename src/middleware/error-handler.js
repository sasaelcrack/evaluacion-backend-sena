const { AppError } = require('../utils/errors');
function notFound(_req, _res, next) { next(new AppError(404, 'Ruta no encontrada.')); }
function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  let status = error.status || (error.type === 'entity.parse.failed' ? 400 : 500);
  let message = status >= 500 ? 'Ocurrió un error interno.' : error.message;
  let detalles = Array.isArray(error.detalles) ? error.detalles : [];
  if (error.type === 'entity.parse.failed') {
    message = 'El cuerpo no contiene JSON válido.';
    detalles = [{ campo: 'body', mensaje: 'Revise la sintaxis JSON.' }];
  }
  if (status >= 500) console.error('Error de petición:', error);
  res.status(status).json({ error: message || 'Ocurrió un error interno.', detalles });
}
module.exports = { notFound, errorHandler };
