// Title banner plus a centred content container, used by every public page
export default function PageLayout({ title, subtitle, children }) {
  return (
    <main>
      <header className="bg-emerald-50 border-b border-emerald-100 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-emerald-900">{title}</h1>
          {subtitle && <p className="mt-2 text-gray-600">{subtitle}</p>}
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">{children}</div>
    </main>
  )
}
