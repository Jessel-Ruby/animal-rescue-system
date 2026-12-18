import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/useAuth'
import { formatAnimalId } from '../../lib/ids'
import ConfirmDialog from '../../../ConfirmDialog'

const STATUS_STYLE = {
  pledged: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function Sponsorships() {
  const { employee } = useAuth()
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [loading, setLoading] = useState(true)
  const [actingId, setActingId] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('sponsorships')
        .select(
          'sponsorship_id, animal_id, sponsor_name, sponsor_phone, amount_inr, frequency, status, confirmed_by, created_at, animal:animal_id(name, species)',
        )
        .order('created_at', { ascending: false })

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
  }, [reload])

  async function confirmPledge(sponsorshipId) {
    if (actingId) return
    setError('')
    if (!employee?.emp_id) {
      return setError('Staff employee record not found. Please log in again.')
    }

    setActingId(sponsorshipId)
    try {
      const { data, error } = await supabase
        .from('sponsorships')
        .update({ status: 'confirmed', confirmed_by: employee.emp_id })
        .eq('sponsorship_id', sponsorshipId)
        .eq('status', 'pledged')
        .select()

      if (error) return setError(error.message)
      if (!data || data.length === 0) {
        return setError('This pledge is no longer pending or its update was blocked.')
      }
      setReload((n) => n + 1)
    } finally {
      setActingId(null)
    }
  }

  async function cancelPledge(sponsorshipId) {
    if (actingId) return
    setError('')
    setActingId(sponsorshipId)
    try {
      const { data, error } = await supabase
        .from('sponsorships')
        .update({ status: 'cancelled' })
        .eq('sponsorship_id', sponsorshipId)
        .neq('status', 'cancelled')
        .select()

      if (error) return setError(error.message)
      if (!data || data.length === 0) {
        return setError('This pledge is already cancelled or its update was blocked.')
      }
      setReload((n) => n + 1)
    } finally {
      setActingId(null)
    }
  }

  async function confirmPendingAction() {
    if (!pendingAction) return
    const action = pendingAction
    setPendingAction(null)
    if (action.type === 'confirm') await confirmPledge(action.sponsorshipId)
    else await cancelPledge(action.sponsorshipId)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Sponsorships</h1>

      <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-sm">
        Money is not processed by this site. Confirm only after the payment has arrived.
      </p>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {loading && <p className="text-gray-600">Loading sponsorships...</p>}
      {!loading && rows.length === 0 && !error && <p className="text-gray-500">No sponsorships yet.</p>}

      <div className="grid gap-4">
        {rows.map((s) => (
          <div key={s.sponsorship_id} className="bg-white rounded shadow p-4 flex flex-wrap gap-4 items-center">
            <div className="flex-1 space-y-1 min-w-60">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{s.sponsor_name}</span>
                <span className="text-sm text-gray-600">({s.sponsor_phone})</span>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS_STYLE[s.status] || ''}`}>
                  {s.status.toUpperCase()}
                </span>
              </div>
              <p className="text-sm">
                Animal:{' '}
                <Link className="text-emerald-700 underline font-mono" to={`/staff/animals/${s.animal_id}`}>
                  {formatAnimalId(s.animal_id)}
                </Link>{' '}
                {s.animal?.name || 'Unnamed'} ({s.animal?.species || '-'})
              </p>
              <p className="text-sm text-gray-700">
                Amount: <b>₹{s.amount_inr}</b> · Frequency: {s.frequency.replace('_', ' ')}
              </p>
              <p className="text-xs text-gray-500">{new Date(s.created_at).toLocaleString()}</p>
            </div>

            <div className="flex gap-2">
              {s.status === 'pledged' && (
                <button
                  onClick={() => setPendingAction({ type: 'confirm', sponsorshipId: s.sponsorship_id })}
                  disabled={Boolean(actingId)}
                  className="bg-emerald-700 text-white px-3 py-1.5 rounded text-sm"
                >
                  Confirm
                </button>
              )}
              {s.status !== 'cancelled' && (
                <button
                  onClick={() => setPendingAction({
                    type: 'cancel',
                    sponsorshipId: s.sponsorship_id,
                    sponsorName: s.sponsor_name,
                  })}
                  disabled={Boolean(actingId)}
                  className="bg-red-600 text-white px-3 py-1.5 rounded text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.type === 'cancel' ? 'Cancel sponsorship?' : 'Confirm sponsorship?'}
        message={
          pendingAction
            ? pendingAction.type === 'cancel'
              ? `Cancel the sponsorship from ${pendingAction.sponsorName}?`
              : 'Confirm that this sponsorship payment has arrived?'
            : ''
        }
        confirmLabel={pendingAction?.type === 'cancel' ? 'Cancel sponsorship' : 'Confirm sponsorship'}
        onConfirm={confirmPendingAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  )
}
