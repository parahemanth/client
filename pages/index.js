import { useEffect, useState } from 'react'

const STATUSES = ['waiting', 'in consultation', 'done']

export default function Home() {
  const [patients, setPatients] = useState([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const res = await fetch('/api/records?collection=patients')
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.error || 'Could not load the queue')
      return
    }
    const rows = Array.isArray(data.records) ? data.records : []
    setPatients(rows.map((row) => ({ id: row.id, ...(row.payload || {}) })))
    setError('')
  }

  useEffect(() => { load() }, [])

  async function addPatient(event) {
    event.preventDefault()
    const res = await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'pt_' + Date.now().toString(36),
        collection: 'patients',
        payload: { name, phone, reason, status: 'waiting', createdAt: new Date().toISOString() },
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.error || 'Could not save the patient')
      return
    }
    setName('')
    setPhone('')
    setReason('')
    await load()
  }

  async function setStatus(id, status) {
    const current = patients.find((patient) => patient.id === id) || {}
    const res = await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        collection: 'patients',
        payload: { ...current, status },
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Could not update the visit')
      return
    }
    await load()
  }

  const waiting = patients.filter((patient) => patient.status !== 'done')

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="text-3xl font-semibold text-slate-900">Today's queue</h1>
      <p className="mt-2 text-slate-600">{waiting.length} still waiting or in consultation.</p>
      <form onSubmit={addPatient} className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
        <input className="rounded-xl border border-slate-200 px-3 py-3" placeholder="Patient name" value={name} onChange={(event) => setName(event.target.value)} required />
        <input className="rounded-xl border border-slate-200 px-3 py-3" placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <input className="rounded-xl border border-slate-200 px-3 py-3" placeholder="Reason for visit" value={reason} onChange={(event) => setReason(event.target.value)} required />
        <button className="rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white" type="submit">Add patient</button>
      </form>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      <ul className="mt-6 space-y-3">
        {patients.map((patient) => (
          <li key={patient.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{patient.name}</p>
                <p className="text-sm text-slate-500">{patient.phone} · {patient.reason}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((status) => (
                  <button key={status} type="button" onClick={() => setStatus(patient.id, status)} className={`rounded-full px-3 py-2 text-xs font-semibold ${patient.status === status ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'}`}>{status}</button>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
