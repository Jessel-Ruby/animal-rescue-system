import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'

const values = [
  ['Care first', 'An animal in distress gets help and treatment before anything else.'],
  ['Honest records', 'Every rescue, treatment and placement is written down.'],
  ['Responsible homes', 'Adoption requests are reviewed before an animal goes home.'],
]

// Placeholders: replace with real names only when those people agree
const team = ['Sample: Coordinator', 'Sample: Veterinary contact', 'Sample: Volunteer lead']

export default function About() {
  return (
    <PageLayout title="About us" subtitle={siteInfo.tagline}>
      <h2 className="text-xl font-semibold">Our mission</h2>
      <p>
        To help injured and abandoned animals in {siteInfo.city} get treatment,
        a safe foster home and then a permanent family.
      </p>

      <h2 className="text-xl font-semibold">Our values</h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {values.map(([title, text]) => (
          <li key={title} className="bg-white rounded shadow p-4">
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-gray-600">{text}</p>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold">Our team</h2>
      <ul className="list-disc pl-5">
        {team.map((member) => <li key={member}>{member}</li>)}
      </ul>
    </PageLayout>
  )
}
