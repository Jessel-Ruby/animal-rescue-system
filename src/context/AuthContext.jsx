import { useState } from 'react'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [employee, setEmployee] = useState(null)

  const signIn = (employeeData) => {
    setEmployee(employeeData)
  }

  const signOut = () => {
    setEmployee(null)
  }

  return (
    <AuthContext.Provider value={{ employee, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}