import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { siteInfo } from '../content/siteInfo'

// Each menu has a title and a list of [label, address]
const menus = [
  { title: 'Adopt', links: [['Available animals', '/adopt'], ['How to adopt', '/how-to-adopt'], ['Adoption status', '/adoption-status'], ['Success stories', '/success-stories'], ['Alumni', '/alumni']] },
  { title: 'Foster', links: [['How to foster', '/how-to-foster'], ['Become a foster', '/become-foster']] },
  { title: 'Get Involved', links: [['Overview', '/get-involved'], ['Volunteer', '/volunteer'], ['Sponsor an animal', '/sponsor']] },
  { title: 'About', links: [['About us', '/about'], ['Gallery', '/gallery'], ['FAQs', '/faqs'], ['Rabies helpline', '/rabies-helpline'], ['Contact', '/contact']] },
]

export default function Navbar() {
  const { employee, signOut } = useAuth()
  const navigate = useNavigate()
  const [openMenu, setOpenMenu] = useState(null) // title of the open dropdown
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')

  function closeAll() {
    setOpenMenu(null)
    setMobileOpen(false)
  }

  async function handleSignOut() {
    closeAll()
    try {
      const { error } = await signOut()
      if (error) console.error(error.message)
    } catch (unexpectedError) {
      console.error(unexpectedError?.message || 'Unable to log out.')
    }
    navigate('/staff/login', { replace: true })
  }

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/adopt?q=${encodeURIComponent(query.trim())}`)
    setQuery('')
    closeAll()
  }

  return (
    <header
      className="sticky top-0 z-20 bg-emerald-700 text-white"
      onKeyDown={(e) => e.key === 'Escape' && closeAll()}
    >
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-2">
        <Link to="/" onClick={closeAll} className="font-bold flex items-center gap-2 mr-auto">
          <img src="/images/logo.svg" alt="" className="h-8 w-8 rounded-lg ring-1 ring-white/40" />
          {siteInfo.shortName}
        </Link>
        <Link to="/report" onClick={closeAll} className="bg-red-600 hover:bg-red-700 rounded px-3 py-1.5 text-sm font-semibold">
          Report<span className="hidden sm:inline"> an animal</span>
        </Link>
        <Link to="/donate" onClick={closeAll} className="bg-amber-400 hover:bg-amber-300 text-gray-900 rounded px-3 py-1.5 text-sm font-semibold">
          Donate
        </Link>
        <button
          className="lg:hidden border border-white/50 rounded px-3 py-1"
          aria-label="Menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          ☰
        </button>
      </div>

      <nav className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-row lg:items-center lg:whitespace-nowrap gap-3 lg:gap-5 max-w-6xl mx-auto px-4 pb-3 max-h-[75vh] overflow-y-auto lg:max-h-none lg:overflow-visible`}>
        {menus.map((menu) => (
          <div
            key={menu.title}
            className="relative"
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpenMenu(null)}
          >
            <button
              aria-expanded={openMenu === menu.title}
              onClick={() => setOpenMenu(openMenu === menu.title ? null : menu.title)}
            >
              {menu.title} ▾
            </button>
            {openMenu === menu.title && (
              <ul className="lg:absolute lg:left-0 lg:top-full lg:mt-2 lg:w-48 bg-white text-gray-800 rounded shadow-lg py-1 mt-1">
                {menu.links.map(([label, to]) => (
                  <li key={to}>
                    <Link to={to} onClick={closeAll} className="block px-4 py-2 hover:bg-emerald-50">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <Link to="/track" onClick={closeAll}>Track request</Link>

        <form onSubmit={handleSearch} className="flex gap-1 lg:ml-auto">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search animals"
            aria-label="Search animals"
            className="flex-1 min-w-0 rounded px-3 py-1 text-sm text-gray-900 bg-white"
          />
          <button className="border border-white/50 rounded px-3 py-1 text-sm">Search</button>
        </form>

        {employee ? (
          <>
            <Link
              to={employee.role === 'foster' ? '/staff/my-home' : '/staff/dashboard'}
              onClick={closeAll}
            >
              Staff
            </Link>
            <span className="text-sm lg:hidden xl:inline">{employee.name} ({employee.role})</span>
            <button onClick={handleSignOut} className="underline text-left">Log out</button>
          </>
        ) : (
          <Link to="/staff/login" onClick={closeAll}>Staff login</Link>
        )}
      </nav>
    </header>
  )
}
