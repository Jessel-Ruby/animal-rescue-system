import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'

const STEPS = [
  {
    step: '1',
    title: 'Browse available animals',
    detail:
      'Visit the Adopt page to see animals currently cleared for adoption or recovering in foster care. Use the search and species filters to learn about each animal.',
  },
  {
    step: '2',
    title: 'Submit an adoption application',
    detail:
      'Choose an animal and submit your name and 10-digit phone number. One application per person per animal is allowed so requests stay fair and organized.',
  },
  {
    step: '3',
    title: 'Save your Application ID',
    detail:
      'Right after submitting, you receive an Application ID. Keep it safe so you can check whether your application is pending, approved, or rejected.',
  },
  {
    step: '4',
    title: 'Staff review and phone call',
    detail: `Our team at ${siteInfo.name} reviews applications and calls applicants to discuss the animal’s needs, home setup, and visiting hours (${siteInfo.visitingHours}).`,
  },
  {
    step: '5',
    title: 'Adoption and 30-day follow-up',
    detail:
      'Once approved, the adoption is recorded and a follow-up check is scheduled around 30 days later to make sure the animal is settling in well.',
  },
]

export default function HowToAdopt() {
  return (
    <PageLayout
      title="How to adopt"
      subtitle={`Step-by-step guide to adopting through ${siteInfo.name} in ${siteInfo.city}`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {STEPS.map((item) => (
          <section key={item.step} className="bg-white rounded shadow p-4 space-y-1">
            <p className="text-xs font-semibold uppercase text-emerald-700">Step {item.step}</p>
            <h2 className="text-lg font-semibold">{item.title}</h2>
            <p className="text-sm text-gray-600">{item.detail}</p>
          </section>
        ))}
      </div>

      <section className="bg-white rounded shadow p-4 space-y-2 text-sm text-gray-700">
        <h2 className="text-lg font-semibold text-gray-900">Questions before applying?</h2>
        <p>
          Reach {siteInfo.name} during {siteInfo.workingHours} at {siteInfo.phones.join(', ')} or{' '}
          {siteInfo.email}. Address: {siteInfo.address}.
        </p>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link to="/adopt" className="bg-emerald-700 text-white px-4 py-2 rounded text-sm">
          Browse available animals
        </Link>
        <Link
          to="/adoption-status"
          className="border border-emerald-700 text-emerald-700 px-4 py-2 rounded text-sm"
        >
          Check application status
        </Link>
      </div>
    </PageLayout>
  )
}
