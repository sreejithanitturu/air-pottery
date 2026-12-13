import { randomInt } from 'node:crypto'

// Each pair is [height from base to rim, radius at that height].
const profiles = {
  pear: [
    [0, 0.48], [0.12, 0.67], [0.35, 1.08], [0.52, 1.02],
    [0.75, 0.60], [0.90, 0.40], [1, 0.46],
  ],
  bottle: [
    [0, 0.58], [0.12, 0.73], [0.52, 0.76], [0.69, 0.69],
    [0.80, 0.39], [0.95, 0.36], [1, 0.43],
  ],
  flared: [
    [0, 0.44], [0.18, 0.52], [0.40, 0.75], [0.60, 0.68],
    [0.75, 0.51], [0.88, 0.64], [1, 0.94],
  ],
}

function radiusAt(points, height) {
  const right = points.findIndex(([position]) => position >= height)
  if (right <= 0) return points[0][1]

  const [lowY, lowRadius] = points[right - 1]
  const [highY, highRadius] = points[right]
  const t = (height - lowY) / (highY - lowY)
  const smooth = t * t * (3 - 2 * t)
  return lowRadius + smooth * (highRadius - lowRadius)
}

export function makeTarget(previousName) {
  const names = Object.keys(profiles).filter(name => name !== previousName)
  const name = names[randomInt(names.length)]
  const radii = Array.from({ length: 25 }, (_, index) =>
    radiusAt(profiles[name], index / 24)
  )
  return { name, radii }
}
