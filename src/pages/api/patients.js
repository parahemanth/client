/** Auto-generated stub for /api/patients — extend during agent build. */
const seedB64 = process.env.SEED_DATA_JSON_B64 || '';

export default function handler(req, res) {

  let seed = {}
  try {
    if (seedB64) seed = JSON.parse(Buffer.from(seedB64, 'base64').toString('utf8'))
  } catch (_) {}

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, path: "/api/patients", data: seed });
  }
  if (req.method === 'POST') {
    return res.status(201).json({ ok: true, path: "/api/patients", created: true });
  }
  res.setHeader('Allow', ["GET","POST"]);
  return res.status(405).json({ error: "Method not allowed" });
}