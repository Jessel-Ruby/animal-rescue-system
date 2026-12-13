import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { formatRequestId } from '../lib/ids'

// Accepts "12", "REQ-0012" or "req-12" and returns 12, or null if invalid
function parseRequestId(text) {
  const m = String(text).trim().match(/^(?:req-)?0*(\d+)$/i)
  return m ? Number(m[1]) : null
}

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-blue-100 text-blue-800',
  rescued: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export default function TrackRequest() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setResult(null)
    setMessage('')

    const id = parseRequestId(input)
    if (!id) return setMessage('Enter a valid request ID, like 12 or REQ-0012.')

    const { data, error } = await supabase.rpc('get_request_status', { p_request_id: id })
    if (error) return setMessage(error.message)
    if (!data || data.length === 0) return setMessage('No request found with that ID.')

    setResult(data[0])
  }

  return (
    <div className="max-w-md mx-auto mt-8 space-y-4">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-3">
        <h1 className="text-xl font-bold">Track your request</h1>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="Request ID (e.g. REQ-0012)"
          required
        />
        <button className="w-full bg-emerald-700 text-white p-2 rounded">Check status</button>
        {message && <p className="text-red-600 text-sm">{message}</p>}
      </form>

      {result && (
        <div className="bg-white p-6 rounded shadow space-y-2">
          <p className="font-mono font-bold">{formatRequestId(result.request_id)}</p>
          <span
            className={`inline-block px-3 py-1 rounded text-sm font-semibold ${STATUS_STYLE[result.status] || ''}`}
          >
            {result.status.toUpperCase()}
          </span>
          <p className="text-sm">Location: {result.location}</p>
          <p className="text-sm">Urgency: {result.urgency}</p>
          <p className="text-sm text-gray-500">
            Submitted: {new Date(result.created_at).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  )
}
