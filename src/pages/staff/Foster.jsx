import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, parseAnimalId } from '../../lib/ids'

function PlaceForm({ homes, onDone }) {
  const today = new Date().toISOString().slice(0, 10)
  const [animalText, setAnimalText] = useState('')
  const [fosterId, setFosterId] = useState('')
  const [startDate, setStartDate] = useState(today)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setMessage('')

    const animalId = parseAnimalId(animalText)
    if (!animalId) return setError('Enter a valid animal ID, like 5 or ANM-0005.')
    if (!fosterId) return setError('Choose a foster home.')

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
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Place an animal</h2>
      <input className="w-full border p-2 rounded" placeholder="Animal ID (e.g. 5 or ANM-0005)"
             value={animalText} onChange={(e) => setAnimalText(e.target.value)} required />
      <select className="w-full border p-2 rounded" value={fosterId}
              onChange={(e) => setFosterId(e.target.value)} required>
        <option value="">Choose foster home…</option>
        {homes.map((h) => (
          <option key={h.foster_id} value={h.foster_id}>
            {h.name} ({h.free_spaces} free)
          </option>
        ))}
      </select>
      <input className="w-full border p-2 rounded" type="date" value={startDate}
             onChange={(e) => setStartDate(e.target.value)} required />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {message && <p className="text-green-700 text-sm">{message}</p>}
      <button className="bg-emerald-700 text-white px-4 py-2 rounded">Place animal</button>
    </form>
  )
}

function HistoryLookup() {
  const [text, setText] = useState('')
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  async function search(e) {
    e.preventDefault()
    setError(''); setRows(null)
    const id = parseAnimalId(text)
    if (!id) return setError('Enter a valid animal ID.')
    const { data, error } = await supabase
      .from('foster_history')
      .select('placement_id, start_date, end_date, foster_home(name)')
      .eq('animal_id', id)
      .order('start_date', { ascending: false })
    if (error) setError(error.message)
    else setRows(data)
  }

  return (
    <section className="bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Foster history of an animal</h2>
      <form onSubmit={search} className="flex gap-2">
        <input className="flex-1 border p-2 rounded" placeholder="Animal ID"
               value={text} onChange={(e) => setText(e.target.value)} required />
        <button className="bg-emerald-700 text-white px-4 rounded">Search</button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {rows && rows.length === 0 && <p className="text-gray-600">No placements found.</p>}
      {rows && rows.length > 0 && (
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b">
            <th className="py-2">Home</th><th>Start</th><th>End</th></tr></thead>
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
      )}
    </section>
  )
}

export default function Foster() {
  const [homes, setHomes] = useState([])
  const [open, setOpen] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const [h, p] = await Promise.all([
      supabase.from('v_foster_occupancy').select('*').order('foster_id'),
      supabase
        .from('foster_history')
        .select('placement_id, animal_id, start_date, animals(name), foster_home(name)')
        .is('end_date', null)
        .order('start_date'),
    ])
    if (h.error) setError(h.error.message)
    else if (p.error) setError(p.error.message)
    else {
      setHomes(h.data)
      setOpen(p.data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadInitial() {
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
        setHomes(h.data)
        setOpen(p.data)
      }
      setLoading(false)
    }

    loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  async function endPlacement(placementId) {
  setError('')
  const { error } = await supabase.rpc('end_placement', {
    p_placement_id: placementId,
    p_end_date: new Date().toISOString().slice(0, 10),
  })
  if (error) setError(error.message)
  else load()
}

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Foster homes</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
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
                  h.pct_full >= 100 ? 'bg-red-600'
                  : h.pct_full >= 75 ? 'bg-amber-500'
                  : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.min(h.pct_full, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      <PlaceForm homes={homes} onDone={load} />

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
                    <button onClick={() => endPlacement(r.placement_id)}
                    className="text-red-700 underline">End placement</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <HistoryLookup />
    </div>
  )
}