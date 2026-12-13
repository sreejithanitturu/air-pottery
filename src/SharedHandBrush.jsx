import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Raycaster, Vector2, Vector3 } from 'three'
import { HEIGHT } from './clayShape.js'

export default function SharedHandBrush({ clay, radii, turn, colour, size, send }) {
  const marker = useRef(null)
  const gesture = useRef(null)
  const lastPoint = useRef(null)
  const ray = useMemo(() => new Raycaster(), [])
  const target = useMemo(() => new Vector3(), [])
  const screen = useMemo(() => new Vector2(), [])

  useEffect(() => {
    function onHand(event) {
      gesture.current = event.detail
      if (!event.detail?.pinching) lastPoint.current = null
    }

    window.addEventListener('pottery-shared-hand', onHand)
    return () => window.removeEventListener('pottery-shared-hand', onHand)
  }, [])

  useFrame(({ camera }) => {
    const dot = marker.current
    const mesh = clay.current
    const hand = gesture.current
    if (!dot || !mesh) return
    dot.visible = false
    if (!hand) return

    const across = MathUtils.clamp((hand.x * 2 - 1) / 0.65, -1, 1)
    const up = MathUtils.clamp((1 - hand.y * 2) / 0.65, -1, 1)
    const fraction = 0.5 + up * 0.47
    const band = fraction * (radii.length - 1)
    const lower = Math.floor(band)
    const upper = Math.min(lower + 1, radii.length - 1)
    const radius = MathUtils.lerp(radii[lower], radii[upper], band - lower)
    const angle = across * Math.PI / 3

    target.set(Math.sin(angle) * radius, fraction * HEIGHT, Math.cos(angle) * radius)
    mesh.localToWorld(target)
    target.project(camera)
    screen.set(target.x, target.y)
    ray.setFromCamera(screen, camera)
    const hit = ray.intersectObject(mesh, false)[0]

    if (!hit?.uv) {
      lastPoint.current = null
      return
    }

    dot.position.copy(mesh.worldToLocal(hit.point))
    dot.visible = true
    if (!hand.pinching) return

    const to = { x: hit.uv.x, y: hit.uv.y }
    const from = lastPoint.current
    if (from && Math.abs(to.x - from.x) + Math.abs(to.y - from.y) < 0.001) return

    send('paint-mark', { from, to, colour, size, turn })
    lastPoint.current = to
  })

  return (
    <mesh ref={marker} visible={false} raycast={() => null}>
      <sphereGeometry args={[0.026, 12, 8]} />
      <meshBasicMaterial color={colour} />
    </mesh>
  )
}
