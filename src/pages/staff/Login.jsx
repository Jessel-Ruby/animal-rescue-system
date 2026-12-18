
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { error } = await signIn(email.trim(), password)
      if (error) {
        setError(error.message)
        return
      }
      navigate('/staff/dashboard')
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to log in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}
          className="max-w-sm mx-auto mt-12 bg-white p-6 rounded shadow space-y-3">
      <h1 className="text-xl font-bold">Staff login</h1>
      <input className="w-full border p-2 rounded" type="email" placeholder="Email"
             value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input className="w-full border p-2 rounded" type="password" placeholder="Password"
             value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button disabled={busy} className="w-full bg-emerald-700 text-white p-2 rounded">
        {busy ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  )
}
