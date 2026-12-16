// Shown when a list has no rows. children = optional next step
export default function EmptyState({ title = 'Nothing here yet.', children }) {
  return (
    <div className="p-6 text-center text-gray-600">
      <p>{title}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  )
}
