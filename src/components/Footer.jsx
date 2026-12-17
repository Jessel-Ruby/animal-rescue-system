import { Link } from 'react-router-dom'
import { siteInfo } from '../content/siteInfo'

const policies = [
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
  ['Donation refund', '/donation-refund'],
]

export default function Footer() {
  return (
    <footer className="bg-emerald-900 text-emerald-50 text-sm mt-10">
      <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold mb-2">{siteInfo.name}</h2>
          <p>{siteInfo.address}</p>
          {siteInfo.phones.map((phone) => <p key={phone}>{phone}</p>)}
          <p>{siteInfo.email}</p>
        </div>
        <div>
          <h2 className="font-semibold mb-2">Hours</h2>
          <p>Visiting: {siteInfo.visitingHours}</p>
          <p>Working: {siteInfo.workingHours}</p>
        </div>
        <div>
          <h2 className="font-semibold mb-2">Links</h2>
          {policies.map(([label, to]) => (
            <Link key={to} to={to} className="block underline">{label}</Link>
          ))}
          {siteInfo.socialLinks.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="block underline">{s.label}</a>
          ))}
        </div>
      </div>
    </footer>
  )
}
