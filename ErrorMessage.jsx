// Accepts a string, or an error object that has .message
export default function ErrorMessage({ error }) {
  if (!error) return null // nothing to show
  return (
    <p role="alert" className="text-red-600 text-sm">
      {typeof error === 'string' ? error : error.message}
    </p>
  )
}
