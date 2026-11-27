import { useEffect, useRef } from 'react'
import { FRAME_COUNT, FRAME_HEIGHT, frameIsReady, loadFrames } from './frames'

// Moving portrait of the first screen: the photo sequence plays forwards then
// backwards, in a loop, inside the circle. It pauses when the circle is out of
// view, and stays on the first photo when the visitor asked for reduced motion.
const CANVAS_SIZE = 640
// Square cut out of each 1280×720 photo: full height, centred on the face.
const CROP_LEFT = 210
// Playback speed, in photos per second. Raise it for a faster movement.
const PHOTOS_PER_SECOND = 30
// A pause in the tab (or a slow frame) must not make the portrait jump ahead.
const MAX_STEP_SECONDS = 0.1

export default function HeroPortrait({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const frames = loadFrames()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lastIndex = FRAME_COUNT - 1
    // Position in the sequence, with decimals: 12.4 = 60 % photo 12 + 40 % photo 13.
    let position = 0
    let direction = 1
    let hasPicture = false
    let visible = true
    let previousTime = 0
    let request = 0

    const paint = (index: number, opacity: number) => {
      context.globalAlpha = opacity
      context.drawImage(frames[index], CROP_LEFT, 0, FRAME_HEIGHT, FRAME_HEIGHT, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
    }

    // Each screen refresh shows a blend of the two nearest photos, so the movement
    // stays fluid instead of stepping from one photo to the next.
    const draw = (at: number) => {
      const from = Math.floor(at)
      const to = Math.min(from + 1, lastIndex)
      // A photo still downloading: wait for it rather than skipping ahead.
      if (!frameIsReady(frames[from]) || !frameIsReady(frames[to])) return false
      paint(from, 1)
      const blend = at - from
      if (blend > 0.01) paint(to, blend)
      context.globalAlpha = 1
      return true
    }

    const tick = (time: number) => {
      request = requestAnimationFrame(tick)
      const elapsed = Math.min((time - previousTime) / 1000, MAX_STEP_SECONDS)
      previousTime = time
      if (!visible) return
      if (!hasPicture) {
        hasPicture = draw(0)
        return
      }
      if (still) return

      let next = position + direction * PHOTOS_PER_SECOND * elapsed
      // Bounce at both ends of the sequence.
      if (next >= lastIndex) {
        next = lastIndex
        direction = -1
      } else if (next <= 0) {
        next = 0
        direction = 1
      }
      if (draw(next)) position = next
    }

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    observer.observe(canvas)
    request = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="hero-portrait-canvas" width={CANVAS_SIZE} height={CANVAS_SIZE} role="img" aria-label={label} />
}
