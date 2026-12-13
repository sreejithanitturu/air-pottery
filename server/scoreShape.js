function regionAt(index, count) {
  const height = index / (count - 1)
  if (height < 0.16) return 'base'
  if (height < 0.40) return 'lower body'
  if (height < 0.64) return 'middle'
  if (height < 0.84) return 'upper body'
  if (height < 0.96) return 'neck'
  return 'rim'
}

export function scoreShape(actual, target) {
  if (actual.length !== 25 || target.length !== 25) {
    throw new Error('Both pots need 25 bands.')
  }

  let total = 0
  let lowestMatch = 1
  let weakestBand = 0

  for (let i = 0; i < target.length; i++) {
    const a = actual[i]
    const b = target[i]
    if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
      throw new Error('Each band needs a positive radius.')
    }

    const match = Math.min(a, b) / Math.max(a, b)
    total += match
    if (match < lowestMatch) {
      lowestMatch = match
      weakestBand = i
    }
  }

  if (lowestMatch === 1) {
    return { percent: 100, feedback: 'Every band matched the target.' }
  }

  const region = regionAt(weakestBand, actual.length)
  const direction = actual[weakestBand] > target[weakestBand] ? 'wider' : 'narrower'

  return {
    percent: Math.min(99, Math.round(100 * total / target.length)),
    feedback: `The biggest proportional difference was at the ${region}, where your pot was ${direction}.`,
  }
}
