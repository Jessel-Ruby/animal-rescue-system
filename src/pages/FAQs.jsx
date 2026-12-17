import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'

// [question, answer, link address, link text]
const faqs = [
  ['How do I report an animal in trouble?', 'Fill in the report form with a photo, the location, the urgency and your 10-digit phone number.', '/report', 'Report an animal'],
  ['How do I check my rescue request?', 'Enter the request ID you got after reporting, for example REQ-0012.', '/track', 'Track request'],
  ['How do I adopt?', 'Choose an available animal and send a request with your name and phone number. Staff review it before approving.', '/adopt', 'See animals'],
  ['How do I check my adoption request?', 'Enter your adoption request number on the status page.', '/adoption-status', 'Check status'],
  ['Can I foster for a short time?', 'Send a foster application and the team will contact you.', '/become-foster', 'Apply to foster'],
  ['Does this website take payments?', 'No. It records a sponsorship pledge. You pay separately using the UPI QR code.', '/sponsor', 'Sponsor an animal'],
]

export default function FAQs() {
  return (
    <PageLayout title="FAQs" subtitle="Common questions">
      {faqs.map(([question, answer, to, linkText]) => (
        <details key={question} className="bg-white rounded shadow p-4">
          <summary className="font-semibold cursor-pointer">{question}</summary>
          <p className="mt-2">{answer}</p>
          <Link to={to} className="text-emerald-700 underline">{linkText}</Link>
        </details>
      ))}
    </PageLayout>
  )
}
