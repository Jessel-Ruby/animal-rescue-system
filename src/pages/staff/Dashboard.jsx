import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

function Card({ label, value }) {
  return (
    <div className="bg-white rounded shadow p-4 text-center">
      <p className="text-3xl font-bold text-emerald-700">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  )
}

export default function Dashboard() {
  const [error, setError] = useState('')
  const [animals, setAnimals] = useState([])
  const [homes, setHomes] = useState([])
  const [due, setDue] = useState([])
  const [pendingRescue, setPendingRescue] = useState(0)
  const [pendingAdopt, setPendingAdopt] = useState(0)

  useEffect(() => {
    const fail = (e) => e && setError(e.message)

    supabase.from('v_animal_summary').select('current_status')
      .then(({ data, error }) => { fail(error); if (data) setAnimals(data) })

    supabase.from('v_foster_occupancy').select('*').order('foster_id')
      .then(({ data, error }) => { fail(error); if (data) setHomes(data) })

    supabase.from('v_vaccinations_due').select('*').order('next_due_date')
      .then(({ data, error }) => { fail(error); if (data) setDue(data) })

    supabase.from('rescue_requests').select('*', { count: 'exact', head: true })
      .eq('status', 'pending')
      .then(({ count, error }) => { fail(error); setPendingRescue(count ?? 0) })

    supabase.from('adoption_requests').select('*', { count: 'exact', head: true })
      .eq('status', 'pending')
      .then(({ count, error }) => { fail(error); setPendingAdopt(count ?? 0) })
  }, [])

  const countStatus = (s) => animals.filter((a) => a.current_status === s).length

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      {error && <p className="text-red-600 mb-3">Error: {error}</p>}

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card label="Under treatment" value={countStatus('under_treatment')} />
        <Card label="In foster" value={countStatus('in_foster')} />
        <Card label="Available" value={countStatus('available')} />
        <Card label="Adopted" value={countStatus('adopted')} />
        <Card label="Pending rescue requests" value={pendingRescue} />
        <Card label="Pending adoption requests" value={pendingAdopt} />
        <Card label="Vaccinations due" value={due.length} />
      </div>

      <h2 className="font-bold mt-8 mb-2">Foster home occupancy</h2>
      <table className="w-full bg-white rounded shadow text-left">
        <thead><tr className="border-b">
          <th className="p-2">Home</th><th className="p-2">Count</th>
          <th className="p-2">Capacity</th><th className="p-2">Free</th><th className="p-2">% full</th>
        </tr></thead>
        <tbody>
          {homes.map((h) => (
            <tr key={h.foster_id} className="border-b">
              <td className="p-2">{h.name}</td>
              <td className="p-2">{h.current_count}</td>
              <td className="p-2">{h.max_capacity}</td>
              <td className="p-2">{h.free_spaces}</td>
              <td className="p-2">{h.pct_full}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="font-bold mt-8 mb-2">Vaccinations due or overdue</h2>
      <table className="w-full bg-white rounded shadow text-left">
        <thead><tr className="border-b">
          <th className="p-2">Animal</th><th className="p-2">Vaccine</th>
          <th className="p-2">Due date</th><th className="p-2">State</th>
        </tr></thead>
        <tbody>
          {due.map((d) => (
            <tr key={d.animal_id + d.vaccine_name}
                className={d.due_state === 'OVERDUE' ? 'bg-red-50' : 'bg-amber-50'}>
              <td className="p-2">{d.name}</td>
              <td className="p-2">{d.vaccine_name}</td>
              <td className="p-2">{d.next_due_date}</td>
              <td className="p-2">{d.due_state}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}