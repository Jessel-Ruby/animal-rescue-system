import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { supabase } from '../../lib/supabaseClient'
import Spinner from '../../../Spinner'
import ErrorMessage from '../../../ErrorMessage'
import EmptyState from '../../../EmptyState'

function Card({ label, value }) {
  return (
    <div className="bg-white rounded shadow p-4 text-center">
      <p className="text-3xl font-bold text-emerald-700">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  )
}

const STATUS_COLORS = {
  under_treatment: '#d97706',
  in_foster: '#2563eb',
  available: '#16a34a',
  adopted: '#047857',
  deceased: '#6b7280',
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [animals, setAnimals] = useState([])
  const [homes, setHomes] = useState([])
  const [due, setDue] = useState([])
  const [pendingRescue, setPendingRescue] = useState(0)
  const [pendingAdopt, setPendingAdopt] = useState(0)
  const [adoptionsThisMonth, setAdoptionsThisMonth] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const fail = (e) => e && setError(e.message)
      const now = new Date()
      const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

      const [animalsRes, homesRes, dueRes, rescueRes, adoptRes, adoptionMonthRes] = await Promise.all([
        supabase.from('v_animal_summary').select('current_status'),
        supabase.from('v_foster_occupancy').select('*').order('foster_id'),
        supabase.from('v_vaccinations_due').select('*').order('next_due_date'),
        supabase.from('rescue_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('adoption_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('adoption').select('*', { count: 'exact', head: true }).gte('adoption_date', monthStart),
      ])

      if (cancelled) return

      fail(animalsRes.error || homesRes.error || dueRes.error || rescueRes.error || adoptRes.error || adoptionMonthRes.error)
      if (animalsRes.data) setAnimals(animalsRes.data)
      if (homesRes.data) setHomes(homesRes.data)
      if (dueRes.data) setDue(dueRes.data)
      setPendingRescue(rescueRes.count ?? 0)
      setPendingAdopt(adoptRes.count ?? 0)
      setAdoptionsThisMonth(adoptionMonthRes.count ?? 0)
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const countStatus = (s) => animals.filter((a) => a.current_status === s).length

  const statusChartData = [
    { key: 'under_treatment', name: 'Under treatment', value: countStatus('under_treatment') },
    { key: 'in_foster', name: 'In foster', value: countStatus('in_foster') },
    { key: 'available', name: 'Available', value: countStatus('available') },
    { key: 'adopted', name: 'Adopted', value: countStatus('adopted') },
    ...(countStatus('deceased') > 0
      ? [{ key: 'deceased', name: 'Deceased', value: countStatus('deceased') }]
      : []),
  ].filter((item) => item.value > 0)

  const occupancyChartData = homes.map((h) => ({
    name: h.name,
    Occupied: Number(h.current_count ?? 0),
    Free: Math.max(0, Number(h.free_spaces ?? 0)),
  }))

  const overdueVaccCount = due.filter((d) => d.due_state === 'OVERDUE').length
  const dueSoonVaccCount = due.filter((d) => d.due_state !== 'OVERDUE').length

  const workloadChartData = [
    { name: 'Rescue reqs', count: pendingRescue },
    { name: 'Adopt reqs', count: pendingAdopt },
    { name: 'Vacc overdue', count: overdueVaccCount },
    { name: 'Vacc due soon', count: dueSoonVaccCount },
  ]

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <ErrorMessage error={error} />
      {loading && <Spinner label="Loading dashboard data…" />}

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card label="Under treatment" value={countStatus('under_treatment')} />
        <Card label="In foster" value={countStatus('in_foster')} />
        <Card label="Available" value={countStatus('available')} />
        <Card label="Adopted" value={countStatus('adopted')} />
        <Card label="Pending rescue requests" value={pendingRescue} />
        <Card label="Pending adoption requests" value={pendingAdopt} />
        <Card label="Adoptions this month" value={adoptionsThisMonth} />
        <Card label="Vaccinations due" value={due.length} />
      </div>

      {!loading && (
        <div className="grid gap-6 md:grid-cols-2 mt-8">
          <section className="bg-white rounded shadow p-4">
            <h2 className="font-bold mb-2">Animal status breakdown</h2>
            {statusChartData.length === 0 ? (
              <EmptyState title="No animal records available to chart." />
            ) : (
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={2}
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {statusChartData.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={STATUS_COLORS[entry.key] || '#047857'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="bg-white rounded shadow p-4">
            <h2 className="font-bold mb-2">Pending actions &amp; alerts</h2>
            {workloadChartData.every((item) => item.count === 0) ? (
              <EmptyState title="No pending requests or vaccination alerts." />
            ) : (
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={workloadChartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Items needing attention" fill="#047857" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="bg-white rounded shadow p-4 md:col-span-2">
            <h2 className="font-bold mb-2">Foster home capacity vs occupancy</h2>
            {occupancyChartData.length === 0 ? (
              <EmptyState title="No foster home occupancy data available." />
            ) : (
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={occupancyChartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Occupied" stackId="cap" fill="#2563eb" />
                    <Bar dataKey="Free" stackId="cap" fill="#bbf7d0" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      )}

      <h2 className="font-bold mt-8 mb-2">Foster home occupancy</h2>
      {homes.length === 0 && !loading ? (
        <EmptyState title="No foster homes found." />
      ) : (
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
      )}

      <h2 className="font-bold mt-8 mb-2">Vaccinations due or overdue</h2>
      {due.length === 0 && !loading ? (
        <EmptyState title="No vaccinations due or overdue." />
      ) : (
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
      )}
    </div>
  )
}
