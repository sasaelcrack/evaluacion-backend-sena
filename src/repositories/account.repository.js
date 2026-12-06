const { getDatabase } = require('../config/database');

async function register(account, passwordHash, passwordSalt, codeHash, ttlSeconds) {
  const sql = getDatabase();
  return sql.begin(async (tx) => {
    const [created] = await tx`INSERT INTO authentication.cuenta (correo, nombre, password_hash, password_salt)
      VALUES (${account.correo}, ${account.nombre}, ${passwordHash}, ${passwordSalt})
      RETURNING id, correo, nombre, verificada`;
    await tx`INSERT INTO authentication.codigo_verificacion (cuenta_id, codigo_hash, expira_en)
      VALUES (${created.id}, ${codeHash}, NOW() + (${ttlSeconds} * INTERVAL '1 second'))`;
    return created;
  });
}

async function findForLogin(email) {
  const sql = getDatabase();
  const rows = await sql`SELECT id, correo, nombre, password_hash, password_salt, verificada
    FROM authentication.cuenta WHERE correo = ${email}`;
  return rows[0] || null;
}
async function findPublicById(id) {
  const sql = getDatabase();
  const rows = await sql`SELECT id, correo, nombre, verificada, creada_en FROM authentication.cuenta WHERE id = ${id}`;
  return rows[0] || null;
}
async function findByEmail(email) {
  const sql = getDatabase();
  const rows = await sql`SELECT id, correo, nombre, verificada FROM authentication.cuenta WHERE correo = ${email}`;
  return rows[0] || null;
}

async function replaceVerification(accountId, codeHash, ttlSeconds) {
  const sql = getDatabase();
  await sql.begin(async (tx) => {
    await tx`UPDATE authentication.codigo_verificacion SET usado_en = COALESCE(usado_en, NOW())
      WHERE cuenta_id = ${accountId} AND usado_en IS NULL`;
    await tx`INSERT INTO authentication.codigo_verificacion (cuenta_id, codigo_hash, expira_en)
      VALUES (${accountId}, ${codeHash}, NOW() + (${ttlSeconds} * INTERVAL '1 second'))`;
  });
}

async function verifyCodeForEmail(email, codeHash) {
  const sql = getDatabase();
  return sql.begin(async (tx) => {
    const [record] = await tx`SELECT v.id, v.cuenta_id, v.codigo_hash, v.intentos
      FROM authentication.codigo_verificacion v JOIN authentication.cuenta c ON c.id = v.cuenta_id
      WHERE c.correo = ${email} AND v.usado_en IS NULL AND v.expira_en > NOW() AND v.intentos < 5
      ORDER BY v.creado_en DESC LIMIT 1 FOR UPDATE OF v`;
    if (!record) return false;
    if (record.codigo_hash !== codeHash) {
      await tx`UPDATE authentication.codigo_verificacion SET intentos = intentos + 1 WHERE id = ${record.id}`;
      return false;
    }
    await tx`UPDATE authentication.codigo_verificacion SET usado_en = NOW() WHERE id = ${record.id}`;
    await tx`UPDATE authentication.cuenta SET verificada = TRUE, actualizada_en = NOW() WHERE id = ${record.cuenta_id}`;
    return true;
  });
}

async function verifyLink(codeHash) {
  const sql = getDatabase();
  return sql.begin(async (tx) => {
    const [record] = await tx`SELECT id, cuenta_id FROM authentication.codigo_verificacion
      WHERE codigo_hash = ${codeHash} AND usado_en IS NULL AND expira_en > NOW() AND intentos < 5
      ORDER BY creado_en DESC LIMIT 1 FOR UPDATE`;
    if (!record) return false;
    await tx`UPDATE authentication.codigo_verificacion SET usado_en = NOW() WHERE id = ${record.id}`;
    await tx`UPDATE authentication.cuenta SET verificada = TRUE, actualizada_en = NOW() WHERE id = ${record.cuenta_id}`;
    return true;
  });
}

async function findOAuthIdentity(provider, subject) {
  const sql = getDatabase();
  const rows = await sql`SELECT c.id, c.correo, c.nombre, c.verificada FROM authentication.identidad_proveedor i
    JOIN authentication.cuenta c ON c.id = i.cuenta_id
    WHERE i.proveedor = ${provider} AND i.proveedor_usuario_id = ${subject}`;
  return rows[0] || null;
}
async function linkOAuthIdentity(provider, subject, email, name) {
  const sql = getDatabase();
  return sql.begin(async (tx) => {
    const [existingIdentity] = await tx`SELECT c.id, c.correo, c.nombre, c.verificada
      FROM authentication.identidad_proveedor i JOIN authentication.cuenta c ON c.id = i.cuenta_id
      WHERE i.proveedor = ${provider} AND i.proveedor_usuario_id = ${subject} FOR UPDATE OF c`;
    if (existingIdentity) return existingIdentity;

    let [account] = await tx`SELECT id, correo, nombre, verificada FROM authentication.cuenta WHERE correo = ${email} FOR UPDATE`;
    if (!account) {
      [account] = await tx`INSERT INTO authentication.cuenta (correo, nombre, verificada)
        VALUES (${email}, ${name}, TRUE) RETURNING id, correo, nombre, verificada`;
    } else if (!account.verificada) {
      [account] = await tx`UPDATE authentication.cuenta SET verificada = TRUE, password_hash = NULL,
        password_salt = NULL, actualizada_en = NOW() WHERE id = ${account.id}
        RETURNING id, correo, nombre, verificada`;
    }
    await tx`INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_usuario_id, correo_proveedor)
      VALUES (${account.id}, ${provider}, ${subject}, ${email})`;
    return account;
  });
}

async function createState(provider, stateHash, ttlSeconds) {
  const sql = getDatabase();
  await sql`INSERT INTO authentication.oauth_state (proveedor, state_hash, expira_en)
    VALUES (${provider}, ${stateHash}, NOW() + (${ttlSeconds} * INTERVAL '1 second'))`;
}
async function consumeState(provider, stateHash) {
  const sql = getDatabase();
  const rows = await sql`UPDATE authentication.oauth_state SET usado_en = NOW()
    WHERE proveedor = ${provider} AND state_hash = ${stateHash} AND usado_en IS NULL AND expira_en > NOW()
    RETURNING id`;
  return Boolean(rows[0]);
}
async function createOAuthCode(accountId, codeHash, ttlSeconds) {
  const sql = getDatabase();
  await sql`INSERT INTO authentication.oauth_codigo (cuenta_id, codigo_hash, expira_en)
    VALUES (${accountId}, ${codeHash}, NOW() + (${ttlSeconds} * INTERVAL '1 second'))`;
}
async function hasActiveOAuthCode(codeHash) {
  const sql = getDatabase();
  const rows = await sql`SELECT 1 FROM authentication.oauth_codigo
    WHERE codigo_hash = ${codeHash} AND usado_en IS NULL AND expira_en > NOW() LIMIT 1`;
  return Boolean(rows[0]);
}
async function consumeOAuthCode(codeHash) {
  const sql = getDatabase();
  const rows = await sql`UPDATE authentication.oauth_codigo SET usado_en = NOW()
    WHERE codigo_hash = ${codeHash} AND usado_en IS NULL AND expira_en > NOW()
    RETURNING cuenta_id`;
  return rows[0]?.cuenta_id || null;
}

module.exports = { register, findForLogin, findPublicById, findByEmail, replaceVerification,
  verifyCodeForEmail, verifyLink, findOAuthIdentity, linkOAuthIdentity, createState,
  consumeState, createOAuthCode, hasActiveOAuthCode, consumeOAuthCode };
