import { useEffect, useState } from 'react'
import PageLayout from '../components/PageLayout'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'
import { supabase } from '../lib/supabaseClient'
import { formatAnimalId } from '../lib/ids'
import { siteInfo } from '../content/siteInfo'

function AlumniPhoto({ src, name, animalId }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={name ? `No photo available for ${name}` : `No photo available for ${formatAnimalId(animalId)}`}
        className="w-full h-44 bg-gray-100 flex items-center justify-center text-xs text-gray-500"
      >
        No photo available
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={name || formatAnimalId(animalId)}
      onError={() => setFailed(true)}
      className="w-full h-44 object-cover"
    />
  )
}

export default function Alumni() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadAlumni() {
      const { data, error } = await supabase
        .from('v_alumni')
        .select('animal_id, name, species, breed, photo_url, adoption_date')
        .order('adoption_date', { ascending: false })

      if (cancelled) return
      if (error) {
        setError(error.message)
      } else {
        setError('')
        setRows(data || [])
      }
      setLoading(false)
    }

    loadAlumni()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PageLayout
      title="Alumni"
      subtitle={`Adopted animals shared with adopter consent through ${siteInfo.name}`}
    >
      {loading && <Spinner label="Loading alumni…" />}
      <ErrorMessage error={error} />

      {!loading && !error && rows.length === 0 && (
        <EmptyState title="No alumni to show yet" />
      )}

      {!loading && !error && rows.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {rows.map((a) => (
            <article key={a.animal_id} className="bg-white rounded shadow overflow-hidden flex flex-col">
              <AlumniPhoto src={a.photo_url} name={a.name} animalId={a.animal_id} />
              <div className="p-4 space-y-1">
                <p className="font-mono text-xs text-emerald-700 font-semibold">
                  {formatAnimalId(a.animal_id)}
                </p>
                <h2 className="text-lg font-semibold">{a.name || 'Unnamed'}</h2>
                <p className="text-sm text-gray-700">
                  {a.species}
                  {a.breed ? ` · ${a.breed}` : ''}
                </p>
                <p className="text-xs text-gray-500">Adopted: {a.adoption_date}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageLayout>
  )
}
