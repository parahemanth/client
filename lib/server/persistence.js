import { Pool } from 'pg';

// Reuse a pool across Next.js development reloads. DATABASE_URL should point to
// the clinic's existing PostgreSQL database; no second datastore is created.
const globalPool = globalThis.__familyClinicPool;
const pool = globalPool || new Pool({ connectionString: process.env.DATABASE_URL });
if (!globalPool) globalThis.__familyClinicPool = pool;

let schemaPromise;
export async function database() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required to persist clinic data');
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`CREATE TABLE IF NOT EXISTS patients (
        id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
      await pool.query(`CREATE TABLE IF NOT EXISTS visits (
        id BIGSERIAL PRIMARY KEY, patient_id BIGINT NOT NULL REFERENCES patients(id),
        visit_date DATE NOT NULL, reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','in_consultation','done')),
        notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
      await pool.query('CREATE INDEX IF NOT EXISTS visits_date_idx ON visits (visit_date, created_at)');
      await pool.query('CREATE INDEX IF NOT EXISTS visits_patient_idx ON visits (patient_id, created_at DESC)');
    })().catch(error => { schemaPromise = null; throw error; });
  }
  await schemaPromise;
  return pool;
}

export function clinicDate() {
  const timeZone = process.env.CLINIC_TIMEZONE || 'UTC';
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export const patientColumns = 'id, name, phone, created_at AS "createdAt"';
export const visitColumns = 'v.id, v.patient_id AS "patientId", v.visit_date::text AS "visitDate", v.reason, v.status, v.notes, v.created_at AS "createdAt", v.updated_at AS "updatedAt", p.name AS "patientName", p.phone AS "patientPhone"';

export function fail(res, error) {
  console.error('Clinic database operation failed:', error);
  return res.status(500).json({ error: 'Could not save or load clinic data. Please try again.' });
}
