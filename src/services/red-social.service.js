const { AppError, requiredText } = require('../utils/validation');
const repository = require('../repositories/red-social.repository');
const { RedSocial } = require('../domain/entities');

async function list() { return repository.list(); }
async function create(data) { return repository.create(new RedSocial(data).nombre); }
async function update(id, data) {
  const updated = await repository.update(id, new RedSocial(data).nombre);
  if (!updated) throw new AppError(404, 'No se encontró la red social.');
  return updated;
}
async function remove(id) {
  if (!(await repository.remove(id))) throw new AppError(404, 'No se encontró la red social.');
  return { mensaje: 'Red social eliminada correctamente.' };
}
module.exports = { list, create, update, remove };
