import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'

export default function NotFound() {
  return (
    <PageLayout title="Page not found">
      <p>There is no page at this address.</p>
      <Link to="/" className="text-emerald-700 underline">Go to the home page</Link>
    </PageLayout>
  )
}
