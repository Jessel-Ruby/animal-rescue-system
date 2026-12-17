import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

// In any component: const showToast = useToast(), then showToast('Saved')
export const useToast = () => useContext(ToastContext)
