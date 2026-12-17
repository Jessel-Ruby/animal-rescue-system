import PageLayout from './PageLayout'

// Temporary page for a route whose real page is not written yet
export default function ComingSoon({ title }) {
  return (
    <PageLayout title={title}>
      <p>This page is coming soon.</p>
    </PageLayout>
  )
}
