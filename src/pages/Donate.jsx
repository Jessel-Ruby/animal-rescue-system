import { QRCodeSVG } from 'qrcode.react'
import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'

export default function Donate() {
  const { upi, bank, name } = siteInfo
  const link = `upi://pay?pa=${upi.id}&pn=${encodeURIComponent(name)}&cu=INR`

  return (
    <PageLayout title="Donate" subtitle="Help us care for rescued animals">
      <div className="bg-white rounded shadow p-6 text-center space-y-3">
        <QRCodeSVG value={link} size={220} className="mx-auto" />
        <p>UPI ID: <span className="font-mono">{upi.id}</span></p>
        <p className="text-sm text-gray-600">
          This website does not process payments. Pay using your UPI app.
        </p>
      </div>
      <div className="bg-white rounded shadow p-6">
        <h2 className="font-semibold">Bank transfer</h2>
        <p>{bank.accountName}</p>
        <p>{bank.accountNumber}</p>
        <p>{bank.ifsc}, {bank.bankName}</p>
      </div>
    </PageLayout>
  )
}