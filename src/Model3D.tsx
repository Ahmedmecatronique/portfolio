import { useEffect, useRef, useState } from 'react'
import type { Lang, Model3DInfo } from './i18n'

// Interactive 3D view of a project model (GLB in public/projects/). The
// model-viewer library (and three.js inside it) and the model are only
// downloaded when the project comes near the screen, so they cost nothing to
// visitors who never scroll that far.
export default function Model3D({ model, lang }: { model: Model3DInfo; lang: Lang }) {
  const [ready, setReady] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let cancelled = false
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      import('@google/model-viewer').then(({ ModelViewerElement }) => {
        // The models are meshopt-compressed; the decoder script is self-hosted (public/vendor).
        ModelViewerElement.meshoptDecoderLocation = '/vendor/meshopt_decoder.js'
        if (!cancelled) setReady(true)
      }, () => {})
    }, { rootMargin: '300px 0px' })
    observer.observe(el)
    return () => { cancelled = true; observer.disconnect() }
  }, [])

  // The space is reserved from the start, so the layout doesn't jump.
  return (
    <figure className="viewer" ref={ref}>
      <div className="viewer-stage">
        {ready && (
          <model-viewer
            src={model.src}
            alt={model.alt[lang]}
            camera-controls=""
            disable-zoom=""
            disable-pan=""
            disable-tap=""
            auto-rotate=""
            auto-rotate-delay="1500"
            rotation-per-second="18deg"
            interaction-prompt="none"
            touch-action="pan-y"
            shadow-intensity="1"
            exposure="0.85"
            tone-mapping="neutral"
            environment-image="neutral"
            camera-orbit={model.orbit}
          >
            <div slot="progress-bar" />
          </model-viewer>
        )}
      </div>
    </figure>
  )
}
