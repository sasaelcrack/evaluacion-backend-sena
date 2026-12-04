class AppError extends Error {
  constructor(status, message, detalles = []) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}

function validationError(campo, mensaje) {
  return new AppError(400, 'La solicitud contiene campos inválidos.', [{ campo, mensaje }]);
}

function requiredText(value, campo, maxLength) {
  if (typeof value !== 'string' || value.trim().length === 0) throw validationError(campo, 'Este campo es obligatorio.');
  const normalized = value.trim();
  if (normalized.length > maxLength) throw validationError(campo, `No puede superar ${maxLength} caracteres.`);
  return normalized;
}

function positiveId(value, campo = 'id') {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) throw validationError(campo, 'Debe ser un entero positivo.');
  return number;
}

function birthDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw validationError('fecha_nacimiento', 'Use el formato YYYY-MM-DD.');
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) throw validationError('fecha_nacimiento', 'Debe ser una fecha real.');
  if (date > new Date(new Date().toISOString().slice(0, 10))) throw validationError('fecha_nacimiento', 'No puede ser futura.');
  return value;
}

function phoneNumber(value) {
  if (typeof value !== 'string' || !/^\+?\d{7,15}$/.test(value)) throw validationError('numero', 'Use de 7 a 15 dígitos y, opcionalmente, + inicial.');
  return value;
}

function phoneType(value) {
  const allowed = ['Celular', 'Fijo', 'Trabajo', 'Otro'];
  if (!allowed.includes(value)) throw validationError('tipo', `Debe ser uno de: ${allowed.join(', ')}.`);
  return value;
}

function httpUrl(value, campo = 'url_perfil') {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) throw validationError(campo, 'Debe comenzar por http:// o https://.');
  try { new URL(value); } catch { throw validationError(campo, 'Debe ser una URL válida.'); }
  if (value.length > 255) throw validationError(campo, 'No puede superar 255 caracteres.');
  return value;
}

module.exports = { AppError, validationError, requiredText, positiveId, birthDate, phoneNumber, phoneType, httpUrl };
