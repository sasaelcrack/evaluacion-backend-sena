const { getDatabase } = require('../config/database');

async function list() {
  const sql = getDatabase();
  return sql`SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS red
    FROM personal_management.perfil_social p JOIN personal_management.red_social r ON r.id = p.red_social_id
    ORDER BY p.usuario_id, r.nombre`;
}
async function listByUser(usuarioId) {
  const sql = getDatabase();
  return sql`SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS red
    FROM personal_management.perfil_social p JOIN personal_management.red_social r ON r.id = p.red_social_id
    WHERE p.usuario_id = ${usuarioId} ORDER BY r.nombre`;
}
async function create(item) {
  const sql = getDatabase();
  const rows = await sql`INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
    VALUES (${item.redSocialId}, ${item.usuarioId}, ${item.urlPerfil})
    RETURNING red_social_id, usuario_id, url_perfil`;
  return rows[0];
}
async function update(redSocialId, usuarioId, urlPerfil) {
  const sql = getDatabase();
  const rows = await sql`UPDATE personal_management.perfil_social SET url_perfil = ${urlPerfil}
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
    RETURNING red_social_id, usuario_id, url_perfil`;
  return rows[0] || null;
}
async function remove(redSocialId, usuarioId) {
  const sql = getDatabase();
  const rows = await sql`DELETE FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId} RETURNING red_social_id`;
  return Boolean(rows[0]);
}
module.exports = { list, listByUser, create, update, remove };
