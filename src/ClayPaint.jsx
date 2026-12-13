import { rememberPaint, restorePaint } from './paintHistory'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Raycaster, Vector2, Vector3 } from 'three'
import { BAND_COUNT, HEIGHT } from './clayShape'
import { makePaintSurface, paintStroke } from './paintSurface'

export default function ClayPaint({
  clay, active, colour, size, undoRef, onHistoryChange, initialImage, paintRef,
}) {
  const surface = useMemo(() => {
    const next = makePaintSurface()
    if (initialImage) {
      next.ctx.drawImage(initialImage, 0, 0, next.canvas.width, next.canvas.height)
      next.texture.needsUpdate = true
    }
    return next
  }, [initialImage])

  useEffect(() => {
    paintRef.current = () => surface.canvas.toDataURL('image/png')
    return () => { paintRef.current = null }
  }, [paintRef, surface])
  const ray = useMemo(() => new Raycaster(), [])
  const brush = useRef(null)
  const handTarget = useMemo(() => new Vector3(), [])
  const handAim = useMemo(() => new Vector2(), [])
  const input = useRef(null)
  const previous = useRef(null)
  const history = useRef([])
  const strokeSaved = useRef(false)
  const waitForRelease = useRef(false)

  useEffect(() => {
    onHistoryChange(history.current.length)

    undoRef.current = () => {
      if (history.current.length === 0) return
      restorePaint(surface, history.current)
      previous.current = null
      waitForRelease.current = Boolean(input.current?.down)
      onHistoryChange(history.current.length)
    }

    return () => { undoRef.current = null }
  }, [surface, undoRef, onHistoryChange])
  const canvas = useThree(state => state.gl.domElement)

  useEffect(() => () => surface.texture.dispose(), [surface])

  useEffect(() => {
    if (!active) return

    function clear() {
      strokeSaved.current = false
      waitForRelease.current = false
      input.current = null
      previous.current = null
    }

    function update(source, x, y, down) {
      const old = input.current
      if (!down || !old?.down || old.source !== source) {
        strokeSaved.current = false
        waitForRelease.current = false
      }
      if (!old || old.source !== source || !old.down || !down) {
        previous.current = null
      }
      input.current = { source, point: new Vector2(x * 2 - 1, 1 - y * 2), down }
    }

    function onPointer(event) {
      const rect = canvas.getBoundingClientRect()
      update('mouse',
        (event.clientX - rect.left) / rect.width,
        (event.clientY - rect.top) / rect.height,
        (event.buttons & 1) !== 0)
    }

    function onPointerEnd() {
      if (input.current?.source === 'mouse') clear()
    }

    function onHand(event) {
      const hand = event.detail
      if (hand) update('hand', hand.x, hand.y, hand.pinching)
      else if (input.current?.source === 'hand') clear()
    }

    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerdown', onPointer)
    canvas.addEventListener('pointerleave', onPointerEnd)
    canvas.addEventListener('pointercancel', onPointerEnd)
    window.addEventListener('pointerup', onPointerEnd)
    window.addEventListener('blur', clear)
    window.addEventListener('pottery-hand', onHand)

    return () => {
      clear()
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerdown', onPointer)
      canvas.removeEventListener('pointerleave', onPointerEnd)
      canvas.removeEventListener('pointercancel', onPointerEnd)
      window.removeEventListener('pointerup', onPointerEnd)
      window.removeEventListener('blur', clear)
      window.removeEventListener('pottery-hand', onHand)
    }
  }, [active, canvas])

  useFrame(({ camera }) => {
    const marker = brush.current
    const mesh = clay.current
    const tool = input.current
    if (!marker || !mesh) return
    marker.visible = false

    if (!active || !tool) return
    mesh.updateWorldMatrix(true, false)
    if (tool.source === 'hand') {
      const horizontal = MathUtils.clamp(tool.point.x / 0.65, -1, 1)
      const vertical = MathUtils.clamp(tool.point.y / 0.65, -1, 1)
      const fraction = 0.5 + vertical * 0.47

      const band = fraction * (BAND_COUNT - 1)
      const lower = Math.floor(band)
      const upper = Math.min(lower + 1, BAND_COUNT - 1)
      const profile = mesh.geometry.parameters.points
      const radius = MathUtils.lerp(profile[lower].x, profile[upper].x, band - lower)

      // Aim at the side facing the camera as the wheel turns underneath.
      const angle = horizontal * Math.PI / 3
      handTarget.set(
        Math.sin(angle) * radius,
        fraction * HEIGHT,
        Math.cos(angle) * radius
      )
      handTarget.project(camera)
      handAim.set(handTarget.x, handTarget.y)
      ray.setFromCamera(handAim, camera)
    } else {
      ray.setFromCamera(tool.point, camera)
    }
    const hit = ray.intersectObject(mesh, false)[0]

    if (!hit?.uv) {
      previous.current = null
      return
    }

    marker.position.copy(mesh.worldToLocal(hit.point.clone()))
    marker.visible = true
    if (tool.down && !waitForRelease.current) {
      if (!strokeSaved.current) {
        rememberPaint(surface, history.current)
        strokeSaved.current = true
        onHistoryChange(history.current.length)
      }
      paintStroke(surface, previous.current, hit.uv, colour, size)
      previous.current = hit.uv.clone()
    }
  })

  return (
    <>
      <meshStandardMaterial map={surface.texture} roughness={0.88} />
      <mesh ref={brush} visible={false} raycast={() => null}>
        <sphereGeometry args={[0.024, 12, 8]} />
        <meshBasicMaterial color={colour} />
      </mesh>
    </>
  )
}
