import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import PageHeader from '../../PageHeader'
import ErrorMessage from '../../ErrorMessage'

export default function BecomeFoster() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [homeSetup, setHomeSetup] = useState('')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [dbError, setDbError] = useState('')
  const [signupId, setSignupId] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    setFormError('')
    setDbError('')
    setSignupId(null)

    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedEmail = email.trim()
    const trimmedDetails = details.trim()

    if (!trimmedName) {
      setFormError('Please enter your full name.')
      return
    }

    if (!/^\d{10}$/.test(trimmedPhone)) {
      setFormError('Please enter a valid 10-digit phone number.')
      return
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address or leave it blank.')
      return
    }

    if (!homeSetup) {
      setFormError('Please select which animal type you can foster.')
      return
    }

    if (!trimmedDetails) {
      setFormError('Please share details about your home environment and fostering experience.')
      return
    }

    const composedMessage = `Preferred to foster: ${homeSetup}. ${trimmedDetails}`

    setSubmitting(true)
    const { data, error } = await supabase.rpc('submit_signup', {
      p_kind: 'foster_parent',
      p_name: trimmedName,
      p_phone: trimmedPhone,
      p_email: trimmedEmail,
      p_message: composedMessage,
    })
    setSubmitting(false)

    if (error) {
      setDbError(error.message)
      return
    }

    setSignupId(data)
    setName('')
    setPhone('')
    setEmail('')
    setHomeSetup('')
    setDetails('')
  }

  return (
    <div className="max-w-xl mx-auto p-6 space-y-5">
      <PageHeader
        title="Become a foster parent"
        subtitle="Offer a temporary home while rescued animals recover or wait for adoption."
      >
        <Link to="/get-involved" className="text-sm text-emerald-700 underline">
          Back to Get Involved
        </Link>
      </PageHeader>

      {signupId !== null && (
        <div
          role="status"
          className="bg-green-50 border border-green-200 text-green-900 rounded p-4 space-y-1"
        >
          <p className="font-semibold">
            Foster application submitted! Reference ID: #{signupId}
          </p>
          <p className="text-sm">
            Thank you for offering your home. Our foster team will contact you to discuss placement readiness.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="foster-name">
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            id="foster-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            className="w-full border rounded p-2"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="foster-phone">
            Phone number (10 digits) <span className="text-red-600">*</span>
          </label>
          <input
            id="foster-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="e.g. 9876543210"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="foster-email">
            Email (optional)
          </label>
          <input
            id="foster-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={120}
            className="w-full border rounded p-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="foster-preference">
            Animal preference <span className="text-red-600">*</span>
          </label>
          <select
            id="foster-preference"
            value={homeSetup}
            onChange={(e) => setHomeSetup(e.target.value)}
            className="w-full border rounded p-2 bg-white"
          >
            <option value="">Select an option…</option>
            <option value="Dogs / Puppies">Dogs / Puppies</option>
            <option value="Cats / Kittens">Cats / Kittens</option>
            <option value="Either dogs or cats">Either dogs or cats</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="foster-details">
            Home environment &amp; experience <span className="text-red-600">*</span>
          </label>
          <textarea
            id="foster-details"
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="Describe your space, other pets/children at home, and how long you can foster"
          />
        </div>

        <ErrorMessage error={formError || dbError} />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-700 text-white py-2.5 px-4 rounded font-medium disabled:opacity-50"
        >
          {submitting ? 'Submitting application…' : 'Submit foster application'}
        </button>
      </form>
    </div>
  )
}
