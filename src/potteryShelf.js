import { BAND_COUNT } from './clayShape'

const PREFIX = 'air-pottery:piece:'

export function savePiece(name, radii, paint, signatures = null) {
  const id = crypto.randomUUID()
  const piece = {
    id,
    name,
    savedAt: Date.now(),
    signatures,
    radii: [...radii],
    paint,
  }

  localStorage.setItem(PREFIX + id, JSON.stringify(piece))
  return { id, name, savedAt: piece.savedAt }
}

export function listPieces() {
  const pieces = []

  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(PREFIX)) continue

    try {
      const piece = JSON.parse(localStorage.getItem(key))
      if (piece && typeof piece.name === 'string') {
        pieces.push({
          id: key.slice(PREFIX.length),
          name: piece.name,
          savedAt: piece.savedAt,
        })
      }
    } catch {
      // An unreadable entry should not hide the rest of the shelf.
    }
  }

  return pieces.sort((a, b) => b.savedAt - a.savedAt)
}

export async function loadPiece(id) {
  const piece = JSON.parse(localStorage.getItem(PREFIX + id))

  if (!piece || !Array.isArray(piece.radii) || piece.radii.length !== BAND_COUNT ||
      !piece.radii.every(r => Number.isFinite(r) && r > 0) ||
      typeof piece.paint !== 'string' || !piece.paint.startsWith('data:image/png;base64,')) {
    throw new Error('This saved piece could not be read.')
  }

  const image = new Image()
  image.src = piece.paint
  await image.decode()

  return { name: piece.name, radii: piece.radii, image, signatures: piece.signatures ?? null }
}
