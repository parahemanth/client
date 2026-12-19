import { Pool } from 'pg';

const globalForDb = globalThis;
export const pool = globalForDb.__familyClinicPool || new Pool({ connectionString: process.env.DATABASE_URL, max: 8, connectionTimeoutMillis: 5000 });
if (process.env.NODE_ENV !== 'production') globalForDb.__familyClinicPool = pool;

let initialized;
export function clinicDate(date = new Date()) {
  const zone = process.env.CLINIC_TIMEZONE || 'UTC';
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date); }
  catch { return new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date); }
}

function previewRecords() {
  try {
    const raw = process.env.SEED_DATA_JSON_B64;
    return raw ? JSON.parse(Buffer.from(raw, 'base64').toString('utf8')) : null;
  } catch { return null; }
}

export async function ensureDb() {
  if (!initialized) initialized = (async () => {
    const client = await pool.connect();
    try {
      await client.query(`CREATE TABLE IF NOT EXISTS clinic_patients (
        id UUID PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await client.query(`CREATE TABLE IF NOT EXISTS clinic_visits (
        id UUID PRIMARY KEY, patient_id UUID NOT NULL REFERENCES clinic_patients(id) ON DELETE CASCADE,
        visit_date DATE NOT NULL, reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'waiting'
          CHECK (status IN ('waiting', 'in consultation', 'done')),
        notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await client.query('CREATE INDEX IF NOT EXISTS clinic_patients_name_idx ON clinic_patients (name)');
      await client.query('CREATE INDEX IF NOT EXISTS clinic_visits_date_idx ON clinic_visits (visit_date, created_at)');
      const count = await client.query('SELECT COUNT(*)::int AS count FROM clinic_patients');
      if (count.rows[0].count === 0) {
        const data = previewRecords();
        const patients = Array.isArray(data?.patients) ? data.patients : [
          { name: 'Maya Thompson', phone: '(555) 204-1186', reason: 'Annual check-up' },
          { name: 'Daniel Rivera', phone: '(555) 317-9042', reason: 'Follow-up visit' },
          { name: 'Aisha Patel', phone: '(555) 816-3290', reason: 'Feeling unwell' },
          { name: 'Noah Bennett', phone: '(555) 490-6721', reason: 'Routine consultation' }
        ];
        const { randomUUID } = await import('crypto');
        for (const item of patients.slice(0, 12)) {
          if (!item.name || !item.phone) continue;
          const id = randomUUID();
          await client.query('INSERT INTO clinic_patients (id,name,phone) VALUES ($1,$2,$3)', [id, item.name, item.phone]);
          if (item.reason || item.reasonForVisit) {
            await client.query('INSERT INTO clinic_visits (id,patient_id,visit_date,reason,status,notes) VALUES ($1,$2,$3,$4,$5,$6)', [randomUUID(), id, clinicDate(), item.reason || item.reasonForVisit, ['waiting','in consultation','done'].includes(item.status) ? item.status : 'waiting', item.notes || '']);
          }
        }
      }
    } finally { client.release(); }
  })().catch(error => { initialized = null; throw error; });
  return initialized;
}

export const patientFields = `id, name, phone, created_at AS "createdAt"`;
export const visitFields = `v.id, v.patient_id AS "patientId", v.visit_date AS "visitDate", v.reason, v.status, v.notes, v.created_at AS "createdAt", v.updated_at AS "updatedAt", p.name AS "patientName", p.phone AS "patientPhone"`;
export const visitJoin = 'clinic_visits v JOIN clinic_patients p ON p.id = v.patient_id';
export function apiError(res, error) {
  console.error('Clinic API error:', error);
  return res.status(error.code === '23503' ? 404 : 500).json({ error: error.code === '23503' ? 'Patient not found' : 'Unable to complete your request. Please try again.' });
}
export function methodNotAllowed(res, methods) { res.setHeader('Allow', methods.join(', ')); return res.status(405).json({ error: 'Method not allowed' }); }
export function validId(id) { return typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id); }
export function text(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
