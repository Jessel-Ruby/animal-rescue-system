import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'


function Health() {
  const [status, setStatus] = useState('Testing connection...')

  useEffect(() => {
    async function checkConnection() {
      const { data, error } = await supabase.rpc('db_time')

      if (error) {
        setStatus(`Connection failed: ${error.message}`)
      } else {
        setStatus(`Connected successfully! Database time: ${data}`)
      }
    }

    checkConnection()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-xl font-bold">{status}</h1>
    </div>
  )
}

export default Health