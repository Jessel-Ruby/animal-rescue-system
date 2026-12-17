import { useRef, useState } from 'react'
import { ToastContext } from './toastContext'

// Shows one short message at the bottom of the screen for 3 seconds
export function ToastProvider({ children }) {
  const [message, setMessage] = useState('')
  const timer = useRef(null)

  function showToast(text) {
    clearTimeout(timer.current)
    setMessage(text)
    timer.current = setTimeout(() => setMessage(''), 3000)
  }

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div role="status" className="fixed bottom-4 inset-x-4 z-30 flex justify-center pointer-events-none">
        {message && <p className="bg-gray-900 text-white text-sm rounded px-4 py-2 shadow-lg">{message}</p>}
      </div>
    </ToastContext.Provider>
  )
}
