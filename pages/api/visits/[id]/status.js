/** Auto-generated stub for /api/visits/{id}/status — extend during agent build. */
const seedB64 = process.env.SEED_DATA_JSON_B64 || '';

export default function handler(req, res) {

  let seed = {}
  try {
    if (seedB64) seed = JSON.parse(Buffer.from(seedB64, 'base64').toString('utf8'))
  } catch (_) {}

  if (req.method === 'PUT' || req.method === 'PATCH') {
    return res.status(200).json({ ok: true, path: "/api/visits/{id}/status", updated: true });
  }
  res.setHeader('Allow', ["PUT","PATCH"]);
  return res.status(405).json({ error: "Method not allowed" });
}