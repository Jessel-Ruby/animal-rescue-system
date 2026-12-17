import PageLayout from '../components/PageLayout'
import { useToast } from '../components/toastContext'
import { siteInfo } from '../content/siteInfo'

export default function Contact() {
  const showToast = useToast()

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      showToast('Copied')
    } catch (error) {
      showToast(error.message)
    }
  }

  const rows = [
    ['Address', siteInfo.address],
    ...siteInfo.phones.map((phone) => ['Phone', phone]),
    ['Email', siteInfo.email],
  ]

  return (
    <PageLayout title="Contact" subtitle="Reach the foster home">
      <ul className="bg-white rounded shadow divide-y">
        {rows.map(([label, value]) => (
          <li key={value} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="break-words">{value}</p>
            </div>
            <button onClick={() => copy(value)} className="border rounded px-3 py-1 text-sm">
              Copy
            </button>
          </li>
        ))}
      </ul>
      <p>Visiting hours: {siteInfo.visitingHours}</p>
      <p>Working hours: {siteInfo.workingHours}</p>
    </PageLayout>
  )
}
