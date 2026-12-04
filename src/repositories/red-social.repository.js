const { getDatabase } = require('../config/database');

async function list() {
  const sql = getDatabase();
  return sql`SELECT id, nombre FROM personal_management.red_social ORDER BY nombre`;
}
async function create(nombre) {
  const sql = getDatabase();
  const rows = await sql`INSERT INTO personal_management.red_social (nombre) VALUES (${nombre}) RETURNING id, nombre`;
  return rows[0];
}
async function update(id, nombre) {
  const sql = getDatabase();
  const rows = await sql`UPDATE personal_management.red_social SET nombre = ${nombre} WHERE id = ${id} RETURNING id, nombre`;
  return rows[0] || null;
}
async function remove(id) {
  const sql = getDatabase();
  const rows = await sql`DELETE FROM personal_management.red_social WHERE id = ${id} RETURNING id`;
  return Boolean(rows[0]);
}
module.exports = { list, create, update, remove };
