import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'

const FIRST_AID_STEPS = [
  'Wash the wound gently right away with clean running water and plain soap for several minutes.',
  'Do not apply home remedies, chilli powder, oil, or tight bandages over a bite or deep scratch.',
  'Keep the person calm and seek qualified medical evaluation promptly, even if the scratch looks minor.',
  'If safe to do so from a distance, note where the animal was seen so local teams can check on it without risking another bite.',
]

export default function RabiesHelpline() {
  return (
    <PageLayout
      title="Rabies helpline & bite response"
      subtitle={`General bite-response guidance and ${siteInfo.name} contact information`}
    >
      <div className="bg-red-50 border border-red-200 text-red-900 rounded p-4 space-y-1">
        <p className="font-bold">Medical emergency: see a doctor immediately</p>
        <p className="text-sm">
          Any animal bite, deep scratch, or saliva contact on broken skin requires urgent evaluation
          by a doctor or hospital for proper wound care and post-exposure vaccination advice.
        </p>
      </div>

      <section className="bg-white rounded shadow p-4 space-y-2">
        <h2 className="text-lg font-semibold">General first-aid steps</h2>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-gray-700">
          {FIRST_AID_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="text-xs text-gray-500 pt-1">
          This page provides general awareness only and does not replace medical advice from a doctor.
        </p>
      </section>

      <section className="bg-white rounded shadow p-4 space-y-2 text-sm text-gray-700">
        <h2 className="text-lg font-semibold text-gray-900">{siteInfo.name} helpline</h2>
        <p>
          To report an animal showing distress or unusual behaviour in {siteInfo.city}, contact{' '}
          {siteInfo.name}:
        </p>
        <ul className="space-y-1">
          {siteInfo.phones.map((phone) => (
            <li key={phone}>
              <b>Phone:</b> {phone}
            </li>
          ))}
          <li>
            <b>Email:</b> {siteInfo.email}
          </li>
          <li>
            <b>Hours:</b> {siteInfo.workingHours}
          </li>
          <li>
            <b>Address:</b> {siteInfo.address}
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-3 pt-1">
        <Link to="/report" className="bg-emerald-700 text-white px-4 py-2 rounded text-sm">
          Report an animal in need
        </Link>
        <Link
          to="/contact"
          className="border border-emerald-700 text-emerald-700 px-4 py-2 rounded text-sm"
        >
          More contact details
        </Link>
      </div>
    </PageLayout>
  )
}
