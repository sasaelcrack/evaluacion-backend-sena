const { AppError } = require('../utils/validation');
const repository = require('../repositories/perfil-social.repository');
const { PerfilSocial } = require('../domain/entities');

async function list() { return repository.list(); }
async function listByUser(usuarioId) { return repository.listByUser(usuarioId); }
async function create(data) { return repository.create(new PerfilSocial(data)); }
async function update(redId, userId, data) {
  const item = new PerfilSocial({ red_social_id: redId, usuario_id: userId, url_perfil: data.url_perfil });
  const updated = await repository.update(item.redSocialId, item.usuarioId, item.urlPerfil);
  if (!updated) throw new AppError(404, 'No se encontró el perfil social.');
  return updated;
}
async function remove(redId, userId) {
  if (!(await repository.remove(redId, userId))) throw new AppError(404, 'No se encontró el perfil social.');
  return { mensaje: 'Perfil social eliminado correctamente.' };
}
module.exports = { list, listByUser, create, update, remove };
