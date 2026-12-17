import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'

const EXPECTATIONS = [
  {
    title: 'Who can foster',
    text: `Adults in or near ${siteInfo.city} who can provide a quiet, safe indoor space, fresh water, daily meals, and timely updates to ${siteInfo.name} staff.`,
  },
  {
    title: 'What to expect',
    text: 'Foster animals are often recovering from injury, illness, or surgery. You help them rest and socialize while our team coordinates veterinary care and vaccinations.',
  },
  {
    title: 'Capacity limits',
    text: 'Each registered foster home has a maximum capacity enforced by our database so no home is overcrowded. Staff place animals only when space is available.',
  },
  {
    title: 'Temporary commitment',
    text: 'A placement lasts until the animal recovers, is transferred, or is adopted. Ending a placement updates home occupancy automatically and returns the animal to available care.',
  },
]

export default function HowToFoster() {
  return (
    <PageLayout
      title="How to foster"
      subtitle={`Offer a temporary healing home with ${siteInfo.name} in ${siteInfo.city}`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {EXPECTATIONS.map((item) => (
          <section key={item.title} className="bg-white rounded shadow p-4 space-y-1">
            <h2 className="text-lg font-semibold">{item.title}</h2>
            <p className="text-sm text-gray-600">{item.text}</p>
          </section>
        ))}
      </div>

      <section className="bg-white rounded shadow p-4 space-y-2 text-sm text-gray-700">
        <h2 className="text-lg font-semibold text-gray-900">Contact and support</h2>
        <p>
          Foster support hours: {siteInfo.workingHours}. Phone: {siteInfo.phones.join(', ')} · Email:{' '}
          {siteInfo.email}.
        </p>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link to="/become-foster" className="bg-emerald-700 text-white px-4 py-2 rounded text-sm">
          Apply to become a foster
        </Link>
        <Link
          to="/contact"
          className="border border-emerald-700 text-emerald-700 px-4 py-2 rounded text-sm"
        >
          Contact {siteInfo.shortName}
        </Link>
      </div>
    </PageLayout>
  )
}
