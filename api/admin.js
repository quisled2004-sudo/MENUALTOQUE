const cmd = require('./_redis');
const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    if (!process.env.ADMIN_KEY || b.key !== process.env.ADMIN_KEY) return res.status(401).json({ ok: false, msg: 'Clave incorrecta' });
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (b.action === 'crear') {
      let c = '';
      for (let j = 0; j < 8; j++) c += A[crypto.randomInt(A.length)];
      await cmd(['SET', 'code:' + c, String(b.note || '').slice(0, 60) || '-']);
      return res.json({ ok: true, codes: [c.slice(0, 4) + '-' + c.slice(4)] });
    }
    if (b.action === 'liberar') { await cmd(['DEL', 'dev:' + code]); return res.json({ ok: true, msg: 'Celulares liberados' }); }
    if (b.action === 'anular') { await cmd(['DEL', 'code:' + code]); await cmd(['DEL', 'dev:' + code]); return res.json({ ok: true, msg: 'Código anulado' }); }
    if (b.action === 'ver') {
      const keys = await cmd(['KEYS', 'code:*']);
      const list = [];
      for (const k of keys) {
        const c = k.slice(5);
        const note = await cmd(['GET', k]);
        const n = await cmd(['SCARD', 'dev:' + c]);
        list.push({ code: c.slice(0, 4) + '-' + c.slice(4), note: note, n: n });
      }
      return res.json({ ok: true, list: list });
    }
    return res.json({ ok: false, msg: 'Acción desconocida' });
  } catch (e) {
    return res.status(500).json({ ok: false, msg: 'Error del servidor' });
  }
};
