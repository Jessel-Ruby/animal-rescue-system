import { useAuth } from '../../context/useAuth'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId } from '../../lib/ids'

export default function Adoptions() {
  const [pending, setPending] = useState([])
  const [completed, setCompleted] = useState([])
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0) // bump this number to reload
  const { employee } = useAuth()
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase
      .from('adoption_requests')
      .select('adoption_req_id, status, adopter(name, phone), animals(animal_id, name, species)')
      .eq('status', 'pending')
      .order('adoption_req_id')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setPending(data)
      })
    supabase
      .from('adoption')
      .select('adoption_id, adoption_date, follow_up_date, adoption_requests(adopter(name, phone), animals(animal_id, name))')
      .order('adoption_date', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setCompleted(data)
      })
  }, [refresh])

  async function approve(id) {
  setError('')
  setMessage('')
  const { data, error } = await supabase.rpc('approve_adoption', {
    p_adoption_req_id: id,
  })
  if (error) return setError(error.message)
  setMessage(`Request #${id} approved. Adoption #${data} created.`)
  setRefresh((n) => n + 1)
}

async function reject(id) {
  setError('')
  setMessage('')
  const { error } = await supabase
    .from('adoption_requests')
    .update({ status: 'rejected', reviewed_by: employee.emp_id })
    .eq('adoption_req_id', id)
    .eq('status', 'pending')
  if (error) return setError(error.message)
  setMessage(`Request #${id} rejected.`)
  setRefresh((n) => n + 1)
}

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Adoption requests</h1>
      {error && <p className="text-red-600 mb-3">Error: {error}</p>}
      {message && <p className="text-green-700 mb-3">{message}</p>}


      <h2 className="font-bold mb-2">Pending</h2>
      {pending.length === 0 ? (
        <p className="text-gray-500">No pending requests.</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Req #</th>
              <th className="p-2">Animal</th>
              <th className="p-2">Adopter</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {pending.map((r) => (
              <tr key={r.adoption_req_id} className="border-b">
                <td className="p-2">{r.adoption_req_id}</td>
                <td className="p-2">
                  {formatAnimalId(r.animals.animal_id)} {r.animals.name} ({r.animals.species})
                </td>
                <td className="p-2">{r.adopter.name}</td>
                <td className="p-2">{r.adopter.phone}</td>
                <td className="p-2">
                                    <button onClick={() => approve(r.adoption_req_id)}
                          className="bg-emerald-700 text-white px-3 py-1 rounded mr-2">
                    Approve
                  </button>
                  <button onClick={() => reject(r.adoption_req_id)}
                          className="border border-red-600 text-red-600 px-3 py-1 rounded">
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 className="font-bold mt-8 mb-2">Completed adoptions</h2>
      {completed.length === 0 ? (
        <p className="text-gray-500">No completed adoptions yet.</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Adoption #</th>
              <th className="p-2">Animal</th>
              <th className="p-2">Adopter</th>
              <th className="p-2">Adopted on</th>
              <th className="p-2">Follow-up by</th>
            </tr>
          </thead>
          <tbody>
            {completed.map((c) => (
              <tr key={c.adoption_id} className="border-b">
                <td className="p-2">{c.adoption_id}</td>
                <td className="p-2">
                  {formatAnimalId(c.adoption_requests.animals.animal_id)} {c.adoption_requests.animals.name}
                </td>
                <td className="p-2">{c.adoption_requests.adopter.name}</td>
                <td className="p-2">{c.adoption_date}</td>
                <td className="p-2">{c.follow_up_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}