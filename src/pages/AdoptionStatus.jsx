import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Spinner from '../../Spinner'
import ErrorMessage from '../../ErrorMessage'
import StatusBadge from '../../StatusBadge'
import EmptyState from '../../EmptyState'

function parseApplicationId(text) {
  const m = String(text).trim().match(/^(?:#|adp-)?0*(\d+)$/i)
  if (!m) return null
  const num = Number(m[1])
  return Number.isSafeInteger(num) && num > 0 ? num : null
}

const STATUS_DETAILS = {
  pending:
    'Your adoption application has been received and is currently under review by our staff.',
  approved:
    'Congratulations! Your adoption application has been approved. Our staff will contact you to arrange the next steps.',
  rejected:
    'This application was not approved (the animal may already have been adopted). You are welcome to browse other animals.',
}

export default function AdoptionStatus() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [dbError, setDbError] = useState('')
  const [notFoundId, setNotFoundId] = useState(null)
  const [result, setResult] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (loading) return

    setValidationError('')
    setDbError('')
    setNotFoundId(null)
    setResult(null)

    const id = parseApplicationId(input)
    if (!id) {
      setValidationError('Enter a valid positive Application ID (for example, 5).')
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase.rpc('get_adoption_status', {
        p_adoption_req_id: id,
      })

      if (error) {
        setDbError(error.message)
        return
      }

      if (!data) {
        setNotFoundId(id)
        return
      }

      setResult({ id, status: data })
    } catch (unexpectedError) {
      setDbError(unexpectedError?.message || 'Unable to check adoption status.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 mt-4 space-y-4">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-3">
        <h1 className="text-xl font-bold">Check adoption application status</h1>
        <p className="text-sm text-gray-600">
          Enter the Application ID you received after submitting your adoption request.
        </p>

        <label className="block text-sm font-medium" htmlFor="adoption-id">
          Application ID
        </label>
        <input
          id="adoption-id"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="e.g. 5"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-700 text-white p-2 rounded disabled:opacity-50"
        >
          {loading ? 'Checking…' : 'Check status'}
        </button>

        <ErrorMessage error={validationError || dbError} />
      </form>

      {loading && (
        <div className="bg-white rounded shadow">
          <Spinner label="Looking up application status…" />
        </div>
      )}

      {notFoundId !== null && (
        <div className="bg-white rounded shadow">
          <EmptyState title={`No adoption application found with ID #${notFoundId}.`}>
            <Link to="/adopt" className="text-sm text-emerald-700 underline">
              Browse available animals
            </Link>
          </EmptyState>
        </div>
      )}

      {result && (
        <div className="bg-white p-6 rounded shadow space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono font-bold text-gray-800">
              Application #{result.id}
            </span>
            <StatusBadge status={result.status} />
          </div>
          <p className="text-sm text-gray-700">
            {STATUS_DETAILS[result.status] || `Current status: ${result.status}`}
          </p>
        </div>
      )}
    </div>
  )
}
