
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

// Pages that give no roles list are for staff only, never foster accounts
export default function ProtectedRoute({ children, roles = ['admin', 'staff', 'volunteer'] }) {
  const { session, employee, loading } = useAuth()

  if (loading) {
    return <p className="p-6">Loading…</p>
  }

  if (!session) {
    return <Navigate to="/staff/login" replace />
  }

  if (!employee) {
    return (
      <p className="p-6 text-red-600">
        This login has no matching employee record.
      </p>
    )
  }

  if (!roles.includes(employee.role)) {
    // Foster accounts are sent to their own page
    if (employee.role === 'foster') {
      return <Navigate to="/staff/my-home" replace />
    }
    return (
      <p className="p-6 text-red-600">
        You do not have permission for this page.
      </p>
    )
  }

  return children
}
