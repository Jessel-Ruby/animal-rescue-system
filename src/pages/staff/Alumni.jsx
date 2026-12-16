import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId } from '../../lib/ids'

export default function Alumni() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase
        .from('adoption')
        .select(
          'adoption_id, adoption_date, alumni_consent, adoption_requests:adoption_req_id(adoption_req_id, animal:animal_id(animal_id, name, species), adopter:adopter_id(name, phone))',
        )
        .order('adoption_date', { ascending: false })

      if (cancelled) return
      if (error) setError(error.message)
      else {
        setError('')
        setRows(data || [])
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reload])

  async function toggleConsent(adoptionId, nextConsent) {
    setError('')
    const { data, error } = await supabase
      .from('adoption')
      .update({ alumni_consent: nextConsent })
      .eq('adoption_id', adoptionId)
      .select()

    if (error) return setError(error.message)
    if (!data || data.length === 0) {
      return setError('Update was blocked. Are you logged in as staff?')
    }
    setReload((n) => n + 1)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Alumni showcase consent</h1>

      <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-sm">
        Ask the adopter for permission before turning this on.
      </p>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <table className="w-full bg-white rounded shadow text-sm">
        <thead className="text-left bg-gray-100">
          <tr>
            <th className="p-2">Animal</th>
            <th>Adopter</th>
            <th>Adoption date</th>
            <th className="p-2">Show in alumni</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const animal = r.adoption_requests?.animal
            const adopter = r.adoption_requests?.adopter
            return (
              <tr key={r.adoption_id} className="border-t">
                <td className="p-2">
                  {animal ? (
                    <>
                      <Link className="text-emerald-700 underline font-mono" to={`/staff/animals/${animal.animal_id}`}>
                        {formatAnimalId(animal.animal_id)}
                      </Link>{' '}
                      {animal.name || 'Unnamed'} ({animal.species})
                    </>
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  {adopter ? `${adopter.name} (${adopter.phone})` : '-'}
                </td>
                <td>{r.adoption_date}</td>
                <td className="p-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(r.alumni_consent)}
                      onChange={(e) => toggleConsent(r.adoption_id, e.target.checked)}
                    />
                    <span>{r.alumni_consent ? 'Yes' : 'No'}</span>
                  </label>
                </td>
              </tr>
            )
          })}
          {rows.length === 0 && !error && (
            <tr>
              <td className="p-4 text-gray-500" colSpan={4}>No completed adoptions yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
