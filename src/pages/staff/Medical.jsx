import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, parseAnimalId } from '../../lib/ids'
import { todayLocal } from '../../utils/localDate'
import ErrorMessage from '../../components/ErrorMessage'

const BLOCKED_STATUSES = ['adopted', 'deceased']

export default function Medical() {
  const [searchParams] = useSearchParams()
  const animalParam = searchParams.get('animal') || ''

  const today = todayLocal()
  const [animalText, setAnimalText] = useState(animalParam)
  const [animal, setAnimal] = useState(null)
  const [records, setRecords] = useState([])
  const [vets, setVets] = useState([])
  const [vetId, setVetId] = useState('')
  const [recordDate, setRecordDate] = useState(today)
  const [diagnosis, setDiagnosis] = useState('')
  const [treatment, setTreatment] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [finding, setFinding] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadVets() {
      const { data, error } = await supabase
        .from('vet')
        .select('vet_id, vet_name')
        .order('vet_name')
      if (cancelled) return
      if (error) setError(error.message)
      else setVets(data || [])
    }

    loadVets()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!animalParam.trim()) return
    let cancelled = false

    async function loadFromQuery() {
      const id = parseAnimalId(animalParam)
      if (!id) {
        await Promise.resolve()
        if (!cancelled) setError('Enter a valid animal ID, like 5 or ANM-0005.')
        return
      }

      const [animalRes, recRes] = await Promise.all([
        supabase
          .from('animals')
          .select('animal_id, name, species, current_status')
          .eq('animal_id', id)
          .maybeSingle(),
        supabase
          .from('medical_records')
          .select('record_id, record_date, diagnosis, treatment, vet(vet_name)')
          .eq('animal_id', id)
          .order('record_date', { ascending: false }),
      ])

      if (cancelled) return
      if (animalRes.error) {
        setError(animalRes.error.message)
        return
      }
      if (!animalRes.data) {
        setError(`No animal found with ID ${formatAnimalId(id)}.`)
        return
      }
      if (recRes.error) {
        setAnimal(animalRes.data)
        setError(recRes.error.message)
        return
      }

      setError('')
      setAnimal(animalRes.data)
      setRecords(recRes.data || [])
    }

    loadFromQuery()
    return () => {
      cancelled = true
    }
  }, [animalParam])

  async function loadRecords(id) {
    const { data, error } = await supabase
      .from('medical_records')
      .select('record_id, record_date, diagnosis, treatment, vet(vet_name)')
      .eq('animal_id', id)
      .order('record_date', { ascending: false })
    if (error) setError(error.message)
    else setRecords(data || [])
  }

  async function findAnimal(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setAnimal(null)
    setRecords([])
    if (finding) return

    const id = parseAnimalId(animalText)
    if (!id) return setError('Enter a valid animal ID, like 5 or ANM-0005.')

    setFinding(true)
    try {
      const { data, error } = await supabase
        .from('animals')
        .select('animal_id, name, species, current_status')
        .eq('animal_id', id)
        .maybeSingle()
      if (error) return setError(error.message)
      if (!data) return setError(`No animal found with ID ${formatAnimalId(id)}.`)

      setAnimal(data)
      await loadRecords(id)
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to find animal.')
    } finally {
      setFinding(false)
    }
  }

  const isBlocked = animal ? BLOCKED_STATUSES.includes(animal.current_status) : false

  async function addRecord(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (submitting) return

    if (!animal) return
    if (isBlocked) {
      return setError(`Cannot add medical records for an animal that is ${animal.current_status}.`)
    }
    if (!diagnosis.trim()) return setError('Diagnosis is required.')

    setSubmitting(true)
    try {
      const { error } = await supabase.from('medical_records').insert({
        animal_id: animal.animal_id,
        vet_id: vetId ? Number(vetId) : null,
        record_date: recordDate,
        diagnosis: diagnosis.trim(),
        treatment: treatment.trim() || null,
      })
      if (error) return setError(error.message)

      setMessage('Medical record saved.')
      setDiagnosis('')
      setTreatment('')
      await loadRecords(animal.animal_id)
    } catch (unexpectedError) {
      setError(unexpectedError?.message || 'Unable to save medical record.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Medical records</h1>

      <form onSubmit={findAnimal} className="bg-white rounded shadow p-4 flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          placeholder="Animal ID (e.g. 3 or ANM-0003)"
          value={animalText}
          onChange={(e) => setAnimalText(e.target.value)}
          required
        />
        <button disabled={finding} className="bg-emerald-700 text-white px-4 rounded disabled:opacity-50">
          {finding ? 'Finding...' : 'Find animal'}
        </button>
      </form>

      <ErrorMessage error={error} />
      {message && <p className="text-green-700 text-sm">{message}</p>}

      {animal && (
        <>
          <section className="bg-white rounded shadow p-4">
            <h2 className="text-lg font-semibold mb-3">
              {formatAnimalId(animal.animal_id)} {animal.name} ({animal.species}, {animal.current_status})
            </h2>
            {records.length === 0 && <p className="text-gray-600">No medical records yet.</p>}
            {records.length > 0 && (
              <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2">Date</th>
                    <th>Diagnosis</th>
                    <th>Treatment</th>
                    <th>Vet</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.record_id} className="border-b">
                      <td className="py-2">{r.record_date}</td>
                      <td>{r.diagnosis}</td>
                      <td>{r.treatment}</td>
                      <td>{r.vet?.vet_name ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </section>

          <form onSubmit={addRecord} className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="text-lg font-semibold">Add a record</h2>
            {isBlocked && (
              <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-2 text-sm">
                This animal is {animal.current_status}. New medical records cannot be added.
              </p>
            )}
            <input
              className="w-full border p-2 rounded disabled:bg-gray-100"
              type="date"
              value={recordDate}
              max={today}
              onChange={(e) => setRecordDate(e.target.value)}
              disabled={isBlocked}
              required
            />
            <select
              className="w-full border p-2 rounded disabled:bg-gray-100"
              value={vetId}
              onChange={(e) => setVetId(e.target.value)}
              disabled={isBlocked}
            >
              <option value="">Vet (optional)…</option>
              {vets.map((v) => (
                <option key={v.vet_id} value={v.vet_id}>{v.vet_name}</option>
              ))}
            </select>
            <input
              className="w-full border p-2 rounded disabled:bg-gray-100"
              placeholder="Diagnosis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              disabled={isBlocked}
              required
            />
            <textarea
              className="w-full border p-2 rounded disabled:bg-gray-100"
              placeholder="Treatment"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              disabled={isBlocked}
            />
            <button
              disabled={isBlocked || submitting}
              className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save record'}
            </button>
          </form>
        </>
      )}
    </div>
  )
}
