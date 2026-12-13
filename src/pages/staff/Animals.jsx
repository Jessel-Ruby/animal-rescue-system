import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, formatRequestId, parseAnimalId } from '../../lib/ids'

const STATUSES = ['under_treatment', 'in_foster', 'available', 'adopted', 'deceased']

export default function Animals() {
  const [animals, setAnimals] = useState([])
  const [q, setQ] = useState('')
  const [species, setSpecies] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  // Register form
  const [showForm, setShowForm] = useState(false)
  const [eligible, setEligible] = useState([])
  const [form, setForm] = useState({ request_id: '', name: '', sex: 'U', species: '', breed: '' })
  const [formMsg, setFormMsg] = useState('')
  const [formError, setFormError] = useState('')

  // List with filters
  useEffect(() => {
    let cancelled = false
    let query = supabase
      .from('animals')
      .select('animal_id, name, species, breed, sex, current_status, rescue_date, photo_url')
      .order('animal_id', { ascending: false })

    const text = q.trim()
    if (text) {
      const id = parseAnimalId(text)
      query = id ? query.eq('animal_id', id) : query.ilike('name', `%${text}%`)
    }
    if (species.trim()) query = query.ilike('species', species.trim())
    if (status) query = query.eq('current_status', status)

    query.then(({ data, error }) => {
      if (cancelled) return
      if (error) setError(error.message)
      else {
        setError('')
        setAnimals(data || [])
      }
    })

    return () => {
      cancelled = true
    }
  }, [q, species, status, reload])

  // Verified requests that have no animal yet
  useEffect(() => {
    if (!showForm) return
    let cancelled = false
    Promise.all([
      supabase.from('rescue_requests').select('request_id, location, photo_url').eq('status', 'verified'),
      supabase.from('animals').select('request_id').not('request_id', 'is', null),
    ]).then(([reqs, used]) => {
      if (cancelled) return
      if (reqs.error || used.error) {
        return setFormError((reqs.error || used.error).message)
      }
      const usedIds = new Set((used.data || []).map((a) => a.request_id))
      setEligible((reqs.data || []).filter((r) => !usedIds.has(r.request_id)))
    })
    return () => {
      cancelled = true
    }
  }, [showForm, reload])

  const upd = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function register(e) {
    e.preventDefault()
    setFormMsg('')
    setFormError('')
    if (!form.species.trim()) return setFormError('Species is required.')

    const req = eligible.find((r) => String(r.request_id) === form.request_id)

    const { data, error } = await supabase
      .from('animals')
      .insert({
        request_id: req ? req.request_id : null,
        name: form.name.trim() || null,
        sex: form.sex,
        species: form.species.trim(),
        breed: form.breed.trim() || null,
        photo_url: req ? req.photo_url : null,
      })
      .select()
      .single()

    if (error) return setFormError(error.message)

    // Option A: mark the originating request as rescued in a second call
    if (req) {
      const { error: updErr } = await supabase
        .from('rescue_requests')
        .update({ status: 'rescued' })
        .eq('request_id', req.request_id)

      if (updErr) {
        setFormError(`${formatAnimalId(data.animal_id)} created, but request status update failed: ${updErr.message}`)
        setForm({ request_id: '', name: '', sex: 'U', species: '', breed: '' })
        setReload((n) => n + 1)
        return
      }
    }

    setFormMsg(`${formatAnimalId(data.animal_id)} created.`)
    setForm({ request_id: '', name: '', sex: 'U', species: '', breed: '' })
    setReload((n) => n + 1)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">Animals</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="ml-auto bg-emerald-700 text-white px-3 py-2 rounded text-sm"
        >
          {showForm ? 'Close form' : 'Register animal'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={register} className="bg-white p-4 rounded shadow grid sm:grid-cols-2 gap-3">
          <select
            name="request_id"
            value={form.request_id}
            onChange={upd}
            className="border p-2 rounded sm:col-span-2"
          >
            <option value="">Walk-in / surrendered (no rescue request)</option>
            {eligible.map((r) => (
              <option key={r.request_id} value={r.request_id}>
                {formatRequestId(r.request_id)}: {r.location}
              </option>
            ))}
          </select>
          <input
            name="species"
            value={form.species}
            onChange={upd}
            className="border p-2 rounded"
            placeholder="Species (Dog, Cat…) *"
          />
          <input
            name="breed"
            value={form.breed}
            onChange={upd}
            className="border p-2 rounded"
            placeholder="Breed (optional)"
          />
          <input
            name="name"
            value={form.name}
            onChange={upd}
            className="border p-2 rounded"
            placeholder="Name (optional)"
          />
          <select name="sex" value={form.sex} onChange={upd} className="border p-2 rounded">
            <option value="U">Sex unknown</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
          <button className="bg-emerald-700 text-white p-2 rounded sm:col-span-2">Register</button>
          {formError && <p className="text-red-600 text-sm sm:col-span-2">{formError}</p>}
          {formMsg && <p className="text-emerald-700 text-sm sm:col-span-2">{formMsg}</p>}
        </form>
      )}

      <div className="flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="border p-2 rounded flex-1 min-w-48"
          placeholder="Search: 17, ANM-0017 or name"
        />
        <input
          value={species}
          onChange={(e) => setSpecies(e.target.value)}
          className="border p-2 rounded w-36"
          placeholder="Species"
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border p-2 rounded">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <table className="w-full bg-white rounded shadow text-sm">
        <thead className="text-left bg-gray-100">
          <tr>
            <th className="p-2">ID</th>
            <th>Name</th>
            <th>Species</th>
            <th>Breed</th>
            <th>Status</th>
            <th>Rescued</th>
          </tr>
        </thead>
        <tbody>
          {animals.map((a) => (
            <tr key={a.animal_id} className="border-t">
              <td className="p-2 font-mono">
                <Link className="text-emerald-700 underline" to={`/staff/animals/${a.animal_id}`}>
                  {formatAnimalId(a.animal_id)}
                </Link>
              </td>
              <td>{a.name || '-'}</td>
              <td>{a.species}</td>
              <td>{a.breed || '-'}</td>
              <td>{a.current_status}</td>
              <td>{a.rescue_date}</td>
            </tr>
          ))}
          {animals.length === 0 && (
            <tr>
              <td className="p-4 text-gray-500" colSpan={6}>No animal found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
