import PolicyPage from '../components/PolicyPage'

const sections = [
  ['Using this site', 'Give true details and send reports only for real animals that need help.'],
  ['Rescue reports', 'Sending a report does not guarantee a rescue or a response time.'],
  ['Adoption and fostering', 'Sending a request does not mean it is approved. The team decides after review.'],
  ['Sponsorship', 'A pledge records your intention to help. The website does not process payments.'],
]

export default function Terms() {
  return <PolicyPage title="Terms of use" sections={sections} />
}
