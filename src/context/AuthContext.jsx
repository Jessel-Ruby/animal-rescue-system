
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined)
  const [employeeRecord, setEmployeeRecord] = useState({
    email: undefined,
    value: undefined,
  })

  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) console.error(error.message)
        setSession(data?.session ?? null)
      })
      .catch((unexpectedError) => {
        console.error(unexpectedError?.message || 'Unable to restore authentication session.')
        setSession(null)
      })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const email =
    session === undefined ? undefined : (session?.user?.email ?? null)

  useEffect(() => {
    if (email === undefined) return

    if (email === null) return

    let cancelled = false

    supabase
      .from('employee')
      .select('emp_id, foster_id, name, role, email')
      .eq('email', email)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error(error.message)
        setEmployeeRecord({
          email,
          value: data ?? null,
        })
      })

    return () => {
      cancelled = true
    }
  }, [email])

  const employee =
    email === null
      ? null
      : employeeRecord.email === email
        ? employeeRecord.value
        : undefined

  const loading =
    session === undefined ||
    (session !== null && employee === undefined)

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password })

  const signOut = () => supabase.auth.signOut()

  return (
    <AuthContext.Provider
      value={{ session, employee: employee ?? null, loading, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}
