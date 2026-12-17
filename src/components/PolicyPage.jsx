import PageLayout from './PageLayout'
import { siteInfo } from '../content/siteInfo'

// sections is a list of [heading, text]
export default function PolicyPage({ title, sections }) {
  return (
    <PageLayout title={title} subtitle="Sample text for a student project, not legal advice">
      {sections.map(([heading, text]) => (
        <section key={heading}>
          <h2 className="text-xl font-semibold">{heading}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p>Questions? Write to {siteInfo.email}.</p>
    </PageLayout>
  )
}
