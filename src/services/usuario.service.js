function dateOnly(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function ageFrom(dateValue) {
  const [year, month, day] = dateOnly(dateValue).split('-').map(Number);
  const today = new Date();
  let age = today.getUTCFullYear() - year;
  if (today.getUTCMonth() + 1 < month || (today.getUTCMonth() + 1 === month && today.getUTCDate() < day)) age -= 1;
  return age;
}

function withAge(person) {
  return { ...person, fecha_nacimiento: dateOnly(person.fecha_nacimiento), edad: ageFrom(person.fecha_nacimiento) };
}

const usuarioRepository = require('../repositories/usuario.repository');
const telefonoRepository = require('../repositories/telefono.repository');
const perfilRepository = require('../repositories/perfil-social.repository');
const { Usuario } = require('../domain/entities');
const { AppError } = require('../utils/validation');

async function listUsers() { return (await usuarioRepository.listActive()).map(withAge); }
async function getUser(id) {
  const person = await usuarioRepository.findActiveById(id);
  if (!person) throw new AppError(404, 'No se encontró la persona.');
  const [telefonos, perfilesSociales] = await Promise.all([telefonoRepository.listByUser(id), perfilRepository.listByUser(id)]);
  return { ...withAge(person), telefonos, perfiles_sociales: perfilesSociales };
}
async function listAllComplete() { return (await usuarioRepository.findActiveComplete()).map(withAge); }
async function createUser(data) { return withAge(await usuarioRepository.create(new Usuario(data))); }
async function updateUser(id, data) {
  const updated = await usuarioRepository.update(id, new Usuario(data));
  if (!updated) throw new AppError(404, 'No se encontró la persona activa.');
  return withAge(updated);
}
async function deleteUser(id) {
  if (!(await usuarioRepository.deactivate(id))) throw new AppError(404, 'No se encontró la persona activa.');
  return { mensaje: 'Persona desactivada correctamente.' };
}
module.exports = { listUsers, getUser, listAllComplete, createUser, updateUser, deleteUser };
