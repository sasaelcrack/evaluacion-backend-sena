const { AppError } = require('../utils/validation');

function validateBody(req, _res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError(400, 'El cuerpo debe ser un objeto JSON.', [{ campo: 'body', mensaje: 'Envíe un objeto JSON.' }]));
  }
  next();
}

function notFound(_req, _res, next) {
  next(new AppError(404, 'Ruta no encontrada.'));
}

function errorHandler(error, req, res, _next) {
  if (res.headersSent) return;
  let status = error.status || 500;
  let message = status >= 500 ? 'Ocurrió un error interno.' : error.message;
  let detalles = Array.isArray(error.detalles) ? error.detalles : [];

  if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'El cuerpo no contiene JSON válido.';
    detalles = [{ campo: 'body', mensaje: 'Revise la sintaxis JSON.' }];
  } else if (error.code === '23505') {
    status = 409;
    message = 'El registro ya existe.';
    detalles = [];
  } else if (error.code === '23503') {
    status = req.method === 'DELETE' ? 409 : 400;
    message = req.method === 'DELETE' ? 'El registro está asociado a otros datos.' : 'La referencia indicada no existe.';
    detalles = [];
  }

  if (status >= 500) console.error('Error de petición:', error);
  res.status(status).json({ error: message || 'Ocurrió un error interno.', detalles });
}

module.exports = { validateBody, notFound, errorHandler };
