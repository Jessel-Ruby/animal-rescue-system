import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { formatAnimalId } from '../lib/ids'


export default function Adopt() {
  const [animals, setAnimals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    supabase
      .from('v_available_animals')
      .select('animal_id, name, species, breed, sex, photo_url, current_status')
      .order('animal_id')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setAnimals(data)
        setLoading(false)
      })
  }, [])

  const handleApply = async (e) => {
  e.preventDefault()
  setFormError('')
  setMessage('')

  if (!name.trim()) {
    setFormError('Please enter your name.')
    return
  }

  if (!/^\d{10}$/.test(phone)) {
    setFormError('Please enter a valid 10-digit phone number.')
    return
  }

  const { data, error } = await supabase.rpc('submit_adoption_request', {
    p_name: name.trim(),
    p_phone: phone,
    p_animal_id: selected.animal_id,
  })

  if (error) {
    setFormError(error.message)
    return
  }

  const applicationId = Array.isArray(data)
    ? data[0]?.application_id
    : data?.application_id ?? data

  setMessage(`Application submitted successfully! Application ID: ${applicationId}`)
  setName('')
  setPhone('')
  setSelected(null)
}

  if (loading) return <p className="p-6">Loading animals…</p>
  if (error) return <p className="p-6 text-red-600">Error: {error}</p>

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Animals available for adoption</h1>

      {animals.length === 0 && <p>No animals are available right now.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {animals.map((a) => (
          <div key={a.animal_id} className="bg-white rounded shadow p-4">
            {a.photo_url && (
              <img src={a.photo_url} alt={a.name || 'Animal'}
                   className="w-full h-40 object-cover rounded mb-2" />
            )}
            <p className="text-sm text-gray-500">{formatAnimalId(a.animal_id)}</p>
            <h2 className="font-bold">{a.name || 'Unnamed'}</h2>
            <p className="text-sm">{a.species}{a.breed ? ` · ${a.breed}` : ''}</p>
            <button
              onClick={() => setSelected(a)}
              className="mt-3 bg-emerald-700 text-white px-3 py-1 rounded"
            >
              Apply to adopt
            </button>
          </div>
        ))}
      </div>

      {message && (
  <p className="mt-4 text-green-700 font-medium">{message}</p>
)}

{selected && (
  <form onSubmit={handleApply} className="mt-6 bg-white rounded shadow p-5 max-w-md">
    <h2 className="text-xl font-bold mb-3">
      Apply to adopt {selected.name}
    </h2>

    <label className="block mb-1">Your name</label>
    <input
      type="text"
      value={name}
      onChange={(e) => setName(e.target.value)}
      className="w-full border rounded p-2 mb-3"
      placeholder="Enter your full name"
    />

    <label className="block mb-1">Phone number</label>
    <input
      type="tel"
      value={phone}
      onChange={(e) => setPhone(e.target.value)}
      className="w-full border rounded p-2 mb-3"
      placeholder="10-digit phone number"
    />

    {formError && (
      <p className="text-red-600 mb-3">{formError}</p>
    )}

    <button
      type="submit"
      className="bg-emerald-700 text-white px-4 py-2 rounded"
    >
      Submit application
    </button>

    <button
      type="button"
      onClick={() => {
        setSelected(null)
        setFormError('')
      }}
      className="ml-2 border px-4 py-2 rounded"
    >
      Cancel
    </button>
  </form>
)}
    </div>
  )
}