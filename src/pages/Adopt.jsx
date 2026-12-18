import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { formatAnimalId } from '../lib/ids'

function AnimalPhoto({ src, name, species }) {
  const [imgError, setImgError] = useState(false)

  if (!src || imgError) {
    return (
      <div
        role="img"
        aria-label={`Placeholder image for ${name || species || 'animal'}`}
        className="w-full h-40 rounded mb-2 bg-emerald-50 border border-emerald-100 flex flex-col items-center justify-center text-emerald-700"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          className="w-12 h-12 opacity-75"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="20" cy="22" r="5" />
          <circle cx="32" cy="17" r="5" />
          <circle cx="44" cy="22" r="5" />
          <circle cx="14" cy="34" r="4.5" />
          <path d="M32 27c-9 0-15 7-15 14 0 5 4 9 9 9 2.5 0 4.2-.8 6-.8s3.5.8 6 .8c5 0 9-4 9-9 0-7-6-14-15-14z" />
        </svg>
        <span className="text-xs mt-1 text-emerald-800/80">No photo available</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={name || 'Animal'}
      onError={() => setImgError(true)}
      className="w-full h-40 object-cover rounded mb-2"
    />
  )
}

export default function Adopt() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [animals, setAnimals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [speciesFilter, setSpeciesFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const searchQuery = searchParams.get('q') ?? ''

  useEffect(() => {
    let cancelled = false

    async function loadAnimals() {
      const { data, error } = await supabase
        .from('v_available_animals')
        .select('animal_id, name, species, breed, sex, photo_url, current_status')
        .order('animal_id')

      if (cancelled) return
      if (error) setError(error.message)
      else {
        setError('')
        setAnimals(data ?? [])
      }
      setLoading(false)
    }

    loadAnimals()
    return () => {
      cancelled = true
    }
  }, [])

  const speciesOptions = useMemo(() => {
    const unique = new Set(
      animals.map((a) => a.species).filter(Boolean),
    )
    return Array.from(unique).sort()
  }, [animals])

  const filteredAnimals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return animals.filter((a) => {
      if (speciesFilter && a.species !== speciesFilter) return false
      if (!q) return true
      const haystack = [
        formatAnimalId(a.animal_id),
        String(a.animal_id),
        a.name,
        a.species,
        a.breed,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [animals, speciesFilter, searchQuery])

  const handleSearchChange = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value.trim()) {
      next.set('q', value)
    } else {
      next.delete('q')
    }
    setSearchParams(next, { replace: true })
  }

  const handleApply = async (e) => {
    e.preventDefault()
    if (submitting || !selected) return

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

    setSubmitting(true)
    try {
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
        ? data[0]?.adoption_req_id ?? data[0]?.application_id ?? data[0]
        : data?.adoption_req_id ?? data?.application_id ?? data

      if (!applicationId) {
        setFormError('Application was submitted, but no Application ID was returned.')
        return
      }

      setMessage(`Application submitted successfully! Application ID: ${applicationId}`)
      setName('')
      setPhone('')
      setSelected(null)
    } catch (unexpectedError) {
      setFormError(unexpectedError?.message || 'Unable to submit adoption application.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p className="p-6">Loading animals…</p>
  if (error) return <p className="p-6 text-red-600">Error: {error}</p>

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Animals available for adoption</h1>

      <div className="bg-emerald-50 border border-emerald-200 rounded p-4 mb-6 text-sm text-emerald-950 space-y-1">
        <p className="font-semibold">How to apply for adoption</p>
        <ol className="list-decimal list-inside space-y-0.5 text-emerald-900">
          <li>Browse or filter the animals below by name, breed, ID, or species.</li>
          <li>Click <strong>Apply to adopt</strong> on the animal you would like to welcome home.</li>
          <li>Enter your full name and a valid 10-digit phone number, then submit.</li>
        </ol>
        <p className="pt-1 text-emerald-900">
          After submitting your application, our staff will contact you. Please keep your Application ID for future reference.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="search"
          aria-label="Search animals"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search by name, breed, species, or ID (e.g. Mitti, Cat, ANM-0002)"
          className="flex-1 min-w-64 border rounded px-3 py-2 bg-white"
        />
        <select
          aria-label="Filter by species"
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">All species</option>
          {speciesOptions.map((species) => (
            <option key={species} value={species}>
              {species}
            </option>
          ))}
        </select>
        {(searchQuery || speciesFilter) && (
          <button
            type="button"
            onClick={() => {
              setSpeciesFilter('')
              handleSearchChange('')
            }}
            className="border rounded px-3 py-2 text-sm hover:bg-gray-100"
          >
            Clear filters
          </button>
        )}
      </div>

      {animals.length === 0 && <p>No animals are available right now.</p>}

      {animals.length > 0 && filteredAnimals.length === 0 && (
        <p className="text-gray-600">No animals match your search or filter.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredAnimals.map((a) => (
          <div key={a.animal_id} className="bg-white rounded shadow p-4">
            <AnimalPhoto src={a.photo_url} name={a.name} species={a.species} />
            <p className="text-sm text-gray-500">{formatAnimalId(a.animal_id)}</p>
            <h2 className="font-bold">{a.name || 'Unnamed'}</h2>
            <p className="text-sm">
              {a.species}
              {a.breed ? ` · ${a.breed}` : ''}
              {a.sex ? ` · ${a.sex}` : ''}
            </p>
            <button
              onClick={() => {
                setSelected(a)
                setFormError('')
              }}
              className="mt-3 bg-emerald-700 text-white px-3 py-1 rounded"
            >
              Apply to adopt
            </button>
          </div>
        ))}
      </div>

      {message && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded p-4 text-green-800 space-y-1">
          <p className="font-medium">{message}</p>
          <p className="text-sm">
            After submitting your application, our staff will contact you. Please keep your Application ID for future reference.
          </p>
        </div>
      )}

      {selected && (
        <form onSubmit={handleApply} className="mt-6 bg-white rounded shadow p-5 max-w-md">
          <h2 className="text-xl font-bold mb-3">
            Apply to adopt {selected.name || formatAnimalId(selected.animal_id)}
          </h2>

          <label className="block mb-1" htmlFor="adopt-name">Your name</label>
          <input
            id="adopt-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded p-2 mb-3"
            placeholder="Enter your full name"
          />

          <label className="block mb-1" htmlFor="adopt-phone">Phone number</label>
          <input
            id="adopt-phone"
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
            disabled={submitting}
            className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit application'}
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
