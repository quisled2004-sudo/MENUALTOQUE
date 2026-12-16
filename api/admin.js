const db = require('./_db');
const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, msg: 'Método no permitido' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const envKey = String(process.env.ADMIN_KEY || '').trim();
    if (!envKey) return res.status(500).json({ ok: false, msg: 'Falta ADMIN_KEY en Vercel (Settings > Environment Variables). Agrégala y vuelve a desplegar.' });
    if (String(b.key || '').trim() !== envKey) return res.status(401).json({ ok: false, msg: 'Clave incorrecta' });
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const sql = await db();
    if (b.action === 'crear') {
      let c = '';
      for (let j = 0; j < 8; j++) c += A[crypto.randomInt(A.length)];
      const note = String(b.note || '').slice(0, 60) || '-';
      await sql`INSERT INTO codes (code, note) VALUES (${c}, ${note})`;
      return res.json({ ok: true, codes: [c.slice(0, 4) + '-' + c.slice(4)] });
    }
    if (b.action === 'liberar') { await sql`DELETE FROM devices WHERE code = ${code}`; return res.json({ ok: true, msg: 'Celulares liberados' }); }
    if (b.action === 'anular') { await sql`DELETE FROM codes WHERE code = ${code}`; return res.json({ ok: true, msg: 'Código anulado' }); }
    if (b.action === 'ver') {
      const rows = await sql`SELECT c.code, c.note, (SELECT count(*) FROM devices d WHERE d.code = c.code) AS n FROM codes c ORDER BY c.created_at DESC`;
      const list = rows.map((r) => ({ code: r.code.slice(0, 4) + '-' + r.code.slice(4), note: r.note, n: Number(r.n) }));
      return res.json({ ok: true, list: list });
    }
    return res.json({ ok: false, msg: 'Acción desconocida' });
  } catch (e) {
    return res.status(500).json({ ok: false, msg: 'Error del servidor: ' + (e && e.message ? e.message : e) });
  }
};
