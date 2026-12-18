import { useAuth } from '../../context/useAuth'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId } from '../../lib/ids'
import ConfirmDialog from '../../../ConfirmDialog'
import StatusBadge from '../../../StatusBadge'

export default function Adoptions() {
  const [pending, setPending] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [completed, setCompleted] = useState([])
  const [followUpFilter, setFollowUpFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0) // bump this number to reload
  const { employee } = useAuth()
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      const [pendingRes, followUpsRes, completedRes] = await Promise.all([
        supabase
          .from('adoption_requests')
          .select('adoption_req_id, status, adopter(name, phone), animals(animal_id, name, species)')
          .eq('status', 'pending')
          .order('adoption_req_id'),
        supabase
          .from('v_followups_due')
          .select('adoption_id, adoption_date, follow_up_date, animal_id, animal_name, adopter_name, adopter_phone, follow_up_state')
          .order('follow_up_date', { ascending: true }),
        supabase
          .from('adoption')
          .select('adoption_id, adoption_date, follow_up_date, adoption_requests(adopter(name, phone), animals(animal_id, name))')
          .order('adoption_date', { ascending: false }),
      ])

      if (cancelled) return

      const firstError = pendingRes.error || followUpsRes.error || completedRes.error
      if (firstError) setError(firstError.message)
      if (pendingRes.data) setPending(pendingRes.data)
      if (followUpsRes.data) setFollowUps(followUpsRes.data)
      if (completedRes.data) setCompleted(completedRes.data)
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [refresh])

  async function approve(id) {
    if (acting) return
    setError('')
    setMessage('')
    setActing(true)
    try {
      const { data, error } = await supabase.rpc('approve_adoption', {
        p_adoption_req_id: id,
      })
      if (error) return setError(error.message)
      setMessage(`Request #${id} approved. Adoption #${data} created.`)
      setRefresh((n) => n + 1)
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to approve adoption request.')
    } finally {
      setActing(false)
    }
  }

  async function reject(id) {
    if (acting) return
    setError('')
    setMessage('')
    if (!employee?.emp_id) {
      return setError('Staff employee record not found. Please log in again.')
    }
    setActing(true)
    try {
      const { data, error } = await supabase
        .from('adoption_requests')
        .update({ status: 'rejected', reviewed_by: employee.emp_id })
        .eq('adoption_req_id', id)
        .eq('status', 'pending')
        .select('adoption_req_id')

      if (error) return setError(error.message)
      if (!data || data.length === 0) {
        return setError('This request is no longer pending or its update was blocked.')
      }
      setMessage(`Request #${id} rejected.`)
      setRefresh((n) => n + 1)
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to reject adoption request.')
    } finally {
      setActing(false)
    }
  }

  async function handleConfirm() {
    if (!confirmAction || acting) return
    const action = confirmAction
    setConfirmAction(null)
    if (action.type === 'approve') {
      await approve(action.request.adoption_req_id)
    } else {
      await reject(action.request.adoption_req_id)
    }
  }

  const filteredFollowUps = followUps.filter((f) =>
    followUpFilter === 'ALL' ? true : f.follow_up_state === followUpFilter,
  )

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Adoption requests</h1>
      {error && <p className="text-red-600 mb-3">Error: {error}</p>}
      {message && <p className="text-green-700 mb-3">{message}</p>}
      {loading && <p className="text-gray-600 mb-3">Loading adoption records…</p>}

      <h2 className="font-bold mb-2">Pending</h2>
      {pending.length === 0 ? (
        <p className="text-gray-500">No pending requests.</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Req #</th>
              <th className="p-2">Animal</th>
              <th className="p-2">Adopter</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {pending.map((r) => (
              <tr key={r.adoption_req_id} className="border-b">
                <td className="p-2">{r.adoption_req_id}</td>
                <td className="p-2">
                  {r.animals?.animal_id ? formatAnimalId(r.animals.animal_id) : '-'} {r.animals?.name} ({r.animals?.species})
                </td>
                <td className="p-2">{r.adopter?.name}</td>
                <td className="p-2">{r.adopter?.phone}</td>
                <td className="p-2">
                  <button
                    disabled={acting}
                    onClick={() => setConfirmAction({ type: 'approve', request: r })}
                    className="bg-emerald-700 text-white px-3 py-1 rounded mr-2 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    disabled={acting}
                    onClick={() => setConfirmAction({ type: 'reject', request: r })}
                    className="border border-red-600 text-red-600 px-3 py-1 rounded disabled:opacity-50"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 mt-8 mb-2">
        <h2 className="font-bold">
          Follow-ups due ({followUps.length})
        </h2>
        <select
          aria-label="Filter follow-ups"
          value={followUpFilter}
          onChange={(e) => setFollowUpFilter(e.target.value)}
          className="border rounded px-2 py-1 text-sm bg-white"
        >
          <option value="ALL">All due ({followUps.length})</option>
          <option value="OVERDUE">
            Overdue ({followUps.filter((f) => f.follow_up_state === 'OVERDUE').length})
          </option>
          <option value="DUE SOON">
            Due soon ({followUps.filter((f) => f.follow_up_state === 'DUE SOON').length})
          </option>
        </select>
      </div>

      {filteredFollowUps.length === 0 ? (
        <p className="text-gray-500">No adoption follow-ups due.</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Adoption #</th>
              <th className="p-2">Animal</th>
              <th className="p-2">Adopter</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Adopted on</th>
              <th className="p-2">Follow-up by</th>
              <th className="p-2">State</th>
            </tr>
          </thead>
          <tbody>
            {filteredFollowUps.map((f) => (
              <tr
                key={f.adoption_id}
                className={`border-b ${f.follow_up_state === 'OVERDUE' ? 'bg-red-50' : 'bg-amber-50'}`}
              >
                <td className="p-2">{f.adoption_id}</td>
                <td className="p-2">
                  {formatAnimalId(f.animal_id)} {f.animal_name || 'Unnamed'}
                </td>
                <td className="p-2">{f.adopter_name}</td>
                <td className="p-2">{f.adopter_phone}</td>
                <td className="p-2">{f.adoption_date}</td>
                <td className="p-2">{f.follow_up_date}</td>
                <td className="p-2">
                  <StatusBadge status={f.follow_up_state} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 className="font-bold mt-8 mb-2">Completed adoptions</h2>
      {completed.length === 0 ? (
        <p className="text-gray-500">No completed adoptions yet.</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Adoption #</th>
              <th className="p-2">Animal</th>
              <th className="p-2">Adopter</th>
              <th className="p-2">Adopted on</th>
              <th className="p-2">Follow-up by</th>
            </tr>
          </thead>
          <tbody>
            {completed.map((c) => (
              <tr key={c.adoption_id} className="border-b">
                <td className="p-2">{c.adoption_id}</td>
                <td className="p-2">
                  {c.adoption_requests?.animals?.animal_id
                    ? formatAnimalId(c.adoption_requests.animals.animal_id)
                    : '-'}{' '}
                  {c.adoption_requests?.animals?.name}
                </td>
                <td className="p-2">{c.adoption_requests?.adopter?.name}</td>
                <td className="p-2">{c.adoption_date}</td>
                <td className="p-2">{c.follow_up_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'approve'
            ? `Approve request #${confirmAction.request.adoption_req_id}?`
            : `Reject request #${confirmAction?.request?.adoption_req_id ?? ''}?`
        }
        message={
          confirmAction?.type === 'approve'
            ? `Approve ${confirmAction.request.adopter?.name || 'this adopter'} for ${
                confirmAction.request.animals?.animal_id
                  ? formatAnimalId(confirmAction.request.animals.animal_id)
                  : ''
              } ${confirmAction.request.animals?.name || 'this animal'}? Other pending requests for this animal will be rejected automatically.`
            : `Reject the adoption request from ${confirmAction?.request?.adopter?.name || 'this adopter'} for ${
                confirmAction?.request?.animals?.animal_id
                  ? formatAnimalId(confirmAction.request.animals.animal_id)
                  : ''
              } ${confirmAction?.request?.animals?.name || 'this animal'}? This cannot be undone.`
        }
        confirmLabel={confirmAction?.type === 'approve' ? 'Approve adoption' : 'Reject request'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  )
}
