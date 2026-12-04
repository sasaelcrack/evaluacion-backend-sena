const { getDatabase } = require('../config/database');

async function listActive() {
  const sql = getDatabase();
  return sql`SELECT id, nombres, apellidos, fecha_nacimiento, ciudad, estado FROM personal_management.usuario WHERE estado = 1 ORDER BY id`;
}

async function findActiveById(id) {
  const sql = getDatabase();
  const rows = await sql`SELECT id, nombres, apellidos, fecha_nacimiento, ciudad, estado FROM personal_management.usuario WHERE id = ${id} AND estado = 1`;
  return rows[0] || null;
}

async function findActiveComplete() {
  const sql = getDatabase();
  return sql`
    SELECT u.id, u.nombres, u.apellidos, u.fecha_nacimiento, u.ciudad,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'numero', t.numero, 'tipo', t.tipo, 'activo', t.activo) ORDER BY t.id)
        FROM personal_management.telefono t WHERE t.usuario_id = u.id), '[]'::jsonb) AS telefonos,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('red_social_id', r.id, 'red', r.nombre, 'url_perfil', p.url_perfil) ORDER BY r.nombre)
        FROM personal_management.perfil_social p JOIN personal_management.red_social r ON r.id = p.red_social_id
        WHERE p.usuario_id = u.id), '[]'::jsonb) AS perfiles_sociales
    FROM personal_management.usuario u WHERE u.estado = 1 ORDER BY u.id`;
}

async function create(person) {
  const sql = getDatabase();
  const rows = await sql`INSERT INTO personal_management.usuario (nombres, apellidos, fecha_nacimiento, ciudad)
    VALUES (${person.nombres}, ${person.apellidos}, ${person.fechaNacimiento}, ${person.ciudad})
    RETURNING id, nombres, apellidos, fecha_nacimiento, ciudad, estado`;
  return rows[0];
}

async function update(id, person) {
  const sql = getDatabase();
  const rows = await sql`UPDATE personal_management.usuario
    SET nombres = ${person.nombres}, apellidos = ${person.apellidos}, fecha_nacimiento = ${person.fechaNacimiento}, ciudad = ${person.ciudad}, actualizado_en = NOW()
    WHERE id = ${id} AND estado = 1
    RETURNING id, nombres, apellidos, fecha_nacimiento, ciudad, estado`;
  return rows[0] || null;
}

async function deactivate(id) {
  const sql = getDatabase();
  const rows = await sql`UPDATE personal_management.usuario SET estado = 0, actualizado_en = NOW()
    WHERE id = ${id} AND estado = 1 RETURNING id`;
  return Boolean(rows[0]);
}

module.exports = { listActive, findActiveById, findActiveComplete, create, update, deactivate };
