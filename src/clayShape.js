import { Vector2 } from 'three'

export const BAND_COUNT = 25
export const HEIGHT = 1.8
export const START_RADIUS = 0.72

export function bandHeight(index) {
  return (index / (BAND_COUNT - 1)) * HEIGHT
}

export function nearestBand(y) {
  const index = Math.round((y / HEIGHT) * (BAND_COUNT - 1))
  return Math.max(0, Math.min(BAND_COUNT - 1, index))
}

export function makeProfile(radii) {
  const outside = radii.map((radius, i) => new Vector2(radius, bandHeight(i)))

  const inside = radii
    .map((radius, i) => new Vector2(radius - 0.08, bandHeight(i)))
    .slice(2)
    .reverse()

  return [
    ...outside,
    ...inside,
    new Vector2(0, bandHeight(2)),
  ]
}

export function reshape(startRadii, selectedBand, change) {
  return startRadii.map((radius, i) => {
    const distance = (i - selectedBand) / 3
    const influence = Math.exp(-0.5 * distance * distance)
    return Math.max(0.3, Math.min(1.25, radius + change * influence))
  })
}
