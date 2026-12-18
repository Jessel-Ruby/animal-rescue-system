import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, parseAnimalId } from '../../lib/ids'
import { todayLocal } from '../../utils/localDate'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorMessage from '../../components/ErrorMessage'

const BLOCKED_STATUSES = ['adopted', 'deceased']

function PlaceForm({ homes, initialAnimal, onDone }) {
  const today = todayLocal()
  const [animalText, setAnimalText] = useState(initialAnimal)
  const [selectedAnimal, setSelectedAnimal] = useState(null)
  const [fosterId, setFosterId] = useState('')
  const [startDate, setStartDate] = useState(today)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!initialAnimal.trim()) return
    let cancelled = false

    async function loadInitialAnimal() {
      const animalId = parseAnimalId(initialAnimal)
      if (!animalId) {
        await Promise.resolve()
        if (!cancelled) setError('Enter a valid animal ID, like 5 or ANM-0005.')
        return
      }

      const { data, error } = await supabase
        .from('animals')
        .select('animal_id, name, current_status')
        .eq('animal_id', animalId)
        .maybeSingle()

      if (cancelled) return
      if (error) return setError(error.message)
      if (!data) return setError(`No animal found with ID ${formatAnimalId(animalId)}.`)
      setError('')
      setSelectedAnimal(data)
    }

    loadInitialAnimal()
    return () => {
      cancelled = true
    }
  }, [initialAnimal])

  const isBlocked = selectedAnimal
    ? BLOCKED_STATUSES.includes(selectedAnimal.current_status)
    : false

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (submitting) return

    const animalId = parseAnimalId(animalText)
    if (!animalId) return setError('Enter a valid animal ID, like 5 or ANM-0005.')
    if (!fosterId) return setError('Choose a foster home.')

    const { data: animal, error: aErr } = await supabase
      .from('animals')
      .select('animal_id, name, current_status')
      .eq('animal_id', animalId)
      .maybeSingle()
    if (aErr) return setError(aErr.message)
    if (!animal) return setError(`No animal found with ID ${formatAnimalId(animalId)}.`)

    setSelectedAnimal(animal)
    if (BLOCKED_STATUSES.includes(animal.current_status)) {
      return setError(`Cannot place an animal that is ${animal.current_status}.`)
    }

    setSubmitting(true)
    try {
      // All the rules (full home, already placed, adopted animal) are checked
      // inside the database function, in one transaction.
      const { error: rpcErr } = await supabase.rpc('place_animal', {
        p_animal_id: animalId,
        p_foster_id: Number(fosterId),
        p_start_date: startDate,
      })
      if (rpcErr) return setError(rpcErr.message)

      setMessage(`${formatAnimalId(animalId)} placed successfully.`)
      setAnimalText('')
      setSelectedAnimal(null)
      onDone()
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to place animal.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Place an animal</h2>
      {selectedAnimal && (
        <p className="text-sm text-gray-700">
          Selected: <b>{formatAnimalId(selectedAnimal.animal_id)}</b> {selectedAnimal.name || 'Unnamed'} ({selectedAnimal.current_status})
        </p>
      )}
      {isBlocked && (
        <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-2 text-sm">
          This animal is {selectedAnimal.current_status}. It cannot be placed in a foster home.
        </p>
      )}
      <input
        className="w-full border p-2 rounded"
        placeholder="Animal ID (e.g. 5 or ANM-0005)"
        value={animalText}
        onChange={(e) => {
          setAnimalText(e.target.value)
          setSelectedAnimal(null)
        }}
        required
      />
      <select
        className="w-full border p-2 rounded disabled:bg-gray-100"
        value={fosterId}
        onChange={(e) => setFosterId(e.target.value)}
        disabled={isBlocked}
        required
      >
        <option value="">Choose foster home…</option>
        {homes.map((h) => (
          <option key={h.foster_id} value={h.foster_id}>
            {h.name} ({h.free_spaces} free)
          </option>
        ))}
      </select>
      <input
        className="w-full border p-2 rounded disabled:bg-gray-100"
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        disabled={isBlocked}
        required
      />
      <ErrorMessage error={error} />
      {message && <p className="text-green-700 text-sm">{message}</p>}
      <button
        disabled={isBlocked || submitting}
        className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {submitting ? 'Placing...' : 'Place animal'}
      </button>
    </form>
  )
}

function HistoryLookup({ initialAnimal }) {
  const [text, setText] = useState(initialAnimal)
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!initialAnimal.trim()) return
    let cancelled = false

    async function loadInitial() {
      const id = parseAnimalId(initialAnimal)
      if (!id) return
      const { data, error } = await supabase
        .from('foster_history')
        .select('placement_id, start_date, end_date, foster_home(name)')
        .eq('animal_id', id)
        .order('start_date', { ascending: false })
      if (cancelled) return
      if (error) setError(error.message)
      else setRows(data || [])
    }

    loadInitial()
    return () => {
      cancelled = true
    }
  }, [initialAnimal])

  async function search(e) {
    e.preventDefault()
    setError('')
    setRows(null)
    const id = parseAnimalId(text)
    if (!id) return setError('Enter a valid animal ID.')
    const { data, error } = await supabase
      .from('foster_history')
      .select('placement_id, start_date, end_date, foster_home(name)')
      .eq('animal_id', id)
      .order('start_date', { ascending: false })
    if (error) setError(error.message)
    else setRows(data || [])
  }

  return (
    <section className="bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Foster history of an animal</h2>
      <form onSubmit={search} className="flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          placeholder="Animal ID"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <button className="bg-emerald-700 text-white px-4 rounded">Search</button>
      </form>
      <ErrorMessage error={error} />
      {rows && rows.length === 0 && <p className="text-gray-600">No placements found.</p>}
      {rows && rows.length > 0 && (
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[400px]">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Home</th>
              <th>Start</th>
              <th>End</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.placement_id} className="border-b">
                <td className="py-2">{r.foster_home?.name}</td>
                <td>{r.start_date}</td>
                <td>{r.end_date ?? 'Ongoing'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </section>
  )
}

export default function Foster() {
  const [searchParams] = useSearchParams()
  const animalParam = searchParams.get('animal') || ''

  const [homes, setHomes] = useState([])
  const [open, setOpen] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [reload, setReload] = useState(0)
  const [pendingEnd, setPendingEnd] = useState(null)
  const [submittingEndPlacement, setSubmittingEndPlacement] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [h, p] = await Promise.all([
        supabase.from('v_foster_occupancy').select('*').order('foster_id'),
        supabase
          .from('foster_history')
          .select('placement_id, animal_id, start_date, animals(name), foster_home(name)')
          .is('end_date', null)
          .order('start_date'),
      ])
      if (cancelled) return
      if (h.error) setError(h.error.message)
      else if (p.error) setError(p.error.message)
      else {
        setError('')
        setHomes(h.data || [])
        setOpen(p.data || [])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reload])

  async function confirmEndPlacement() {
    if (!pendingEnd || submittingEndPlacement) return
    const placementId = pendingEnd.placement_id
    setPendingEnd(null)
    setError('')
    setSubmittingEndPlacement(true)
    try {
      const { error } = await supabase.rpc('end_placement', {
        p_placement_id: placementId,
        p_end_date: todayLocal(),
      })
      if (error) setError(error.message)
      else setReload((n) => n + 1)
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to end placement.')
    } finally {
      setSubmittingEndPlacement(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Foster homes</h1>
      <ErrorMessage error={error} />
      {loading && <p>Loading…</p>}

      <section className="grid gap-4 sm:grid-cols-3">
        {homes.map((h) => (
          <div key={h.foster_id} className="bg-white rounded shadow p-4">
            <h2 className="font-semibold">{h.name}</h2>
            <p className="text-sm text-gray-600">
              {h.current_count} of {h.max_capacity} used · {h.free_spaces} free
            </p>
            <div className="h-3 bg-gray-200 rounded mt-2">
              <div
                className={`h-3 rounded ${
                  h.pct_full >= 100
                    ? 'bg-red-600'
                    : h.pct_full >= 75
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.min(h.pct_full, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      <PlaceForm homes={homes} initialAnimal={animalParam} onDone={() => setReload((n) => n + 1)} />

      <section className="bg-white rounded shadow p-4">
        <h2 className="text-lg font-semibold mb-3">Current placements</h2>
        {!loading && open.length === 0 && <p className="text-gray-600">No open placements.</p>}
        {open.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Animal</th>
                <th>Home</th>
                <th>Since</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {open.map((r) => (
                <tr key={r.placement_id} className="border-b">
                  <td className="py-2">{formatAnimalId(r.animal_id)} {r.animals?.name}</td>
                  <td>{r.foster_home?.name}</td>
                  <td>{r.start_date}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => setPendingEnd(r)}
                      className="text-red-700 underline"
                    >
                      End placement
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <HistoryLookup initialAnimal={animalParam} />

      <ConfirmDialog
        open={Boolean(pendingEnd)}
        title="End foster placement?"
        message={
          pendingEnd
            ? `End placement for ${formatAnimalId(pendingEnd.animal_id)} ${pendingEnd.animals?.name || ''} at ${pendingEnd.foster_home?.name || 'foster home'}? The animal will become available.`
            : ''
        }
        confirmLabel="End placement"
        onConfirm={confirmEndPlacement}
        onCancel={() => setPendingEnd(null)}
      />
    </div>
  )
}
