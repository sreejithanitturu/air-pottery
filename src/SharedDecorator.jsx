import { BaseDisc, BaseView, SignaturePad } from './PotBase.jsx'
import SaveSharedPot from './SaveSharedPot.jsx'
import SharedHandBrush from './SharedHandBrush.jsx'
import HandCamera from './HandCamera.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import PotteryWheel from './PotteryWheel.jsx'
import { makeProfile } from './clayShape.js'
import { makePaintSurface, paintStroke } from './paintSurface.js'

function SharedClay({ radii, marks, canPaint, turn, colour, size, send, signatures }) {
  const profile = useMemo(() => makeProfile(radii), [radii])
  const surface = useMemo(makePaintSurface, [])
  const nextMark = useRef(0)
  const stroke = useRef(null)
  const clay = useRef(null)

  useEffect(() => () => surface.texture.dispose(), [surface])
  useEffect(() => { stroke.current = null }, [turn])

  useFrame(() => {
    while (nextMark.current < marks.current.length) {
      const mark = marks.current[nextMark.current++]
      paintStroke(surface, mark.from, mark.to, mark.colour, mark.size)
    }
  })

  function addMark(event, from) {
    if (!event.uv) return
    const to = { x: event.uv.x, y: event.uv.y }
    send('paint-mark', { from, to, colour, size, turn })
    stroke.current = { point: to, pointerId: event.pointerId, turn }
  }

  return (
    <mesh ref={clay}
      onPointerDown={event => {
        if (!canPaint || event.button !== 0) return
        event.stopPropagation()
        addMark(event, null)
      }}
      onPointerMove={event => {
        const last = stroke.current
        if (!(event.buttons & 1)) {
          stroke.current = null
          return
        }
        if (!canPaint || last?.turn !== turn || last.pointerId !== event.pointerId) return
        addMark(event, last.point)
      }}
      onPointerUp={() => { stroke.current = null }}
      onPointerOut={() => { stroke.current = null }}
      onPointerCancel={() => { stroke.current = null }}
    >
      <latheGeometry args={[profile, 96]} />
      <BaseDisc radius={radii[0]} signatures={signatures} />
      <meshStandardMaterial map={surface.texture} roughness={0.88} />
      {canPaint && (
        <SharedHandBrush key={turn} clay={clay} radii={radii} turn={turn}
          colour={colour} size={size} send={send} />
      )}
    </mesh>
  )
}

export default function SharedDecorator({ room, myId, marks, send }) {
  const [colour, setColour] = useState('#28344a')
  const [size, setSize] = useState(22)
  const { holder, turn } = room.decorating
  const canPaint = holder === myId

  return (
    <section aria-labelledby="decorate-heading">
      <h2 id="decorate-heading">Decorate Together</h2>
      <p role="status">
        {canPaint
          ? 'Your brush. Click a spot or drag across the clay to paint.'
          : 'Your friend has the brush. Watch the pot as they paint.'}
      </p>

      <div className="studio">
        <PotteryWheel paused>
          <SharedClay radii={room.radii} marks={marks} canPaint={canPaint}
            turn={turn} colour={colour} size={size} send={send}
            signatures={room.decorating.signatures} />
        </PotteryWheel>
      </div>

      {canPaint && (
        <HandCamera eventName="pottery-shared-hand" shared />
      )}

      <div className="wheel-controls">
        <label>
          Colour{' '}
          <input type="color" value={colour} disabled={!canPaint}
            onChange={event => setColour(event.target.value)} />
        </label>
        <label className="speed-control">
          Brush size · {size}
          <input type="range" min="4" max="48" value={size} disabled={!canPaint}
            onChange={event => setSize(Number(event.target.value))} />
        </label>
        <button type="button" disabled={!canPaint} onClick={() => send('pass-brush')}>
          Pass the Brush
        </button>
      </div>
      <BaseView signatures={room.decorating.signatures} />
      {canPaint && (
        <SignaturePad key={turn} onSign={lines => send('sign-base', { turn, lines })} />
      )}
      <SaveSharedPot radii={room.radii} marks={marks}
        signatures={room.decorating.signatures} />
    </section>
  )
}
