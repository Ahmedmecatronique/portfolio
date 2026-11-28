import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { Content } from './i18n'

// Pictures of the certificates live in public/certificates: "<name>.webp" (large)
// and "<name>-thumb.webp" (small). Only pictures are published, never the PDF files.
const picture = (name: string) => `/certificates/${name}.webp`
const thumbnail = (name: string) => `/certificates/${name}-thumb.webp`

export default function Certifications({ labels }: { labels: Content['certifications'] }) {
  // Row whose certificate is opened full screen. A certificate only shows in large after a click.
  const [opened, setOpened] = useState<number | null>(null)
  const closeButton = useRef<HTMLButtonElement | null>(null)
  const openedFrom = useRef<HTMLButtonElement | null>(null)

  // Full-screen view: lock page scroll, close on Escape, give the focus back afterwards.
  useEffect(() => {
    if (opened === null) return
    const origin = openedFrom.current
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpened(null) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      origin?.focus()
    }
  }, [opened])

  const openedItem = opened === null ? undefined : labels.items[opened]

  return (
    <>
      <div className="timeline">
        {labels.items.map(([date, name, issuerAndType, extra, image], index) => (
          <div className={`timeline-row${image ? ' cert-row' : ''}`} key={date + name}>
            <span className="tl-year">{date}</span>
            <strong>{name}</strong>
            <p>{issuerAndType}</p>
            {extra && <small>{extra}</small>}
            {image && (
              <button
                type="button"
                className="cert-thumb"
                onClick={event => { openedFrom.current = event.currentTarget; setOpened(index) }}
                aria-label={`${labels.view} : ${name}`}
                title={labels.view}
              >
                <img src={thumbnail(image)} alt="" loading="lazy" />
              </button>
            )}
          </div>
        ))}
      </div>

      {openedItem?.[4] && (
        <div className="cert-lightbox" role="dialog" aria-modal="true" aria-label={openedItem[1]} onClick={() => setOpened(null)}>
          <button ref={closeButton} type="button" className="cert-lightbox-close" onClick={() => setOpened(null)} aria-label={labels.close} title={labels.close}><X size={22} /></button>
          <figure onClick={event => event.stopPropagation()}>
            <img src={picture(openedItem[4])} alt={`${openedItem[1]} — ${openedItem[2]}`} />
            <figcaption>{openedItem[1]} · {openedItem[0]}</figcaption>
          </figure>
        </div>
      )}
    </>
  )
}
