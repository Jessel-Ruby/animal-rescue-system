import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/useAuth'
import { formatAnimalId } from '../../lib/ids'

export default function MyHome() {
  const { employee } = useAuth()
  const fosterId = employee?.foster_id

  const [home, setHome] = useState(null)
  const [placements, setPlacements] = useState([])
  const [due, setDue] = useState([])
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!fosterId) return
    let cancelled = false

    async function load() {
      setLoaded(false)
      setError('')
      const [homeRes, placedRes] = await Promise.all([
        supabase
          .from('foster_home')
          .select('foster_id, name, max_capacity, current_count')
          .eq('foster_id', fosterId)
          .maybeSingle(),
        supabase
          .from('foster_history')
          .select('placement_id, start_date, animal:animal_id(animal_id, name, species, breed, current_status)')
          .eq('foster_id', fosterId)
          .is('end_date', null)
          .order('start_date', { ascending: false }),
      ])

      if (cancelled) return
      const firstErr = homeRes.error || placedRes.error
      if (firstErr) {
        setError(firstErr.message)
        setLoaded(true)
        return
      }

      const openPlacements = placedRes.data || []
      const animalIds = openPlacements
        .map((p) => p.animal?.animal_id)
        .filter((id) => id !== undefined && id !== null)

      let dueRows = []
      if (animalIds.length > 0) {
        const dueRes = await supabase
          .from('v_vaccinations_due')
          .select('animal_id, name, vaccine_name, date_given, next_due_date, due_state')
          .in('animal_id', animalIds)
          .order('next_due_date', { ascending: true })

        if (cancelled) return
        if (dueRes.error) {
          setError(dueRes.error.message)
          setLoaded(true)
          return
        }
        dueRows = dueRes.data || []
      }

      setError('')
      setHome(homeRes.data)
      setPlacements(openPlacements)
      setDue(dueRows)
      setLoaded(true)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [fosterId])

  if (!fosterId) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded shadow p-6 space-y-2">
          <h1 className="text-2xl font-bold">My foster home</h1>
          <p className="text-gray-600">
            Your account is not assigned to a foster home yet. Please contact an administrator.
          </p>
        </div>
      </div>
    )
  }

  if (error) return <p className="p-6 text-red-600">{error}</p>
  if (!loaded) return <p className="p-6">Loading…</p>
  if (!home) return <p className="p-6 text-gray-600">Foster home not found.</p>

  const pct = home.max_capacity > 0
    ? Math.min(100, Math.round((home.current_count / home.max_capacity) * 100))
    : 0

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded shadow p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{home.name}</h1>
          <span className="text-sm font-semibold text-gray-700">
            Capacity: {home.current_count} / {home.max_capacity} ({pct}%)
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded h-3 overflow-hidden">
          <div
            className="bg-emerald-700 h-3 rounded"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <section className="bg-white rounded shadow p-4 space-y-3">
        <h2 className="text-lg font-bold">Currently placed animals</h2>
        {placements.length === 0 ? (
          <p className="text-sm text-gray-500">No animals currently placed here.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left bg-gray-100">
              <tr>
                <th className="p-2">ID</th>
                <th>Name</th>
                <th>Species</th>
                <th>Breed</th>
                <th>Placed since</th>
              </tr>
            </thead>
            <tbody>
              {placements.map((p) => (
                <tr key={p.placement_id} className="border-t">
                  <td className="p-2 font-mono">
                    {p.animal ? (
                      <Link className="text-emerald-700 underline" to={`/staff/animals/${p.animal.animal_id}`}>
                        {formatAnimalId(p.animal.animal_id)}
                      </Link>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>{p.animal?.name || '-'}</td>
                  <td>{p.animal?.species || '-'}</td>
                  <td>{p.animal?.breed || '-'}</td>
                  <td>{p.start_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="bg-white rounded shadow p-4 space-y-3">
        <h2 className="text-lg font-bold">Due or overdue vaccinations</h2>
        {due.length === 0 ? (
          <p className="text-sm text-gray-500">No due vaccinations</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left bg-gray-100">
              <tr>
                <th className="p-2">Animal</th>
                <th>Vaccine</th>
                <th>Due date</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {due.map((d) => (
                <tr
                  key={`${d.animal_id}-${d.vaccine_name}`}
                  className={d.due_state === 'OVERDUE' ? 'border-t bg-red-50' : 'border-t bg-amber-50'}
                >
                  <td className="p-2">
                    <Link className="text-emerald-700 underline font-mono" to={`/staff/animals/${d.animal_id}`}>
                      {formatAnimalId(d.animal_id)}
                    </Link>{' '}
                    {d.name || 'Unnamed'}
                  </td>
                  <td>{d.vaccine_name}</td>
                  <td>{d.next_due_date}</td>
                  <td className="font-semibold">{d.due_state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
