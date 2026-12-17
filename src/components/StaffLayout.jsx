import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { staffPages } from '../lib/staffPages'

// Sidebar on wide screens, a scrolling row of links on phones
export default function StaffLayout({ children }) {
  const { employee } = useAuth()
  const links = staffPages.filter(([, , roles]) => roles.includes(employee.role))

  return (
    <div className="md:flex">
      <aside className="md:w-52 shrink-0 bg-white border-b md:border-b-0 md:border-r">
        <nav aria-label="Staff" className="flex md:flex-col gap-1 p-2 overflow-x-auto">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded px-3 py-2 text-sm ${isActive ? 'bg-emerald-700 text-white' : 'hover:bg-emerald-50'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
