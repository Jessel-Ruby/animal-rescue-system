import { Link } from 'react-router-dom'
import PageHeader from '../../PageHeader'

const OPTIONS = [
  {
    title: 'Volunteer with us',
    description:
      'Help with animal care, rescue transport, feeding drives, adoption events, and awareness campaigns in Mangaluru.',
    to: '/volunteer',
    cta: 'Apply to volunteer',
    accent: 'bg-emerald-700 text-white',
  },
  {
    title: 'Become a foster parent',
    description:
      'Provide a safe temporary home for recovering or waiting animals until they are ready for permanent adoption.',
    to: '/become-foster',
    cta: 'Apply to foster',
    accent: 'bg-emerald-700 text-white',
  },
  {
    title: 'Sponsor an animal',
    description:
      'Support food, shelter, and medical care for an animal currently under treatment, in foster care, or awaiting adoption.',
    to: '/sponsor',
    cta: 'Sponsor an animal',
    accent: 'bg-amber-600 text-white',
  },
  {
    title: 'Adopt an animal',
    description:
      'Browse rescued dogs and cats looking for loving permanent homes and submit an adoption application.',
    to: '/adopt',
    cta: 'Browse animals',
    accent: 'border border-emerald-700 text-emerald-700',
  },
  {
    title: 'Report an injured or abandoned animal',
    description:
      'Spotted an animal in distress? Share the location, urgency, and photo so our rescue team can respond.',
    to: '/report',
    cta: 'Report an animal',
    accent: 'bg-red-600 text-white',
  },
  {
    title: 'Track your applications',
    description:
      'Already submitted a rescue report or adoption application? Check its current status using your ID.',
    to: '/adoption-status',
    cta: 'Check adoption status',
    secondaryTo: '/track',
    secondaryCta: 'Track rescue request',
    accent: 'border border-gray-300 text-gray-800',
  },
]

export default function GetInvolved() {
  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <PageHeader
        title="Get involved"
        subtitle="Every rescued animal needs a community. Choose how you would like to help."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {OPTIONS.map((item) => (
          <div
            key={item.title}
            className="bg-white rounded shadow p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-gray-900">{item.title}</h2>
              <p className="text-sm text-gray-600">{item.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={item.to}
                className={`inline-block px-4 py-2 rounded text-sm font-medium ${item.accent}`}
              >
                {item.cta}
              </Link>
              {item.secondaryTo && (
                <Link
                  to={item.secondaryTo}
                  className="inline-block px-4 py-2 rounded text-sm font-medium border border-gray-300 text-gray-800"
                >
                  {item.secondaryCta}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
