import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { formatAnimalId } from '../lib/ids'
import { siteInfo } from '../lib/siteInfo'
import PageHeader from '../../PageHeader'
import Spinner from '../../Spinner'
import ErrorMessage from '../../ErrorMessage'
import EmptyState from '../../EmptyState'
import StatusBadge from '../../StatusBadge'

const PRESET_AMOUNTS = [250, 500, 1000, 2500]

function AnimalPhoto({ src, name, species }) {
  const [imgError, setImgError] = useState(false)

  if (!src || imgError) {
    return (
      <div
        role="img"
        aria-label={`Placeholder image for ${name || species || 'animal'}`}
        className="w-full h-40 rounded mb-2 bg-amber-50 border border-amber-100 flex flex-col items-center justify-center text-amber-700"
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
        <span className="text-xs mt-1 text-amber-800/80">No photo available</span>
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

export default function Sponsor() {
  const [animals, setAnimals] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [selected, setSelected] = useState(null)
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorPhone, setSponsorPhone] = useState('')
  const [amount, setAmount] = useState('500')
  const [frequency, setFrequency] = useState('one_time')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [confirmedPledge, setConfirmedPledge] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase
        .from('v_sponsorable_animals')
        .select('animal_id, name, species, breed, photo_url, current_status')
        .order('animal_id')

      if (cancelled) return
      if (error) setLoadError(error.message)
      else setAnimals(data ?? [])
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  function handleSelectAnimal(animal) {
    setSelected(animal)
    setFormError('')
    setConfirmedPledge(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting || !selected) return

    setFormError('')

    const trimmedName = sponsorName.trim()
    const trimmedPhone = sponsorPhone.trim()
    const numericAmount = Number(amount)

    if (!trimmedName) {
      setFormError('Please enter your full name.')
      return
    }

    if (!/^\d{10}$/.test(trimmedPhone)) {
      setFormError('Please enter a valid 10-digit phone number.')
      return
    }

    if (!Number.isInteger(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid whole amount greater than ₹0.')
      return
    }

    if (frequency !== 'one_time' && frequency !== 'monthly') {
      setFormError('Please select a valid sponsorship frequency.')
      return
    }

    setSubmitting(true)
    const { data, error } = await supabase.rpc('submit_sponsorship', {
      p_animal_id: selected.animal_id,
      p_name: trimmedName,
      p_phone: trimmedPhone,
      p_amount: numericAmount,
      p_frequency: frequency,
    })
    setSubmitting(false)

    if (error) {
      setFormError(error.message)
      return
    }

    setConfirmedPledge({
      sponsorshipId: data,
      animal: selected,
      amount: numericAmount,
      frequency,
      sponsorName: trimmedName,
    })
    setSponsorName('')
    setSponsorPhone('')
    setAmount('500')
    setFrequency('one_time')
    setSelected(null)
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <PageHeader
        title="Sponsor an animal"
        subtitle="Help cover food, shelter, and medical treatment for rescued animals in our care."
      />

      <div className="bg-amber-50 border border-amber-200 rounded p-4 text-sm text-amber-950 space-y-1">
        <p className="font-semibold">How passive sponsorship works</p>
        <ol className="list-decimal list-inside space-y-0.5 text-amber-900">
          <li>Select an animal below that you would like to sponsor.</li>
          <li>Enter your name, 10-digit phone number, pledge amount (INR), and frequency.</li>
          <li>After your pledge is recorded, scan the displayed UPI QR code to send your contribution separately.</li>
        </ol>
        <p className="pt-1 font-medium text-amber-950">
          {siteInfo.upi.paymentDisclaimer}
        </p>
      </div>

      {loading && <Spinner label="Loading sponsorable animals…" />}
      <ErrorMessage error={loadError} />

      {!loading && !loadError && animals.length === 0 && (
        <EmptyState title="No animals are currently listed for sponsorship." />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {animals.map((a) => {
          const isSelected = selected?.animal_id === a.animal_id
          return (
            <div
              key={a.animal_id}
              className={`bg-white rounded shadow p-4 border-2 transition ${
                isSelected ? 'border-emerald-700' : 'border-transparent'
              }`}
            >
              <AnimalPhoto src={a.photo_url} name={a.name} species={a.species} />
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500 font-mono">{formatAnimalId(a.animal_id)}</p>
                <StatusBadge status={a.current_status} />
              </div>
              <h2 className="font-bold mt-1">{a.name || 'Unnamed'}</h2>
              <p className="text-sm text-gray-700">
                {a.species}
                {a.breed ? ` · ${a.breed}` : ''}
              </p>
              <button
                type="button"
                onClick={() => handleSelectAnimal(a)}
                className="mt-3 bg-emerald-700 text-white px-3 py-1.5 rounded text-sm"
              >
                {isSelected ? 'Selected for sponsorship' : 'Sponsor this animal'}
              </button>
            </div>
          )
        })}
      </div>

      {selected && (
        <form onSubmit={handleSubmit} className="bg-white rounded shadow p-6 max-w-lg space-y-4">
          <h2 className="text-xl font-bold">
            Pledge sponsorship for {selected.name || formatAnimalId(selected.animal_id)}
          </h2>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sponsor-name">
              Your name <span className="text-red-600">*</span>
            </label>
            <input
              id="sponsor-name"
              type="text"
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              maxLength={100}
              className="w-full border rounded p-2"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sponsor-phone">
              Phone number (10 digits) <span className="text-red-600">*</span>
            </label>
            <input
              id="sponsor-phone"
              type="tel"
              value={sponsorPhone}
              onChange={(e) => setSponsorPhone(e.target.value)}
              className="w-full border rounded p-2"
              placeholder="10-digit phone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sponsor-amount">
              Pledge amount (INR) <span className="text-red-600">*</span>
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={`px-3 py-1 rounded border text-sm ${
                    amount === String(preset)
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-gray-800'
                  }`}
                >
                  ₹{preset}
                </button>
              ))}
            </div>
            <input
              id="sponsor-amount"
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border rounded p-2"
              placeholder="Enter amount in ₹"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="sponsor-frequency">
              Frequency <span className="text-red-600">*</span>
            </label>
            <select
              id="sponsor-frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full border rounded p-2 bg-white"
            >
              <option value="one_time">One-time</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <ErrorMessage error={formError} />

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-emerald-700 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {submitting ? 'Recording pledge…' : 'Record sponsorship pledge'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelected(null)
                setFormError('')
              }}
              className="border px-4 py-2 rounded"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {confirmedPledge && (
        <section
          aria-live="polite"
          className="bg-white border-2 border-emerald-700 rounded shadow p-6 max-w-lg space-y-4"
        >
          <div className="bg-green-50 border border-green-200 rounded p-3 text-green-900 space-y-1">
            <p className="font-bold">
              Sponsorship pledge recorded! Pledge ID: #{confirmedPledge.sponsorshipId}
            </p>
            <p className="text-sm">
              Animal: {confirmedPledge.animal.name || formatAnimalId(confirmedPledge.animal.animal_id)} (
              {formatAnimalId(confirmedPledge.animal.animal_id)}) · Amount: ₹{confirmedPledge.amount} (
              {confirmedPledge.frequency.replace('_', ' ')})
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded p-3 text-sm text-amber-950">
            {siteInfo.upi.paymentDisclaimer}
          </div>

          <div className="text-center space-y-2">
            <h3 className="font-semibold text-gray-900">Complete your contribution via UPI</h3>
            <img
              src={siteInfo.upi.qrImage}
              alt={`UPI QR code for ${siteInfo.upi.id}`}
              className="w-64 max-w-full mx-auto rounded border"
            />
            <p className="text-sm text-gray-700">
              UPI ID: <span className="font-mono font-semibold">{siteInfo.upi.id}</span>
            </p>
            <p className="text-xs text-gray-600">
              Scan with any UPI app, transfer ₹{confirmedPledge.amount}, and mention Pledge #
              {confirmedPledge.sponsorshipId} in your payment note. Our staff will verify receipt and confirm your pledge status.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
