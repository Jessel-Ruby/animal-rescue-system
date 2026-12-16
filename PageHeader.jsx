// Page title, optional subtitle, optional buttons (passed as children)
export default function PageHeader({ title, subtitle, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-gray-600">{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}
