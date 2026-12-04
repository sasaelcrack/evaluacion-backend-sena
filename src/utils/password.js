const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return { hash: derived.toString('hex'), salt: salt.toString('hex') };
}
async function verifyPassword(password, storedHash, storedSalt) {
  const salt = storedSalt ? Buffer.from(storedSalt, 'hex') : Buffer.alloc(16);
  const expected = storedHash ? Buffer.from(storedHash, 'hex') : Buffer.alloc(64);
  const actual = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual) && Boolean(storedHash && storedSalt);
}
module.exports = { hashPassword, verifyPassword };
