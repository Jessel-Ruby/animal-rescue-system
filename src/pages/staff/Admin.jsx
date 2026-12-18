import { useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { supabase } from '../../lib/supabaseClient'
import Spinner from '../../../Spinner'
import ErrorMessage from '../../../ErrorMessage'

const TABS = [
  { id: 'vet', label: 'Veterinarian' },
  { id: 'vaccine', label: 'Vaccine' },
  { id: 'foster', label: 'Foster home' },
]

export default function Admin() {
  const { employee, loading: authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState('vet')
  const [submitting, setSubmitting] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [vetName, setVetName] = useState('')
  const [vetPhone, setVetPhone] = useState('')

  const [vaccineName, setVaccineName] = useState('')
  const [intervalDays, setIntervalDays] = useState('')

  const [homeName, setHomeName] = useState('')
  const [maxCapacity, setMaxCapacity] = useState('')

  function clearFeedback() {
    setError('')
    setMessage('')
  }

  async function addVet(e) {
    e.preventDefault()
    clearFeedback()
    if (submitting) return

    const name = vetName.trim()
    const phone = vetPhone.trim()

    if (!name) {
      setError('Veterinarian name is required.')
      return
    }

    setSubmitting('vet')
    try {
      const { error: insertError } = await supabase
        .from('vet')
        .insert({
          vet_name: name,
          vet_phone_no: phone || null,
        })
        .select()
        .single()

      if (insertError) {
        setError(insertError.message)
        return
      }

      setVetName('')
      setVetPhone('')
      setMessage('Veterinarian added successfully.')
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to add veterinarian.')
    } finally {
      setSubmitting('')
    }
  }

  async function addVaccine(e) {
    e.preventDefault()
    clearFeedback()
    if (submitting) return

    const name = vaccineName.trim()
    const days = Number(intervalDays)

    if (!name) {
      setError('Vaccine name is required.')
      return
    }
    if (!Number.isInteger(days) || days <= 0) {
      setError('Interval days must be a positive whole number.')
      return
    }

    setSubmitting('vaccine')
    try {
      const { error: insertError } = await supabase
        .from('vaccine')
        .insert({
          vaccine_name: name,
          interval_days: days,
        })
        .select()
        .single()

      if (insertError) {
        setError(insertError.message)
        return
      }

      setVaccineName('')
      setIntervalDays('')
      setMessage('Vaccine added successfully.')
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to add vaccine.')
    } finally {
      setSubmitting('')
    }
  }

  async function addFosterHome(e) {
    e.preventDefault()
    clearFeedback()
    if (submitting) return

    const name = homeName.trim()
    const capacity = Number(maxCapacity)

    if (!name) {
      setError('Foster home name is required.')
      return
    }
    if (!Number.isInteger(capacity) || capacity <= 0) {
      setError('Maximum capacity must be a positive whole number.')
      return
    }

    setSubmitting('foster')
    try {
      const { error: insertError } = await supabase
        .from('foster_home')
        .insert({
          name,
          max_capacity: capacity,
        })
        .select()
        .single()

      if (insertError) {
        setError(insertError.message)
        return
      }

      setHomeName('')
      setMaxCapacity('')
      setMessage('Foster home added successfully.')
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to add foster home.')
    } finally {
      setSubmitting('')
    }
  }

  if (authLoading) {
    return <Spinner label="Checking administrator access..." />
  }

  if (!employee) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <ErrorMessage error="This login has no matching employee record." />
      </div>
    )
  }

  if (employee.role !== 'admin') {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <ErrorMessage error="You do not have permission to access the admin page." />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="text-sm text-gray-600">Add veterinarians, vaccines and foster homes.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              clearFeedback()
              setActiveTab(tab.id)
            }}
            disabled={Boolean(submitting)}
            className={`rounded px-4 py-2 text-sm disabled:opacity-50 ${
              activeTab === tab.id
                ? 'bg-emerald-700 text-white'
                : 'border border-gray-300 bg-white text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <ErrorMessage error={error} />}
      {message && <p className="text-sm text-green-700">{message}</p>}

      {activeTab === 'vet' && (
        <form onSubmit={addVet} className="bg-white rounded shadow p-4 space-y-3">
          <h2 className="text-lg font-semibold">Add Veterinarian</h2>
          <div>
            <label htmlFor="vet-name" className="block text-sm font-medium mb-1">
              Veterinarian name
            </label>
            <input
              id="vet-name"
              className="w-full border p-2 rounded"
              value={vetName}
              onChange={(e) => setVetName(e.target.value)}
              maxLength={100}
              required
            />
          </div>
          <div>
            <label htmlFor="vet-phone" className="block text-sm font-medium mb-1">
              Phone number
            </label>
            <input
              id="vet-phone"
              className="w-full border p-2 rounded"
              value={vetPhone}
              onChange={(e) => setVetPhone(e.target.value)}
              maxLength={15}
            />
          </div>
          <button
            type="submit"
            disabled={Boolean(submitting)}
            className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {submitting === 'vet' ? 'Adding...' : 'Add veterinarian'}
          </button>
        </form>
      )}

      {activeTab === 'vaccine' && (
        <form onSubmit={addVaccine} className="bg-white rounded shadow p-4 space-y-3">
          <h2 className="text-lg font-semibold">Add Vaccine</h2>
          <div>
            <label htmlFor="vaccine-name" className="block text-sm font-medium mb-1">
              Vaccine name
            </label>
            <input
              id="vaccine-name"
              className="w-full border p-2 rounded"
              value={vaccineName}
              onChange={(e) => setVaccineName(e.target.value)}
              maxLength={60}
              required
            />
          </div>
          <div>
            <label htmlFor="interval-days" className="block text-sm font-medium mb-1">
              Interval days
            </label>
            <input
              id="interval-days"
              type="number"
              min="1"
              step="1"
              className="w-full border p-2 rounded"
              value={intervalDays}
              onChange={(e) => setIntervalDays(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={Boolean(submitting)}
            className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {submitting === 'vaccine' ? 'Adding...' : 'Add vaccine'}
          </button>
        </form>
      )}

      {activeTab === 'foster' && (
        <form onSubmit={addFosterHome} className="bg-white rounded shadow p-4 space-y-3">
          <h2 className="text-lg font-semibold">Add Foster Home</h2>
          <div>
            <label htmlFor="home-name" className="block text-sm font-medium mb-1">
              Foster home name
            </label>
            <input
              id="home-name"
              className="w-full border p-2 rounded"
              value={homeName}
              onChange={(e) => setHomeName(e.target.value)}
              maxLength={100}
              required
            />
          </div>
          <div>
            <label htmlFor="max-capacity" className="block text-sm font-medium mb-1">
              Maximum capacity
            </label>
            <input
              id="max-capacity"
              type="number"
              min="1"
              step="1"
              className="w-full border p-2 rounded"
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={Boolean(submitting)}
            className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {submitting === 'foster' ? 'Adding...' : 'Add foster home'}
          </button>
        </form>
      )}
    </div>
  )
}
