import ChallengeWheel from './ChallengeWheel.jsx'
import SharedDecorator from './SharedDecorator.jsx'
import RoundReveal from './RoundReveal.jsx'
import RoundPanel from './RoundPanel.jsx'
import GuidePreview from './GuidePreview.jsx'
import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

export default function FriendsLobby({ onRoomView }) {
  const socketRef = useRef(null)
  const shapeRef = useRef(null)
  const [wheelVersion, setWheelVersion] = useState(0)
  const previousPhase = useRef(null)
  const sharedMarks = useRef([])
  const [connected, setConnected] = useState(false)
  const [room, setRoom] = useState(null)
  const [liveRadii, setLiveRadii] = useState(null)
  const [target, setTarget] = useState(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('Connecting to the room server…')

  useEffect(() => {
    const socket = io({ path: '/pottery-socket', autoConnect: false })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      setMessage('')
    })

    socket.on('connect_error', () => {
      setConnected(false)
      setMessage('Connecting to the room server…')
    })

    socket.on('disconnect', () => {
      setConnected(false)
      setRoom(null)
      setMessage('Connection lost. Reconnecting…')
    })

    socket.on('shared-mark', mark => {
      sharedMarks.current.push(mark)
    })

    socket.on('live-shape', setLiveRadii)
    socket.on('guide-target', setTarget)

    socket.on('room-state', nextRoom => {
      const nextPhase = nextRoom?.round?.phase
      if (previousPhase.current === 'playing' && nextPhase === 'waiting') {
        setWheelVersion(version => version + 1)
      }
      previousPhase.current = nextPhase
      if (!nextRoom?.decorating) sharedMarks.current = []
      const myRole = nextRoom?.players.find(player => player.id === socket.id)?.role
      if (myRole !== 'Guide') setTarget(null)
      setLiveRadii(nextRoom?.radii ?? null)
      setRoom(nextRoom)
      setMessage('')
    })

    socket.on('room-error', setMessage)
    socket.connect()

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
    }
  }, [])

  function send(event, value) {
    if (!socketRef.current?.connected) return
    setMessage('')
    socketRef.current.emit(event, value)
  }

  const myId = socketRef.current?.id
  const me = room?.players.find(player => player.id === myId)
  const friend = room?.players.find(player => player.id !== myId)
  const role = me?.role
  const roomCode = room?.code
  const phase = room?.round?.phase

  useEffect(() => {
    onRoomView({
      inRoom: Boolean(roomCode),
      showWheel: role === 'Sculptor' && phase !== 'finished',
    })
  }, [roomCode, role, phase, onRoomView])

  useEffect(() => {
    if (!connected || role !== 'Sculptor' || !roomCode) return

    let lastSent = null

    function shareShape() {
      const socket = socketRef.current
      const radii = shapeRef.current?.()
      if (!socket?.connected || !radii) return
      if (lastSent && radii.every((radius, i) => radius === lastSent[i])) return

      socket.emit('clay-shape', radii)
      lastSent = [...radii]
    }

    shareShape()
    const timer = window.setInterval(shareShape, 80)
    return () => window.clearInterval(timer)
  }, [connected, role, roomCode, shapeRef])

  return (
    <section aria-labelledby="friends-title">
      <h2 id="friends-title">Play with Friends</h2>

      {!room ? (
        <form className="wheel-controls" onSubmit={event => {
          event.preventDefault()
          send('join-room', code)
        }}>
          <button type="button" disabled={!connected}
            onClick={() => send('create-room')}>
            Create room
          </button>

          <label>
            Room code{' '}
            <input value={code} maxLength={6} placeholder="ABC123"
              onChange={event => setCode(event.target.value.toUpperCase())} />
          </label>

          <button disabled={!connected || code.trim().length !== 6}>
            Join room
          </button>
        </form>
      ) : (
        <div>
          <p>Room code <strong>{room.code}</strong> · {room.players.length}/2 players</p>
          <p>You · {me?.role || 'Choose a role'}</p>
          <p>Friend · {friend ? friend.role || 'Choosing a role…' : 'Waiting for friend…'}</p>

          <div className="wheel-controls">
            {['Sculptor', 'Guide'].map(role => (
              <button key={role} type="button"
                disabled={room.round.phase !== 'waiting' || friend?.role === role || me?.role === role}
                onClick={() => send('choose-role', role)}>
                {role}
              </button>
            ))}

            <button type="button" onClick={() => send('leave-room')}>
              Leave room
            </button>
          </div>
        </div>
      )}

      {room?.round && (
        <RoundPanel room={room} myId={myId} onReady={() => send('toggle-ready')} />
      )}

      {room?.round?.phase === 'finished' && room.reveal && !room.decorating && (
        <div>
          <RoundReveal finalRadii={room.radii} reveal={room.reveal} />
          <div className="wheel-controls">
            <button type="button" onClick={() => send('swap-roles')}>
              Swap Roles
            </button>
            <button type="button" onClick={() => send('start-decorating')}>
              Decorate Together
            </button>
          </div>
        </div>
      )}

      {role === 'Sculptor' && phase !== 'finished' && (
        <ChallengeWheel key={wheelVersion} phase={phase} shapeRef={shapeRef} />
      )}

      {role === 'Guide' && room?.round?.phase !== 'finished' && (
        <div className="guide-comparison">
          <GuidePreview
            title="Secret target"
            radii={target?.radii}
            waiting="Choosing your target…"
          />
          <GuidePreview
            title="Sculptor’s live pot"
            radii={liveRadii}
            waiting="Waiting for the Sculptor’s clay…"
          />
        </div>
      )}

      {room?.decorating && (
        <SharedDecorator room={room} myId={myId} marks={sharedMarks} send={send} />
      )}

      <p role="status">{message}</p>
    </section>
  )
}
