
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function ProtectedRoute({ children, roles }) {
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

  if (roles && !roles.includes(employee.role)) {
    return (
      <p className="p-6 text-red-600">
        You do not have permission for this page.
      </p>
    )
  }

  return children
}
