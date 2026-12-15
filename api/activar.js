const cmd = require('./_redis');
const LUA = "if redis.call('SISMEMBER',KEYS[1],ARGV[1])==1 then return 1 end if redis.call('SCARD',KEYS[1])>=tonumber(ARGV[2]) then return 0 end redis.call('SADD',KEYS[1],ARGV[1]) return 1";
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const dev = String(b.device || '').slice(0, 64);
    if (!code || !dev) return res.json({ ok: false, msg: 'Escribe tu código.' });
    const ex = await cmd(['EXISTS', 'code:' + code]);
    if (!ex) return res.json({ ok: false, msg: 'Código no válido.' });
    const max = parseInt(process.env.MAX_DEVICES || '2', 10);
    const ok = await cmd(['EVAL', LUA, '1', 'dev:' + code, dev, String(max)]);
    if (!ok) return res.json({ ok: false, msg: 'Este código ya se usó en otros celulares. Escríbenos por WhatsApp.' });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, msg: 'No se pudo verificar.' });
  }
};
