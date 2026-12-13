import { useEffect, useState } from 'react'

export default function RoundPanel({ room, myId, onReady }) {
  const round = room.round
  const [seconds, setSeconds] = useState(60)

  useEffect(() => {
    if (round.phase !== 'playing') return

    const deadline = performance.now() + round.remainingMs
    function tick() {
      setSeconds(Math.max(0, Math.ceil((deadline - performance.now()) / 1000)))
    }

    tick()
    const timer = window.setInterval(tick, 150)
    return () => window.clearInterval(timer)
  }, [round])

  if (round.phase === 'playing') {
    return <div className="round-clock">Time left · {seconds}s</div>
  }

  if (round.phase === 'finished') {
    return <p role="status"><strong>Time’s up! Your final shape is locked.</strong></p>
  }

  const bothRolesChosen = room.players.length === 2 &&
    room.players.every(player => player.role)
  const ready = round.ready.includes(myId)

  return (
    <div className="wheel-controls">
      <button disabled={!bothRolesChosen} onClick={onReady}>
        {ready ? 'Cancel ready' : 'Ready'}
      </button>
      <span>
        {bothRolesChosen
          ? `${round.ready.length}/2 ready`
          : 'Both players need to choose a role.'}
      </span>
    </div>
  )
}
