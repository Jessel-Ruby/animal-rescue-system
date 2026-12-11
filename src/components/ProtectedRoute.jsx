
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
export default function ProtectedRoute({ children }) {
  const { employee } = useAuth()

  if (!employee) {
    return <Navigate to="/staff/login" replace />
  }

  return children
}
