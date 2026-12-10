import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Navbar() {
  const { employee, signOut } = useAuth()

  return (
    <nav className="bg-emerald-700 text-white px-4 py-3 flex flex-wrap gap-4 items-center">
      <Link to="/" className="font-bold">Animal Rescue</Link>
      <Link to="/report">Report an animal</Link>
      <Link to="/track">Track request</Link>
      <Link to="/adopt">Adopt</Link>

      <span className="ml-auto" />

      {employee ? (
        <>
          <Link to="/staff/dashboard">Staff</Link>
          <span className="text-sm">{employee.name} ({employee.role})</span>
          <button onClick={signOut} className="underline">Log out</button>
        </>
      ) : (
        <Link to="/staff/login">Staff login</Link>
      )}
    </nav>
  )
}