const MAX_STROKES = 8

export function rememberPaint(surface, history) {
  const { canvas, ctx } = surface
  const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height)

  if (history.length >= MAX_STROKES) history.shift()
  history.push(snapshot)
}

export function restorePaint(surface, history) {
  const snapshot = history.pop()
  if (!snapshot) return

  surface.ctx.putImageData(snapshot, 0, 0)
  surface.texture.needsUpdate = true
}
