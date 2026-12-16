export default function Spinner({ label = 'Loading…' }) {
  return (
    // role="status" lets screen readers announce it
    <div role="status" className="flex items-center gap-2 p-4 text-gray-600">
      {/* a ring with one clear side, rotating */}
      <span className="h-5 w-5 rounded-full border-2 border-emerald-700 border-t-transparent animate-spin" />
      {label}
    </div>
  )
}
