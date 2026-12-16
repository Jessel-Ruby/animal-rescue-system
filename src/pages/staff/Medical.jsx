import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { formatAnimalId, parseAnimalId } from '../../lib/ids'

export default function Medical() {
  const today = new Date().toISOString().slice(0, 10)
 const [animalText, setAnimalText] = useState(
  () => new URLSearchParams(window.location.search)
    .get('animal') || ''
)
  const [animal, setAnimal] = useState(null)
  const [records, setRecords] = useState([])
  const [vets, setVets] = useState([])
  const [vetId, setVetId] = useState('')
  const [recordDate, setRecordDate] = useState(today)
  const [diagnosis, setDiagnosis] = useState('')
  const [treatment, setTreatment] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.from('vet').select('vet_id, vet_name').order('vet_name')
      .then(({ data, error }) => error ? setError(error.message) : setVets(data))
  }, [])

  async function loadRecords(id) {
    const { data, error } = await supabase
      .from('medical_records')
      .select('record_id, record_date, diagnosis, treatment, vet(vet_name)')
      .eq('animal_id', id)
      .order('record_date', { ascending: false })
    if (error) setError(error.message)
    else setRecords(data)
  }

  async function findAnimal(e) {
    e.preventDefault()
    setError(''); setMessage(''); setAnimal(null); setRecords([])
    const id = parseAnimalId(animalText)
    if (!id) return setError('Enter a valid animal ID, like 5 or ANM-0005.')
    const { data, error } = await supabase
      .from('animals').select('animal_id, name, species, current_status')
      .eq('animal_id', id).maybeSingle()
    if (error) return setError(error.message)
    if (!data) return setError(`No animal found with ID ${formatAnimalId(id)}.`)
    setAnimal(data)
    loadRecords(id)
  }

  async function addRecord(e) {
    e.preventDefault()
    setError(''); setMessage('')
    if (!diagnosis.trim()) return setError('Diagnosis is required.')
    const { error } = await supabase.from('medical_records').insert({
      animal_id: animal.animal_id,
      vet_id: vetId ? Number(vetId) : null,
      record_date: recordDate,
      diagnosis: diagnosis.trim(),
      treatment: treatment.trim() || null,
    })
    if (error) return setError(error.message)
    setMessage('Medical record saved.')
    setDiagnosis(''); setTreatment('')
    loadRecords(animal.animal_id)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Medical records</h1>

      <form onSubmit={findAnimal} className="bg-white rounded shadow p-4 flex gap-2">
        <input className="flex-1 border p-2 rounded" placeholder="Animal ID (e.g. 3 or ANM-0003)"
               value={animalText} onChange={(e) => setAnimalText(e.target.value)} required />
        <button className="bg-emerald-700 text-white px-4 rounded">Find animal</button>
      </form>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {message && <p className="text-green-700 text-sm">{message}</p>}

      {animal && (
        <>
          <section className="bg-white rounded shadow p-4">
            <h2 className="text-lg font-semibold mb-3">
              {formatAnimalId(animal.animal_id)} {animal.name} ({animal.species}, {animal.current_status})
            </h2>
            {records.length === 0 && <p className="text-gray-600">No medical records yet.</p>}
            {records.length > 0 && (
              <table className="w-full text-sm">
                <thead><tr className="text-left border-b">
                  <th className="py-2">Date</th><th>Diagnosis</th><th>Treatment</th><th>Vet</th></tr></thead>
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
            )}
          </section>

          <form onSubmit={addRecord} className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="text-lg font-semibold">Add a record</h2>
            <input className="w-full border p-2 rounded" type="date" value={recordDate}
                   max={today} onChange={(e) => setRecordDate(e.target.value)} required />
            <select className="w-full border p-2 rounded" value={vetId}
                    onChange={(e) => setVetId(e.target.value)}>
              <option value="">Vet (optional)…</option>
              {vets.map((v) => <option key={v.vet_id} value={v.vet_id}>{v.vet_name}</option>)}
            </select>
            <input className="w-full border p-2 rounded" placeholder="Diagnosis"
                   value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required />
            <textarea className="w-full border p-2 rounded" placeholder="Treatment"
                      value={treatment} onChange={(e) => setTreatment(e.target.value)} />
            <button className="bg-emerald-700 text-white px-4 py-2 rounded">Save record</button>
          </form>
        </>
      )}
    </div>
  )
}