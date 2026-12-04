const postgres = require('postgres');

let client;

function getDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Falta configurar DATABASE_URL.');
  }
  if (!client) {
    client = postgres(process.env.DATABASE_URL, {
      ssl: 'require',
      max: 10,
      idle_timeout: 20,
      connect_timeout: 30
    });
  }
  return client;
}

module.exports = { getDatabase };
