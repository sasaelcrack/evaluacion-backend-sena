const { getDatabase } = require('../config/database');

async function list() {
  const sql = getDatabase();
  return sql`SELECT id, usuario_id, numero, tipo, activo FROM personal_management.telefono ORDER BY id`;
}
async function listByUser(usuarioId) {
  const sql = getDatabase();
  return sql`SELECT id, usuario_id, numero, tipo, activo FROM personal_management.telefono WHERE usuario_id = ${usuarioId} ORDER BY id`;
}
async function findById(id) {
  const sql = getDatabase();
  const rows = await sql`SELECT id, usuario_id, numero, tipo, activo FROM personal_management.telefono WHERE id = ${id}`;
  return rows[0] || null;
}
async function create(item) {
  const sql = getDatabase();
  const rows = await sql`INSERT INTO personal_management.telefono (usuario_id, numero, tipo) VALUES (${item.usuarioId}, ${item.numero}, ${item.tipo})
    RETURNING id, usuario_id, numero, tipo, activo`;
  return rows[0];
}
async function update(id, item) {
  const sql = getDatabase();
  const current = await findById(id);
  if (!current) return null;
  const rows = await sql`UPDATE personal_management.telefono SET
    usuario_id = ${item.usuarioId ?? current.usuario_id}, numero = ${item.numero ?? current.numero}, tipo = ${item.tipo ?? current.tipo},
    activo = ${item.activo ?? current.activo}
    WHERE id = ${id} RETURNING id, usuario_id, numero, tipo, activo`;
  return rows[0] || null;
}
async function remove(id) {
  const sql = getDatabase();
  const rows = await sql`DELETE FROM personal_management.telefono WHERE id = ${id} RETURNING id`;
  return Boolean(rows[0]);
}
module.exports = { list, listByUser, findById, create, update, remove };
