import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'

const SAMPLE_STORIES = [
  {
    id: 'story-1',
    animal: 'Sample: Pepper (Mixed-breed dog)',
    summary:
      'Sample story: Reported near a busy junction with a minor paw injury, treated by our veterinary team, placed in a local foster home for three weeks, and later adopted.',
  },
  {
    id: 'story-2',
    animal: 'Sample: Ginger (Tabby cat)',
    summary:
      'Sample story: Found dehydrated during monsoon rains, received supportive care and scheduled vaccinations, and recovered comfortably in foster care before finding a home.',
  },
  {
    id: 'story-3',
    animal: 'Sample: Coco (Indian pariah pup)',
    summary:
      'Sample story: Brought in as an urgent rescue request, completed initial deworming and vaccine doses, and grew confident around people in a quiet foster home.',
  },
]

export default function SuccessStories() {
  return (
    <PageLayout
      title="Success stories"
      subtitle={`Sample recovery journeys at ${siteInfo.name} (${siteInfo.city})`}
    >
      <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-sm">
        Sample stories below are illustrative placeholders with fictional animal names. See the{' '}
        <Link to="/alumni" className="underline font-medium">
          Alumni page
        </Link>{' '}
        for consented adopted animals from the database.
      </p>

      <div className="grid gap-4">
        {SAMPLE_STORIES.map((story) => (
          <article key={story.id} className="bg-white rounded shadow p-4 space-y-1">
            <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800">
              Sample
            </span>
            <h2 className="text-lg font-semibold">{story.animal}</h2>
            <p className="text-sm text-gray-700">{story.summary}</p>
          </article>
        ))}
      </div>

      <section className="bg-white rounded shadow p-4 text-sm text-gray-700">
        Want to help create the next recovery story? Reach {siteInfo.name} at {siteInfo.email} or{' '}
        {siteInfo.phones.join(', ')}.
      </section>
    </PageLayout>
  )
}
