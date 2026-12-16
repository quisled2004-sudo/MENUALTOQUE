const db = require('./_db');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const dev = String(b.device || '').slice(0, 64);
    if (!code || !dev) return res.json({ ok: false, msg: 'Escribe tu código.' });
    const sql = await db();
    const ex = await sql`SELECT 1 FROM codes WHERE code = ${code}`;
    if (!ex.length) return res.json({ ok: false, msg: 'Código no válido.' });
    const max = parseInt(process.env.MAX_DEVICES || '2', 10);
    await sql`INSERT INTO devices (code, device)
      SELECT ${code}, ${dev}
      WHERE (SELECT count(*) FROM devices WHERE code = ${code}) < ${max}::int
      ON CONFLICT DO NOTHING`;
    const ok = await sql`SELECT 1 FROM devices WHERE code = ${code} AND device = ${dev}`;
    if (!ok.length) return res.json({ ok: false, msg: 'Este código ya se usó en otros celulares. Escríbenos por WhatsApp.' });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, msg: 'No se pudo verificar.' });
  }
};
