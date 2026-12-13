import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

export function makePaintSurface() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024

  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#D99B7F'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  return { canvas, ctx, texture }
}

export function paintStroke(surface, previous, uv, colour, size) {
  const { canvas, ctx, texture } = surface
  const width = canvas.width
  const x = uv.x * width
  const y = (1 - uv.y) * canvas.height

  let fromX = previous ? previous.x * width : x
  const fromY = previous ? (1 - previous.y) * canvas.height : y

  // Follow the short path when a stroke crosses the texture's seam.
  if (fromX - x > width / 2) fromX -= width
  if (x - fromX > width / 2) fromX += width

  ctx.fillStyle = colour
  ctx.strokeStyle = colour
  ctx.lineWidth = size
  ctx.lineCap = 'round'

  for (const offset of [-width, 0, width]) {
    ctx.beginPath()
    ctx.moveTo(fromX + offset, fromY)
    ctx.lineTo(x + offset, y)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(x + offset, y, size / 2, 0, Math.PI * 2)
    ctx.fill()
  }

  texture.needsUpdate = true
}
