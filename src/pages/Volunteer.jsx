import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import PageHeader from '../../PageHeader'
import ErrorMessage from '../../ErrorMessage'

export default function Volunteer() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [availability, setAvailability] = useState('')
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
    const trimmedAvailability = availability.trim()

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

    if (!trimmedAvailability) {
      setFormError('Please tell us your availability or how you would like to help.')
      return
    }

    setSubmitting(true)
    const { data, error } = await supabase.rpc('submit_signup', {
      p_kind: 'volunteer',
      p_name: trimmedName,
      p_phone: trimmedPhone,
      p_email: trimmedEmail,
      p_message: trimmedAvailability,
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
    setAvailability('')
  }

  return (
    <div className="max-w-xl mx-auto p-6 space-y-5">
      <PageHeader
        title="Volunteer registration"
        subtitle="Join our team in Mangaluru to help with animal care, transport, and rescue support."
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
            Volunteer registration submitted! Reference ID: #{signupId}
          </p>
          <p className="text-sm">
            Thank you for signing up. Our coordinators will review your details and contact you soon.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="vol-name">
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            id="vol-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            className="w-full border rounded p-2"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="vol-phone">
            Phone number (10 digits) <span className="text-red-600">*</span>
          </label>
          <input
            id="vol-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="e.g. 9876543210"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="vol-email">
            Email (optional)
          </label>
          <input
            id="vol-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={120}
            className="w-full border rounded p-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="vol-message">
            Availability &amp; interests <span className="text-red-600">*</span>
          </label>
          <textarea
            id="vol-message"
            rows={4}
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="Share your weekly availability and areas you can help with (e.g. weekends, feeding, transport, social media)"
          />
        </div>

        <ErrorMessage error={formError || dbError} />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-700 text-white py-2.5 px-4 rounded font-medium disabled:opacity-50"
        >
          {submitting ? 'Submitting registration…' : 'Submit volunteer application'}
        </button>
      </form>
    </div>
  )
}
