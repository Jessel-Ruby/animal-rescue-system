import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/useAuth'
import { formatAnimalId } from '../../lib/ids'

const EDITABLE_STATUSES = ['under_treatment', 'available', 'deceased']

function Section({ title, empty, children }) {
  return (
    <section className="bg-white rounded shadow p-4">
      <h2 className="font-bold mb-2">{title}</h2>
      {empty ? <p className="text-sm text-gray-500">No records yet.</p> : children}
    </section>
  )
}

export default function AnimalProfile() {
  const { id } = useParams()
  const { employee } = useAuth()
  const navigate = useNavigate()

  const isValidNumericId = /^\d+$/.test(String(id))

  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!isValidNumericId) return
    let cancelled = false

    Promise.all([
      supabase.from('animals').select('*').eq('animal_id', id).maybeSingle(),
      supabase
        .from('medical_records')
        .select('record_id, record_date, diagnosis, treatment, vet:vet_id(vet_name)')
        .eq('animal_id', id)
        .order('record_date', { ascending: false }),
      supabase
        .from('vaccination_records')
        .select('vaccination_id, date_given, next_due_date, vaccine:vaccine_id(vaccine_name)')
        .eq('animal_id', id)
        .order('date_given', { ascending: false }),
      supabase
        .from('foster_history')
        .select('placement_id, start_date, end_date, home:foster_id(name)')
        .eq('animal_id', id)
        .order('start_date', { ascending: false }),
      supabase
        .from('adoption_requests')
        .select('adoption_req_id, status, adopter:adopter_id(name)')
        .eq('animal_id', id),
    ]).then(([animal, med, vac, fos, ado]) => {
      if (cancelled) return
      const failed = [animal, med, vac, fos, ado].find((r) => r.error)
      if (failed) return setError(failed.error.message)
      setError('')
      setData({
        animal: animal.data,
        med: med.data || [],
        vac: vac.data || [],
        fos: fos.data || [],
        ado: ado.data || [],
      })
    })

    return () => {
      cancelled = true
    }
  }, [id, reload, isValidNumericId])

  function startEdit() {
    const a = data.animal
    setForm({
      name: a.name || '',
      species: a.species,
      breed: a.breed || '',
      sex: a.sex || 'U',
      current_status: a.current_status,
    })
    setMsg('')
    setEditing(true)
  }

  const upd = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function save(e) {
    e.preventDefault()
    setMsg('')
    if (!form.species.trim()) return setMsg('Species is required.')

    const changes = {
      name: form.name.trim() || null,
      species: form.species.trim(),
      breed: form.breed.trim() || null,
      sex: form.sex,
    }
    // Only send status if it is one staff may set by hand
    if (EDITABLE_STATUSES.includes(data.animal.current_status)) {
      changes.current_status = form.current_status
    }

    const { data: rows, error } = await supabase
      .from('animals')
      .update(changes)
      .eq('animal_id', id)
      .select()
    if (error) return setMsg(error.message)
    if (!rows || rows.length === 0) {
      return setMsg('Update was blocked. Are you logged in as staff?')
    }

    setEditing(false)
    setReload((n) => n + 1)
  }

  async function remove() {
    const label = formatAnimalId(id)
    if (!window.confirm(`Delete ${label}? Its medical, vaccination and foster records will be deleted too.`)) {
      return
    }
    setMsg('')

    const { error } = await supabase.from('animals').delete().eq('animal_id', id)
    if (error) {
      // Foreign key violation = animal has a completed adoption (ON DELETE RESTRICT)
      if (error.code === '23503') {
        return setMsg(`${label} cannot be deleted because it has a completed adoption record.`)
      }
      return setMsg(error.message)
    }
    navigate('/staff/animals')
  }

  if (!isValidNumericId) return <p className="p-6">No animal found with ID {id}.</p>
  if (error) return <p className="p-6 text-red-600">{error}</p>
  if (!data) return <p className="p-6">Loading…</p>
  if (!data.animal) return <p className="p-6">No animal found with ID {id}.</p>

  const a = data.animal
  const statusLocked = !EDITABLE_STATUSES.includes(a.current_status)

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <Link to="/staff/animals" className="text-sm text-emerald-700 underline">← All animals</Link>

      <div className="bg-white rounded shadow p-4 flex gap-4">
        {a.photo_url ? (
          <img src={a.photo_url} alt={a.name || 'Animal'} className="w-32 h-32 object-cover rounded" />
        ) : (
          <div className="w-32 h-32 bg-gray-200 rounded flex items-center justify-center text-xs">No photo</div>
        )}

        {!editing ? (
          <div className="space-y-1 flex-1">
            <p className="font-mono text-2xl font-bold">{formatAnimalId(a.animal_id)}</p>
            <p className="text-lg">{a.name || 'Unnamed'}</p>
            <p className="text-sm">{a.species}{a.breed ? ` · ${a.breed}` : ''} · Sex: {a.sex || 'U'}</p>
            <p className="text-sm">Status: <b>{a.current_status}</b></p>
            <p className="text-sm text-gray-600">Rescued: {a.rescue_date}</p>
            <div className="flex gap-2 pt-2">
              <button onClick={startEdit} className="bg-emerald-700 text-white px-3 py-1 rounded text-sm">
                Edit
              </button>
              {employee?.role === 'admin' && (
                <button onClick={remove} className="bg-red-600 text-white px-3 py-1 rounded text-sm">
                  Delete
                </button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="flex-1 grid sm:grid-cols-2 gap-2">
            <input name="name" value={form.name} onChange={upd} className="border p-2 rounded" placeholder="Name" />
            <input name="species" value={form.species} onChange={upd} className="border p-2 rounded" placeholder="Species *" />
            <input name="breed" value={form.breed} onChange={upd} className="border p-2 rounded" placeholder="Breed" />
            <select name="sex" value={form.sex} onChange={upd} className="border p-2 rounded">
              <option value="U">Sex unknown</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
            <select
              name="current_status"
              value={form.current_status}
              onChange={upd}
              disabled={statusLocked}
              className="border p-2 rounded sm:col-span-2 disabled:bg-gray-100"
            >
              {statusLocked && (
                <option value={a.current_status}>{a.current_status} (set automatically)</option>
              )}
              {EDITABLE_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button className="bg-emerald-700 text-white p-2 rounded">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="border p-2 rounded">
              Cancel
            </button>
          </form>
        )}
      </div>

      {msg && <p className="text-red-600 text-sm">{msg}</p>}

      <div className="bg-white rounded shadow p-3 flex flex-wrap gap-3 text-sm">
        <span className="font-semibold">Quick actions:</span>
        <Link className="text-emerald-700 underline" to={`/staff/medical?animal=${a.animal_id}`}>
          Add medical record
        </Link>
        <Link className="text-emerald-700 underline" to={`/staff/vaccinations?animal=${a.animal_id}`}>
          Add vaccination
        </Link>
        <Link className="text-emerald-700 underline" to={`/staff/foster?animal=${a.animal_id}`}>
          Place in foster home
        </Link>
      </div>

      <Section title="Medical history" empty={data.med.length === 0}>
        <ul className="text-sm space-y-2">
          {data.med.map((m) => (
            <li key={m.record_id}>
              <b>{m.record_date}</b>: {m.diagnosis}
              {m.treatment && <> → {m.treatment}</>}
              {m.vet && <span className="text-gray-500"> ({m.vet.vet_name})</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Vaccinations" empty={data.vac.length === 0}>
        <ul className="text-sm space-y-1">
          {data.vac.map((v) => (
            <li key={v.vaccination_id}>
              {v.vaccine?.vaccine_name}: given {v.date_given}, next due <b>{v.next_due_date || '-'}</b>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Foster history" empty={data.fos.length === 0}>
        <ul className="text-sm space-y-1">
          {data.fos.map((f) => (
            <li key={f.placement_id}>
              {f.home?.name}: {f.start_date} → {f.end_date || 'present'}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Adoption requests" empty={data.ado.length === 0}>
        <ul className="text-sm space-y-1">
          {data.ado.map((r) => (
            <li key={r.adoption_req_id}>{r.adopter?.name}: {r.status}</li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
