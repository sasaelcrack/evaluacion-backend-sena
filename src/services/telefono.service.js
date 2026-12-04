const { AppError, validationError } = require('../utils/validation');
const repository = require('../repositories/telefono.repository');
const { Telefono } = require('../domain/entities');

async function list() { return repository.list(); }
async function listByUser(usuarioId) { return repository.listByUser(usuarioId); }
async function create(data) { return repository.create(new Telefono(data)); }
async function update(id, data) {
  const item = new Telefono(data, { partial: true }).toRecord();
  const updated = await repository.update(id, item);
  if (!updated) throw new AppError(404, 'No se encontró el teléfono.');
  return updated;
}
async function remove(id) {
  if (!(await repository.remove(id))) throw new AppError(404, 'No se encontró el teléfono.');
  return { mensaje: 'Teléfono eliminado correctamente.' };
}
module.exports = { list, listByUser, create, update, remove };
