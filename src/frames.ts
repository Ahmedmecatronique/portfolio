// The 240 photos of the portrait sequence (public/frames). They are loaded once
// and shared by the page backdrop (ScrollBackground in App.tsx) and by the
// animated portrait of the first screen (HeroPortrait.tsx).
export const FRAME_COUNT = 240
export const FRAME_WIDTH = 1280
export const FRAME_HEIGHT = 720

// Frame 0 is the close-up the intro video ends on (file frame_240.jpg).
const framePath = (index: number) => `/frames/frame_${String(FRAME_COUNT - index).padStart(3, '0')}.jpg`

let frames: HTMLImageElement[] | null = null

export function loadFrames(): HTMLImageElement[] {
  if (!frames) {
    frames = Array.from({ length: FRAME_COUNT }, (_, index) => {
      const image = new Image()
      image.decoding = 'async'
      image.src = framePath(index)
      return image
    })
  }
  return frames
}

/** True once the photo is downloaded and can be drawn. */
export function frameIsReady(image: HTMLImageElement | undefined): boolean {
  return Boolean(image && image.complete && image.naturalWidth > 0)
}
