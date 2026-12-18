import PageLayout from '../components/PageLayout'
import { siteInfo } from '../content/siteInfo'
import { useState } from 'react'

// Add local image paths here once own or licensed photos are placed in public/images/gallery/
// Example: { src: '/images/gallery/rescue-1.jpg', caption: 'Recovering pup at shelter' }
const GALLERY_IMAGES = []

const SAMPLE_TILES = [
  {
    id: 'sample-1',
    title: 'Sample: Morning rescue check-in',
    caption: 'Placeholder tile — replace with a cleared shelter intake photo.',
  },
  {
    id: 'sample-2',
    title: 'Sample: Veterinary checkup',
    caption: 'Placeholder tile — replace with an approved clinic care photo.',
  },
  {
    id: 'sample-3',
    title: 'Sample: Foster home recovery',
    caption: 'Placeholder tile — replace with a foster care photo.',
  },
  {
    id: 'sample-4',
    title: 'Sample: Ready for adoption',
    caption: 'Placeholder tile — replace with a cleared adoption portrait.',
  },
]

function GalleryFigure({ img }) {
  const [failed, setFailed] = useState(false)

  return (
    <figure className="bg-white rounded shadow overflow-hidden">
      {failed ? (
        <div
          role="img"
          aria-label={img.caption || 'Gallery image unavailable'}
          className="w-full h-48 bg-gray-100 flex items-center justify-center px-4 text-center text-sm text-gray-500"
        >
          Image unavailable
        </div>
      ) : (
        <img
          src={img.src}
          alt={img.caption || 'Rescue gallery'}
          onError={() => setFailed(true)}
          className="w-full h-48 object-cover"
        />
      )}
      {img.caption && (
        <figcaption className="p-3 text-sm text-gray-700">{img.caption}</figcaption>
      )}
    </figure>
  )
}

export default function Gallery() {
  return (
    <PageLayout
      title="Gallery"
      subtitle={`Moments from rescue, treatment, and foster care at ${siteInfo.name} in ${siteInfo.city}`}
    >
      {GALLERY_IMAGES.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {GALLERY_IMAGES.map((img) => (
            <GalleryFigure key={img.src} img={img} />
          ))}
        </div>
      ) : (
        <>
          <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-sm">
            Sample placeholders shown below. Add your own or properly licensed photos to{' '}
            <code>public/images/gallery/</code> and list them in <code>GALLERY_IMAGES</code>.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {SAMPLE_TILES.map((tile) => (
              <div key={tile.id} className="bg-white rounded shadow overflow-hidden">
                <div className="h-44 bg-emerald-50 border-b border-emerald-100 flex items-center justify-center text-sm font-medium text-emerald-800 px-4 text-center">
                  {tile.title}
                </div>
                <p className="p-3 text-sm text-gray-600">{tile.caption}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </PageLayout>
  )
}
