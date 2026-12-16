import EmptyState from './EmptyState'

// columns: [{ key, label, render? }]   rows: array of objects
// rowKey: (row) => unique value        rowClassName: (row) => classes
export default function DataTable({ columns, rows, rowKey, rowClassName, emptyText }) {
  if (rows.length === 0) return <EmptyState title={emptyText} />

  return (
    // lets a wide table scroll sideways on phones
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b">
            {columns.map((c) => <th key={c.key} className="p-2">{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className={`border-b ${rowClassName?.(row) ?? ''}`}>
              {columns.map((c) => (
                <td key={c.key} className="p-2">
                  {/* custom cell if render is given, else the plain value */}
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
