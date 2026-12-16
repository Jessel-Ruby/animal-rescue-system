import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/useAuth'
import { formatRequestId } from '../../lib/ids'

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-blue-100 text-blue-800',
  rescued: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export default function Requests() {
  const { employee } = useAuth()
  const [filter, setFilter] = useState('pending')
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('rescue_requests')
      .select('request_id, photo_url, location, urgency, status, created_at, reporter:reporter_id(name, phone)')
      .eq('status', filter)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setError(error.message)
        else {
          setError('')
          setRows(data || [])
        }
      })
    return () => {
      cancelled = true
    }
  }, [filter, reload])

  async function setStatus(id, status) {
    if (status === 'rejected' && !window.confirm(`Reject ${formatRequestId(id)}?`)) {
      return
    }
    setError('')
    const changes = { status }
    if (status === 'verified' || status === 'rejected') {
      if (!employee?.emp_id) {
        return setError('Staff employee record not found. Please log in again.')
      }
      changes.verified_by = employee.emp_id
    }

    const { data, error } = await supabase
      .from('rescue_requests')
      .update(changes)
      .eq('request_id', id)
      .select()

    if (error) return setError(error.message)
    if (!data || data.length === 0) {
      return setError('Update was blocked. Are you logged in as staff?')
    }
    setReload((n) => n + 1)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">Rescue requests</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border p-2 rounded ml-auto"
        >
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rescued">Rescued</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {rows.length === 0 && !error && <p className="text-gray-500">No {filter} requests.</p>}

      <div className="grid gap-4">
        {rows.map((r) => (
          <div key={r.request_id} className="bg-white rounded shadow p-4 flex gap-4">
            <a href={r.photo_url} target="_blank" rel="noreferrer">
              <img src={r.photo_url} alt="Reported animal" className="w-28 h-28 object-cover rounded" />
            </a>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold">{formatRequestId(r.request_id)}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS_STYLE[r.status] || ''}`}>
                  {r.status.toUpperCase()}
                </span>
                <span className="text-sm text-gray-600">Urgency: {r.urgency}</span>
              </div>
              <p className="text-sm">{r.location}</p>
              <p className="text-sm text-gray-600">
                Reporter: {r.reporter?.name || 'Anonymous'} ({r.reporter?.phone || 'no phone'})
              </p>
              <p className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</p>

              <div className="flex gap-2 pt-2">
                {r.status === 'pending' && (
                  <>
                    <button
                      onClick={() => setStatus(r.request_id, 'verified')}
                      className="bg-emerald-700 text-white px-3 py-1 rounded text-sm"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => setStatus(r.request_id, 'rejected')}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                    >
                      Reject
                    </button>
                  </>
                )}
                {r.status === 'verified' && (
                  <button
                    onClick={() => setStatus(r.request_id, 'rescued')}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                  >
                    Mark rescued
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
