class AppError extends Error {
  constructor(status, message, detalles = []) { super(message); this.status = status; this.detalles = detalles; }
}
function validationError(campo, mensaje) { return new AppError(400, 'La solicitud contiene campos inválidos.', [{ campo, mensaje }]); }
function normalizeEmail(value) {
  if (typeof value !== 'string' || /\s/.test(value)) throw validationError('correo', 'Debe ser un correo válido, sin espacios.');
  const email = value.toLowerCase();
  if (email.length > 254 || !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(email)) {
    throw validationError('correo', 'Debe ser un correo válido.');
  }
  return email;
}
function validatePassword(value) {
  if (typeof value !== 'string' || value.length < 8 || value.length > 256 || !/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/[0-9]/.test(value)) {
    throw validationError('password', 'Debe tener entre 8 y 256 caracteres, con una mayúscula, una minúscula y un número.');
  }
  return value;
}
function requiredText(value, campo, max = 100) {
  if (typeof value !== 'string' || !value.trim()) throw validationError(campo, 'Este campo es obligatorio.');
  const normalized = value.trim();
  if (normalized.length > max) throw validationError(campo, `No puede superar ${max} caracteres.`);
  return normalized;
}
module.exports = { AppError, validationError, normalizeEmail, validatePassword, requiredText };

