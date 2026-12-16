// Colour for every status value used in the database and views
const STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-blue-100 text-blue-800',
  rescued: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  approved: 'bg-green-100 text-green-800',
  contacted: 'bg-blue-100 text-blue-800',
  pledged: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-200 text-gray-700',
  under_treatment: 'bg-amber-100 text-amber-800',
  in_foster: 'bg-blue-100 text-blue-800',
  available: 'bg-green-100 text-green-800',
  adopted: 'bg-emerald-100 text-emerald-800',
  deceased: 'bg-gray-200 text-gray-700',
  OVERDUE: 'bg-red-100 text-red-800',
  'DUE SOON': 'bg-amber-100 text-amber-800',
}

export default function StatusBadge({ status }) {
  // Unknown values fall back to grey
  const style = STYLES[status] || 'bg-gray-100 text-gray-700'
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${style}`}>
      {/* "under_treatment" is shown as "under treatment" */}
      {String(status).replaceAll('_', ' ')}
    </span>
  )
}
