const { neon } = require('@neondatabase/serverless');

function pick(re) {
  for (const k of Object.keys(process.env)) {
    if (re.test(k) && process.env[k]) return process.env[k];
  }
  return '';
}

const URL_DB = process.env.DATABASE_URL || process.env.POSTGRES_URL || pick(/DATABASE_URL$/) || pick(/POSTGRES_URL$/);

let sql = null;
let ready = null;

function getSql() {
  if (!URL_DB) throw new Error('Falta DATABASE_URL. Conecta la base Neon al proyecto en Vercel (Storage) y vuelve a desplegar.');
  if (!sql) sql = neon(URL_DB);
  return sql;
}

// Crea las tablas la primera vez (si ya existen, no hace nada)
async function db() {
  const q = getSql();
  if (!ready) {
    ready = (async () => {
      await q`CREATE TABLE IF NOT EXISTS codes (code text PRIMARY KEY, note text, created_at timestamptz DEFAULT now())`;
      await q`CREATE TABLE IF NOT EXISTS devices (code text NOT NULL REFERENCES codes(code) ON DELETE CASCADE, device text NOT NULL, created_at timestamptz DEFAULT now(), PRIMARY KEY (code, device))`;
    })().catch((e) => { ready = null; throw e; });
  }
  await ready;
  return q;
}

module.exports = db;
