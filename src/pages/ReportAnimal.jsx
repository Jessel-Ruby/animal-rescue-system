import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { formatRequestId } from '../lib/ids'

const URGENCIES = [
  { value: 'low', label: 'Low: animal looks safe' },
  { value: 'medium', label: 'Medium: needs help soon' },
  { value: 'high', label: 'High: injured or in danger' },
  { value: 'critical', label: 'Critical: life-threatening' },
]

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_BYTES = 5 * 1024 * 1024

export default function ReportAnimal() {
  const [form, setForm] = useState({ name: '', phone: '', location: '', urgency: 'medium' })
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [requestId, setRequestId] = useState(null)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!/^\d{10}$/.test(form.phone)) {
      return setError('Phone number must be exactly 10 digits.')
    }
    if (!form.location.trim()) {
      return setError('Please enter the location.')
    }
    if (!photo) {
      return setError('Please attach a photo of the animal.')
    }
    if (!ALLOWED_TYPES.includes(photo.type)) {
      return setError('Photo must be a JPEG, PNG, or WebP image.')
    }
    if (photo.size > MAX_FILE_BYTES) {
      return setError('Photo must be smaller than 5 MB.')
    }

    setSubmitting(true)
    try {
      const ext = photo.name.includes('.')
        ? photo.name.split('.').pop().toLowerCase()
        : photo.type.split('/')[1]
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

      const { error: upErr } = await supabase.storage
        .from('rescue-photos')
        .upload(path, photo, { contentType: photo.type })
      if (upErr) throw upErr

      const { data: pub } = supabase.storage.from('rescue-photos').getPublicUrl(path)

      const { data, error: rpcErr } = await supabase.rpc('submit_rescue_request', {
        p_name: form.name,
        p_phone: form.phone,
        p_photo_url: pub.publicUrl,
        p_location: form.location,
        p_urgency: form.urgency,
      })
      if (rpcErr) throw rpcErr

      setRequestId(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (requestId) {
    return (
      <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow text-center space-y-3">
        <h1 className="text-xl font-bold text-emerald-700">Request submitted</h1>
        <p>Your request ID is</p>
        <p className="text-3xl font-mono font-bold">{formatRequestId(requestId)}</p>
        <p className="text-sm text-gray-600">
          Save this ID. Use the &quot;Track request&quot; page to see its status.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto mt-8 bg-white p-6 rounded shadow space-y-3">
      <h1 className="text-xl font-bold">Report an animal in need</h1>

      <input
        name="name"
        value={form.name}
        onChange={update}
        className="w-full border p-2 rounded"
        placeholder="Your name (optional)"
      />

      <input
        name="phone"
        value={form.phone}
        onChange={update}
        inputMode="numeric"
        maxLength={10}
        className="w-full border p-2 rounded"
        placeholder="Phone number (10 digits)"
        required
      />

      <input
        name="location"
        value={form.location}
        onChange={update}
        className="w-full border p-2 rounded"
        placeholder="Location (e.g. Falnir Road, Mangaluru)"
        required
      />

      <select
        name="urgency"
        value={form.urgency}
        onChange={update}
        className="w-full border p-2 rounded"
      >
        {URGENCIES.map((u) => (
          <option key={u.value} value={u.value}>{u.label}</option>
        ))}
      </select>

      <div>
        <label className="block text-sm mb-1">Photo of the animal (JPEG, PNG, WebP, max 5 MB)</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setPhoto(e.target.files[0] ?? null)}
          required
        />
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        disabled={submitting}
        className="w-full bg-emerald-700 text-white p-2 rounded disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Submit request'}
      </button>
    </form>
  )
}
