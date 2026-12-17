import PolicyPage from '../components/PolicyPage'

const sections = [
  ['What we collect', 'What you type into our forms, such as your name, phone number, email, message, location, chosen animal and pledge amount. Rescue reports also include a photo.'],
  ['Why we collect it', 'To act on rescue reports, review adoption, volunteer and foster applications, record sponsorship pledges and contact you about them.'],
  ['Where it is kept', 'In a database and file storage provided by Supabase.'],
  ['Photos', 'An uploaded rescue photo can be opened by anyone who has its link. Do not upload photos showing people, documents or vehicle numbers.'],
  ['Your choices', 'You can contact us to ask for your details to be corrected or removed.'],
]

export default function Privacy() {
  return <PolicyPage title="Privacy policy" sections={sections} />
}
