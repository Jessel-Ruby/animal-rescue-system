import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/useAuth'
import ConfirmDialog from '../../../ConfirmDialog'

const KINDS = ['volunteer', 'foster_parent']
const STATUSES = ['pending', 'contacted', 'approved', 'rejected']

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800',
  contacted: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export default function Signups() {
  const { employee } = useAuth()
  const [rows, setRows] = useState([])
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState(false)
  const [pendingStatus, setPendingStatus] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      let query = supabase
        .from('signup_requests')
        .select('signup_id, kind, name, phone, email, message, status, reviewed_by, created_at')
        .order('created_at', { ascending: false })

      if (kind) query = query.eq('kind', kind)
      if (status) query = query.eq('status', status)

      const { data, error } = await query
      if (cancelled) return
      if (error) setError(error.message)
      else {
        setError('')
        setRows(data || [])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [kind, status, reload])

  async function updateStatus(signupId, nextStatus) {
    if (acting) return
    setError('')
    if (!employee?.emp_id) {
      return setError('Staff employee record not found. Please log in again.')
    }

    setActing(true)
    try {
      const { data, error } = await supabase
        .from('signup_requests')
        .update({ status: nextStatus, reviewed_by: employee.emp_id })
        .eq('signup_id', signupId)
        .select()

      if (error) return setError(error.message)
      if (!data || data.length === 0) {
        return setError('Update was blocked. Are you logged in as staff?')
      }
      setReload((n) => n + 1)
    } finally {
      setActing(false)
    }
  }

  async function confirmStatusChange() {
    if (!pendingStatus) return
    const action = pendingStatus
    setPendingStatus(null)
    await updateStatus(action.signupId, action.nextStatus)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">Volunteer &amp; foster signups</h1>
        <div className="ml-auto flex flex-wrap gap-2">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="">All kinds</option>
            {KINDS.map((k) => (
              <option key={k} value={k}>{k.replace('_', ' ')}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {loading && <p className="text-gray-600">Loading signup requests...</p>}
      {!loading && rows.length === 0 && !error && <p className="text-gray-500">No signup requests found.</p>}

      <div className="grid gap-4">
        {rows.map((r) => (
          <div key={r.signup_id} className="bg-white rounded shadow p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{r.name}</span>
              <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-800">
                {r.kind.replace('_', ' ')}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS_STYLE[r.status] || ''}`}>
                {r.status.toUpperCase()}
              </span>
              <span className="ml-auto text-xs text-gray-500">
                {new Date(r.created_at).toLocaleString()}
              </span>
            </div>

            <p className="text-sm text-gray-700">
              Phone: {r.phone}
              {r.email ? ` · Email: ${r.email}` : ''}
            </p>

            {r.message && <p className="text-sm bg-gray-50 p-2 rounded">{r.message}</p>}

            <div className="flex items-center gap-2 pt-1">
              <label className="text-sm text-gray-600" htmlFor={`status-${r.signup_id}`}>
                Status:
              </label>
              <select
                id={`status-${r.signup_id}`}
                value={r.status}
                onChange={(e) => {
                  const nextStatus = e.target.value
                  if (nextStatus !== r.status) {
                    setPendingStatus({
                      signupId: r.signup_id,
                      nextStatus,
                      name: r.name,
                    })
                  }
                }}
                className="border p-1.5 rounded text-sm"
                disabled={acting}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title="Change signup status?"
        message={
          pendingStatus
            ? `Change ${pendingStatus.name}'s status to ${pendingStatus.nextStatus}?`
            : ''
        }
        confirmLabel="Change status"
        onConfirm={confirmStatusChange}
        onCancel={() => setPendingStatus(null)}
      />
    </div>
  )
}
