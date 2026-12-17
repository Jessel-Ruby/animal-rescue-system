import PolicyPage from '../components/PolicyPage'

const sections = [
  ['Payments', 'Donations and sponsorships are paid outside this website, for example by UPI. The website does not collect or hold money.'],
  ['Wrong or duplicate payment', 'Contact us with the date, amount and transaction reference number. Never share your UPI PIN or OTP.'],
  ['Refunds', 'The foster home reviews each refund request. A refund is not automatic.'],
  ['Stopping a monthly pledge', 'Contact us. Any automatic payment you set up must also be stopped in your payment app.'],
]

export default function DonationRefund() {
  return <PolicyPage title="Donation refund policy" sections={sections} />
}
