const ROUND_MS = 60_000

export function createRoundClock(onChange) {
  const rounds = new Map()

  function get(code) {
    if (!rounds.has(code)) {
      rounds.set(code, {
        phase: 'waiting',
        ready: new Set(),
        endsAt: null,
        timer: null,
      })
    }
    return rounds.get(code)
  }

  function finish(code) {
    const round = rounds.get(code)
    if (!round || round.phase !== 'playing') return
    clearTimeout(round.timer)
    round.timer = null
    round.phase = 'finished'
    onChange(code)
  }

  function reset(code) {
    const round = rounds.get(code)
    if (round) clearTimeout(round.timer)
    rounds.delete(code)
  }

  function toggleReady(code, playerId, players) {
    const round = get(code)
    if (round.phase !== 'waiting' || !players.get(playerId)) return

    if (round.ready.has(playerId)) round.ready.delete(playerId)
    else round.ready.add(playerId)

    const bothReady = players.size === 2 &&
      [...players].every(([id, role]) => role && round.ready.has(id))

    if (bothReady) {
      round.phase = 'playing'
      round.endsAt = Date.now() + ROUND_MS
      round.timer = setTimeout(() => finish(code), ROUND_MS)
    }

    onChange(code)
  }

  function acceptsShape(code) {
    const round = get(code)
    if (round.phase === 'playing' && Date.now() >= round.endsAt) finish(code)
    return round.phase !== 'finished'
  }

  function snapshot(code) {
    const round = get(code)
    return {
      phase: round.phase,
      ready: [...round.ready],
      remainingMs: round.phase === 'playing'
        ? Math.max(0, round.endsAt - Date.now())
        : 0,
    }
  }

  return { reset, toggleReady, acceptsShape, snapshot }
}
