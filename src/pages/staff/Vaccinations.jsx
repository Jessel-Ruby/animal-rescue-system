import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, parseAnimalId } from '../../lib/ids'

function AddDoseForm({ onAdded }) {
  const [vaccines, setVaccines] = useState([])
  const [animalText, setAnimalText] = useState('')
  const [vaccineId, setVaccineId] = useState('')
  const [dateGiven, setDateGiven] = useState(new Date().toISOString().slice(0, 10))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.from('vaccine').select('vaccine_id, vaccine_name, interval_days')
      .order('vaccine_name')
      .then(({ data, error }) => error ? setError(error.message) : setVaccines(data))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setMessage('')

    const animalId = parseAnimalId(animalText)
    if (!animalId) return setError('Enter a valid animal ID, like 5 or ANM-0005.')
    if (!vaccineId) return setError('Choose a vaccine.')

    // Make sure the animal exists, so we can show a friendly message
    const { data: animal, error: aErr } = await supabase
      .from('animals').select('animal_id, name').eq('animal_id', animalId).maybeSingle()
    if (aErr) return setError(aErr.message)
    if (!animal) return setError(`No animal found with ID ${formatAnimalId(animalId)}.`)

    // next_due_date is NOT sent. The database trigger calculates it.
    const { data, error: iErr } = await supabase
      .from('vaccination_records')
      .insert({ animal_id: animalId, vaccine_id: Number(vaccineId), date_given: dateGiven })
      .select('next_due_date')
      .single()
    if (iErr) return setError(iErr.message)

    setMessage(`Dose saved for ${animal.name || formatAnimalId(animalId)}. Next due: ${data.next_due_date}`)
    setAnimalText('')
    onAdded()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Add a dose</h2>
      <input className="w-full border p-2 rounded" placeholder="Animal ID (e.g. 5 or ANM-0005)"
             value={animalText} onChange={(e) => setAnimalText(e.target.value)} required />
      <select className="w-full border p-2 rounded" value={vaccineId}
              onChange={(e) => setVaccineId(e.target.value)} required>
        <option value="">Choose vaccine…</option>
        {vaccines.map((v) => (
          <option key={v.vaccine_id} value={v.vaccine_id}>
            {v.vaccine_name} (every {v.interval_days} days)
          </option>
        ))}
      </select>
      <input className="w-full border p-2 rounded" type="date" value={dateGiven}
             max={new Date().toISOString().slice(0, 10)}
             onChange={(e) => setDateGiven(e.target.value)} required />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {message && <p className="text-green-700 text-sm">{message}</p>}
      <button className="bg-emerald-700 text-white px-4 py-2 rounded">Save dose</button>
    </form>
  )
}

export default function Vaccinations() {
  const [due, setDue] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDue = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error } = await supabase
      .from('v_vaccinations_due')
      .select('*')
      .order('next_due_date', { ascending: true })
    if (error) setError(error.message)
    else setDue(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadInitialDue() {
      const { data, error } = await supabase
        .from('v_vaccinations_due')
        .select('*')
        .order('next_due_date', { ascending: true })

      if (cancelled) return
      if (error) setError(error.message)
      else setDue(data)
      setLoading(false)
    }

    loadInitialDue()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Vaccinations</h1>

      <section className="bg-white rounded shadow p-4">
        <h2 className="text-lg font-semibold mb-3">Due and overdue (next 7 days)</h2>

        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
        {loading && <p>Loading…</p>}
        {!loading && !error && due.length === 0 && (
          <p className="text-gray-600">No vaccinations are due. 🎉</p>
        )}

        {due.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Animal</th>
                <th>Vaccine</th>
                <th>Last given</th>
                <th>Due date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {due.map((r) => (
                <tr
                  key={r.animal_id + r.vaccine_name}
                  className={r.due_state === 'OVERDUE' ? 'bg-red-50' : 'bg-amber-50'}
                >
                  <td className="py-2">{formatAnimalId(r.animal_id)} {r.name}</td>
                  <td>{r.vaccine_name}</td>
                  <td>{r.date_given}</td>
                  <td>{r.next_due_date}</td>
                  <td className="font-semibold">{r.due_state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <AddDoseForm onAdded={loadDue} />
    </div>
  )
}