import { useEffect, useState } from 'react'

export default function Patients() {
  const [patients, setPatients] = useState([])
  useEffect(() => {
    fetch('/api/records?collection=patients').then((res) => res.json()).then((data) => {
      setPatients((data.records || []).map((row) => ({ id: row.id, ...(row.payload || {}) })))
    }).catch(() => setPatients([]))
  }, [])
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="text-3xl font-semibold text-slate-900">Patients</h1>
      <ul className="mt-6 space-y-3">
        {patients.map((patient) => (
          <li key={patient.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-semibold">{patient.name}</p>
            <p className="text-sm text-slate-500">{patient.phone} · {patient.reason} · {patient.status}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
