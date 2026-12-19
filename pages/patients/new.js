import { useState } from 'react'
import { useRouter } from 'next/router'

export default function AddPatient() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(event) {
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
    router.push('/')
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-8">
      <h1 className="text-3xl font-semibold text-slate-900">Add patient</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-3">
        <input className="rounded-xl border border-slate-200 px-3 py-3" placeholder="Patient name" value={name} onChange={(event) => setName(event.target.value)} required />
        <input className="rounded-xl border border-slate-200 px-3 py-3" placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <input className="rounded-xl border border-slate-200 px-3 py-3" placeholder="Reason for visit" value={reason} onChange={(event) => setReason(event.target.value)} required />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white" type="submit">Save patient</button>
      </form>
    </main>
  )
}
