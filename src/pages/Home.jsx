import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { formatAnimalId } from '../lib/ids'
import { siteInfo } from '../lib/siteInfo'
import Spinner from '../../Spinner'
import ErrorMessage from '../../ErrorMessage'
import EmptyState from '../../EmptyState'

function AnimalThumb({ src, alt }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || 'Animal photo placeholder'}
        className="w-full h-36 rounded bg-emerald-50 border border-emerald-100 flex flex-col items-center justify-center text-emerald-700"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          className="w-10 h-10 opacity-75"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="20" cy="22" r="5" />
          <circle cx="32" cy="17" r="5" />
          <circle cx="44" cy="22" r="5" />
          <circle cx="14" cy="34" r="4.5" />
          <path d="M32 27c-9 0-15 7-15 14 0 5 4 9 9 9 2.5 0 4.2-.8 6-.8s3.5.8 6 .8c5 0 9-4 9-9 0-7-6-14-15-14z" />
        </svg>
        <span className="text-xs mt-1 text-emerald-800/80">Photo coming soon</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt || 'Rescued animal'}
      onError={() => setFailed(true)}
      className="w-full h-36 object-cover rounded"
    />
  )
}

export default function Home() {
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState('')

  const [alumni, setAlumni] = useState([])
  const [alumniError, setAlumniError] = useState('')

  const [gallery, setGallery] = useState([])
  const [galleryError, setGalleryError] = useState('')

  const [mediaLoading, setMediaLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [statsRes, alumniRes, galleryRes] = await Promise.all([
        supabase.rpc('get_public_stats'),
        supabase
          .from('v_alumni')
          .select('animal_id, name, species, breed, photo_url, adoption_date')
          .order('adoption_date', { ascending: false })
          .limit(3),
        supabase
          .from('v_available_animals')
          .select('animal_id, name, species, breed, photo_url')
          .order('animal_id')
          .limit(4),
      ])

      if (cancelled) return

      if (statsRes.error) {
        setStatsError(statsRes.error.message)
      } else {
        const row = Array.isArray(statsRes.data) ? statsRes.data[0] : statsRes.data
        setStats(row ?? null)
      }
      setStatsLoading(false)

      if (alumniRes.error) setAlumniError(alumniRes.error.message)
      else setAlumni(alumniRes.data ?? [])

      if (galleryRes.error) setGalleryError(galleryRes.error.message)
      else setGallery(galleryRes.data ?? [])

      setMediaLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const statItems = stats
    ? [
        { label: 'Animals rescued', value: stats.animals_rescued },
        { label: 'Adopted into homes', value: stats.animals_adopted },
        { label: 'Available to adopt', value: stats.animals_available },
        { label: 'Currently in foster', value: stats.animals_in_foster },
        { label: 'Foster homes', value: stats.foster_homes },
      ]
    : []

  return (
    <div className="space-y-12 pb-12">
      {/* A. Hero section */}
      <section className="relative overflow-hidden bg-emerald-950 text-white py-16 px-6">
        <img
          src={siteInfo.heroBanner}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-emerald-950/75 via-emerald-900/70 to-emerald-950/85"
        />
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-5">
          <p className="text-xs uppercase tracking-widest text-emerald-200 font-semibold">
            {siteInfo.city} Community Animal Care
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
            {siteInfo.name}
          </h1>
          <p className="max-w-2xl mx-auto text-emerald-100">
            {siteInfo.tagline}
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/report"
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded shadow"
            >
              Report
            </Link>
            <Link
              to="/adopt"
              className="bg-white hover:bg-emerald-50 text-emerald-900 font-semibold px-6 py-3 rounded shadow"
            >
              Adopt
            </Link>
            <Link
              to="/sponsor"
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded shadow"
            >
              Donate
            </Link>
            <Link
              to="/volunteer"
              className="border border-white hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded"
            >
              Volunteer
            </Link>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-4 text-sm text-emerald-100">
            <Link to="/track" className="underline hover:text-white">
              Track rescue request
            </Link>
            <Link to="/adoption-status" className="underline hover:text-white">
              Check adoption status
            </Link>
            <Link to="/get-involved" className="underline hover:text-white">
              All ways to get involved
            </Link>
          </div>
        </div>
      </section>

      {/* B. Live statistics */}
      <section className="max-w-5xl mx-auto px-6 space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Live rescue impact</h2>
          <p className="text-sm text-gray-600">Real-time counts from our shelter and foster network</p>
        </div>

        {statsLoading && <Spinner label="Loading live statistics…" />}
        <ErrorMessage error={statsError} />

        {!statsLoading && !statsError && statItems.length === 0 && (
          <EmptyState title="Statistics are currently unavailable." />
        )}

        {!statsLoading && !statsError && statItems.length > 0 && (
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
            {statItems.map((item) => (
              <div key={item.label} className="bg-white rounded shadow p-4 text-center">
                <p className="text-3xl font-bold text-emerald-700">{item.value ?? 0}</p>
                <p className="text-xs text-gray-600 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* C. Services section */}
      <section className="max-w-5xl mx-auto px-6 space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Our services</h2>
          <p className="text-sm text-gray-600">Coordinated care from street rescue to forever home</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {siteInfo.services.map((service) => (
            <div key={service.title} className="bg-white rounded shadow p-5 space-y-2">
              <h3 className="font-bold text-emerald-800">{service.title}</h3>
              <p className="text-sm text-gray-600">{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* D. How It Works */}
      <section className="bg-emerald-50 py-10 px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">How it works</h2>
            <p className="text-sm text-gray-600">Four simple steps from rescue report to safe recovery</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {siteInfo.howItWorks.map((item) => (
              <div key={item.step} className="bg-white rounded shadow p-5 space-y-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-700 text-white font-bold text-sm">
                  {item.step}
                </span>
                <h3 className="font-bold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Get Involved */}
      <section className="max-w-5xl mx-auto px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Get involved</h2>
            <p className="text-sm text-gray-600">Support animals in need through time, space, or sponsorship</p>
          </div>
          <Link to="/get-involved" className="text-sm font-medium text-emerald-700 underline">
            Explore all options
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {siteInfo.involvementCards.map((card) => (
            <div key={card.title} className="bg-white rounded shadow p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900">{card.title}</h3>
                <p className="text-sm text-gray-600">{card.description}</p>
              </div>
              <Link
                to={card.to}
                className="inline-block text-center bg-emerald-700 text-white px-4 py-2 rounded text-sm font-medium"
              >
                {card.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* F1. Animal gallery strip */}
      <section className="max-w-5xl mx-auto px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Waiting for a home</h2>
            <p className="text-sm text-gray-600">Meet some of the animals currently ready for adoption</p>
          </div>
          <Link to="/adopt" className="text-sm font-medium text-emerald-700 underline">
            View all adoptable animals
          </Link>
        </div>

        {mediaLoading && <Spinner label="Loading animals…" />}
        <ErrorMessage error={galleryError} />
        {!mediaLoading && !galleryError && gallery.length === 0 && (
          <EmptyState title="No animals are currently available for adoption." />
        )}

        {!mediaLoading && gallery.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.map((animal) => (
              <Link
                key={animal.animal_id}
                to={`/adopt?q=${encodeURIComponent(animal.name || String(animal.animal_id))}`}
                className="bg-white rounded shadow p-3 hover:shadow-md transition block space-y-2"
              >
                <AnimalThumb src={animal.photo_url} alt={animal.name || animal.species} />
                <div>
                  <p className="text-xs text-gray-500 font-mono">{formatAnimalId(animal.animal_id)}</p>
                  <p className="font-bold text-gray-900">{animal.name || 'Unnamed'}</p>
                  <p className="text-xs text-gray-600">
                    {animal.species}
                    {animal.breed ? ` · ${animal.breed}` : ''}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* F2. Success stories teaser */}
      <section className="max-w-5xl mx-auto px-6 space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Happy tails — adoption stories</h2>
          <p className="text-sm text-gray-600">Rescued animals thriving in their permanent homes (shared with adopter consent)</p>
        </div>

        <ErrorMessage error={alumniError} />
        {!mediaLoading && !alumniError && alumni.length === 0 && (
          <EmptyState title="Success stories will appear here soon." />
        )}

        {!mediaLoading && alumni.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {alumni.map((story) => (
              <div key={story.animal_id} className="bg-white rounded shadow p-4 space-y-2">
                <AnimalThumb src={story.photo_url} alt={story.name || story.species} />
                <p className="font-bold text-gray-900">
                  {story.name || formatAnimalId(story.animal_id)}
                </p>
                <p className="text-sm text-gray-600">
                  {story.species}
                  {story.breed ? ` · ${story.breed}` : ''}
                </p>
                <p className="text-xs text-emerald-700 font-medium">
                  Adopted on {story.adoption_date}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
