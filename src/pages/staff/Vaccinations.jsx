import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, parseAnimalId } from '../../lib/ids'
import { todayLocal } from '../../utils/localDate'
import ErrorMessage from '../../components/ErrorMessage'

const BLOCKED_STATUSES = ['adopted', 'deceased']

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replaceAll('"', '""')}"`
}

function AddDoseForm({ initialAnimal, onAdded }) {
  const today = todayLocal()
  const [vaccines, setVaccines] = useState([])
  const [animalText, setAnimalText] = useState(initialAnimal)
  const [selectedAnimal, setSelectedAnimal] = useState(null)
  const [vaccineId, setVaccineId] = useState('')
  const [dateGiven, setDateGiven] = useState(today)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadVaccines() {
      const { data, error } = await supabase
        .from('vaccine')
        .select('vaccine_id, vaccine_name, interval_days')
        .order('vaccine_name')
      if (cancelled) return
      if (error) setError(error.message)
      else setVaccines(data || [])
    }

    loadVaccines()
    return () => {
      cancelled = true
    }
  }, [])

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
    if (!vaccineId) return setError('Choose a vaccine.')

    const { data: animal, error: aErr } = await supabase
      .from('animals')
      .select('animal_id, name, current_status')
      .eq('animal_id', animalId)
      .maybeSingle()
    if (aErr) return setError(aErr.message)
    if (!animal) return setError(`No animal found with ID ${formatAnimalId(animalId)}.`)

    setSelectedAnimal(animal)
    if (BLOCKED_STATUSES.includes(animal.current_status)) {
      return setError(`Cannot add a dose for an animal that is ${animal.current_status}.`)
    }

    // next_due_date is NOT sent. The database trigger calculates it.
    setSubmitting(true)
    try {
      const { data, error: iErr } = await supabase
        .from('vaccination_records')
        .insert({ animal_id: animalId, vaccine_id: Number(vaccineId), date_given: dateGiven })
        .select('next_due_date')
        .single()
      if (iErr) return setError(iErr.message)

      setMessage(`Dose saved for ${animal.name || formatAnimalId(animalId)}. Next due: ${data.next_due_date}`)
      setAnimalText('')
      setSelectedAnimal(null)
      onAdded()
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to save vaccination dose.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 space-y-3">
      <h2 className="text-lg font-semibold">Add a dose</h2>
      {selectedAnimal && (
        <p className="text-sm text-gray-700">
          Selected: <b>{formatAnimalId(selectedAnimal.animal_id)}</b> {selectedAnimal.name || 'Unnamed'} ({selectedAnimal.current_status})
        </p>
      )}
      {isBlocked && (
        <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-2 text-sm">
          This animal is {selectedAnimal.current_status}. New vaccination doses cannot be added.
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
        value={vaccineId}
        onChange={(e) => setVaccineId(e.target.value)}
        disabled={isBlocked}
        required
      >
        <option value="">Choose vaccine…</option>
        {vaccines.map((v) => (
          <option key={v.vaccine_id} value={v.vaccine_id}>
            {v.vaccine_name} (every {v.interval_days} days)
          </option>
        ))}
      </select>
      <input
        className="w-full border p-2 rounded disabled:bg-gray-100"
        type="date"
        value={dateGiven}
        max={today}
        onChange={(e) => setDateGiven(e.target.value)}
        disabled={isBlocked}
        required
      />
      <ErrorMessage error={error} />
      {message && <p className="text-green-700 text-sm">{message}</p>}
      <button
        disabled={isBlocked || submitting}
        className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {submitting ? 'Saving...' : 'Save dose'}
      </button>
    </form>
  )
}

export default function Vaccinations() {
  const [searchParams] = useSearchParams()
  const animalParam = searchParams.get('animal') || ''

  const [due, setDue] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase
        .from('v_vaccinations_due')
        .select('*')
        .order('next_due_date', { ascending: true })

      if (cancelled) return
      if (error) setError(error.message)
      else {
        setError('')
        setDue(data || [])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reload])

  const term = search.trim().toLowerCase()
  const filteredDue = term
    ? due.filter((r) => {
        const formattedId = formatAnimalId(r.animal_id).toLowerCase()
        const rawId = String(r.animal_id)
        const name = (r.name || '').toLowerCase()
        const vaccine = (r.vaccine_name || '').toLowerCase()
        return (
          formattedId.includes(term) ||
          rawId.includes(term) ||
          name.includes(term) ||
          vaccine.includes(term)
        )
      })
    : due

  function downloadCsv() {
    const header = ['Animal ID', 'Animal Name', 'Vaccine', 'Last Given', 'Due Date', 'Status']
    const lines = [
      header.map(csvCell).join(','),
      ...filteredDue.map((r) =>
        [
          formatAnimalId(r.animal_id),
          r.name || '',
          r.vaccine_name,
          r.date_given,
          r.next_due_date,
          r.due_state,
        ]
          .map(csvCell)
          .join(','),
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `vaccinations-due-${todayLocal()}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Vaccinations</h1>

      <section className="bg-white rounded shadow p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold">Due and overdue (next 7 days)</h2>
          <button
            type="button"
            onClick={downloadCsv}
            disabled={filteredDue.length === 0}
            className="ml-auto border border-emerald-700 text-emerald-700 px-3 py-1.5 rounded text-sm disabled:opacity-50"
          >
            Download CSV
          </button>
        </div>

        <input
          className="w-full border p-2 rounded text-sm"
          placeholder="Search due list by animal ID, name, or vaccine…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <ErrorMessage error={error} />
        {loading && <p>Loading…</p>}
        {!loading && !error && due.length === 0 && (
          <p className="text-gray-600">No vaccinations are due.</p>
        )}
        {!loading && !error && due.length > 0 && filteredDue.length === 0 && (
          <p className="text-gray-600">No due vaccinations match &quot;{search}&quot;.</p>
        )}

        {filteredDue.length > 0 && (
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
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
              {filteredDue.map((r) => (
                <tr
                  key={`${r.animal_id}-${r.vaccine_name}`}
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
          </div>
        )}
      </section>

      <AddDoseForm initialAnimal={animalParam} onAdded={() => setReload((n) => n + 1)} />
    </div>
  )
}
