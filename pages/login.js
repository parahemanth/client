import { signIn, getSession } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState(process.env.NEXT_PUBLIC_DEMO_EMAIL || 'demo@devflowhub.app')
  const [password, setPassword] = useState('demo123')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const res = await signIn('credentials', { redirect: false, email, password })
    setBusy(false)
    if (res?.ok) {
      router.push('/')
      return
    }
    setError('Invalid credentials. Try demo@devflowhub.app / demo123')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Google OAuth when connected · demo login always available</p>
        {process.env.NEXT_PUBLIC_GOOGLE_AUTH === '1' && (
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: '/' })}
            className="mt-6 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Continue with Google
          </button>
        )}
        <label className="mt-6 block text-sm font-medium text-slate-700">Email
          <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="mt-4 block text-sm font-medium text-slate-700">Password
          <input type="password" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button disabled={busy} type="submit" className="mt-6 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}

LoginPage.getInitialProps = async (ctx) => {
  const session = await getSession(ctx)
  if (session && ctx.res) {
    ctx.res.writeHead(302, { Location: '/' })
    ctx.res.end()
  }
  return {}
}
