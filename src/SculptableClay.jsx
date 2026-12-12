import { useEffect, useMemo, useRef, useState } from 'react'
import { Plane, Vector3 } from 'three'
import {
  BAND_COUNT,
  START_RADIUS,
  bandHeight,
  makeProfile,
  nearestBand,
  reshape,
} from './clayShape'

export default function SculptableClay() {
  const [radii, setRadii] = useState(() => Array(BAND_COUNT).fill(START_RADIUS))
  const [selected, setSelected] = useState(null)
  const drag = useRef(null)

  const profile = useMemo(() => makeProfile(radii), [radii])

  const handGrab = useRef(null)
  const handPosition = useRef(null)

  useEffect(() => {
    function onHand(event) {
      const gesture = event.detail

      if (!gesture) {
        handGrab.current = null
        handPosition.current = null
        if (!drag.current) setSelected(null)
        return
      }
      if (drag.current) return

      // Smooth small fingertip movements before choosing a band.
      const previous = handPosition.current ?? gesture
      const x = previous.x + (gesture.x - previous.x) * 0.55
      const y = previous.y + (gesture.y - previous.y) * 0.55
      handPosition.current = { x, y }

      // The middle 60% of the preview covers the full height of the pot.
      const fraction = Math.max(0, Math.min(1, (0.8 - y) / 0.6))
      const band = Math.round(fraction * (BAND_COUNT - 1))

      if (!gesture.pinching) {
        handGrab.current = null
        setSelected(band)
        return
      }

      if (!handGrab.current) {
        handGrab.current = {
          band,
          x,
          side: x >= 0.5 ? 1 : -1,
          radii: [...radii],
        }
        setSelected(band)
        return
      }

      const grab = handGrab.current
      const change = (x - grab.x) * grab.side * 2.6
      setRadii(reshape(grab.radii, grab.band, change))
    }

    window.addEventListener('pottery-hand', onHand)
    return () => window.removeEventListener('pottery-hand', onHand)
  }, [radii])

  function startDrag(event) {
    if (handGrab.current) return
    if (event.button !== 0 || drag.current) return
    event.stopPropagation()

    const band = nearestBand(event.point.y)
    setSelected(band)

    drag.current = {
      pointerId: event.pointerId,
      band,
      startX: event.point.x,
      side: event.point.x < 0 ? -1 : 1,
      startRadii: [...radii],
      plane: new Plane(new Vector3(0, 0, 1), -event.point.z),
    }

    event.target.setPointerCapture(event.pointerId)
  }

  function movePointer(event) {
    event.stopPropagation()
    const grab = drag.current

    if (!grab) {
      setSelected(nearestBand(event.point.y))
      return
    }

    if (event.pointerId !== grab.pointerId) return

    const point = event.ray.intersectPlane(grab.plane, new Vector3())
    if (!point) return

    const change = (point.x - grab.startX) * grab.side
    setRadii(reshape(grab.startRadii, grab.band, change))
  }

  function endDrag(event) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    setSelected(null)

    if (event.target.hasPointerCapture(event.pointerId)) {
      event.target.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <group>
      <mesh
        onPointerDown={startDrag}
        onPointerMove={movePointer}
        onPointerOut={() => {
          if (!drag.current) setSelected(null)
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => {
          drag.current = null
          setSelected(null)
        }}
      >
        <latheGeometry args={[profile, 96]} />
        <meshStandardMaterial color="#bd704e" roughness={0.88} />
      </mesh>

      {selected !== null && (
        <mesh
          position={[0, bandHeight(selected), 0]}
          rotation={[Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <torusGeometry args={[radii[selected] + 0.009, 0.012, 8, 96]} />
          <meshBasicMaterial color="#ffe098" />
        </mesh>
      )}
    </group>
  )
}
