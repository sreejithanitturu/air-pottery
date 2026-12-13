import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

function drawLines(ctx, lines, x, y, width, height) {
  ctx.strokeStyle = '#0F3040'
  ctx.fillStyle = '#0F3040'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  for (const line of lines || []) {
    if (!line.length) continue
    ctx.beginPath()
    line.forEach(([u, v], i) => {
      if (i === 0) ctx.moveTo(x + u * width, y + v * height)
      else ctx.lineTo(x + u * width, y + v * height)
    })
    ctx.stroke()
    if (line.length === 1) {
      ctx.beginPath()
      ctx.arc(x + line[0][0] * width, y + line[0][1] * height, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function makeBase(signatures) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#D99B7F'
  ctx.fillRect(0, 0, 512, 512)
  ctx.strokeStyle = '#A56F63'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(256, 256, 226, 0, Math.PI * 2)
  ctx.stroke()

  drawLines(ctx, signatures?.Guide, 98, 154, 316, 85)
  drawLines(ctx, signatures?.Sculptor, 98, 272, 316, 85)
  return canvas
}

export function BaseDisc({ radius, signatures }) {
  const texture = useMemo(() => {
    const map = new CanvasTexture(makeBase(signatures))
    map.colorSpace = SRGBColorSpace
    return map
  }, [signatures])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius, 96]} />
      <meshStandardMaterial map={texture} roughness={0.9} />
    </mesh>
  )
}

export function BaseView({ signatures }) {
  const [open, setOpen] = useState(false)
  const image = useMemo(() => open ? makeBase(signatures).toDataURL() : null,
    [open, signatures])

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        {open ? 'Hide base' : 'View base'}
      </button>
      {open && (
        <figure>
          <img src={image} alt="Pot base with space for the Guide and Sculptor signatures"
            style={{ width: 230, maxWidth: '100%', borderRadius: '50%' }} />
          <figcaption>Guide above · Sculptor below</figcaption>
        </figure>
      )}
    </div>
  )
}

export function SignaturePad({ onSign }) {
  const pad = useRef(null)
  const lines = useRef([])
  const pointer = useRef(null)
  const [hasInk, setHasInk] = useState(false)

  function redraw() {
    const canvas = pad.current
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawLines(ctx, lines.current, 0, 0, canvas.width, canvas.height)
  }

  function addPoint(event) {
    const box = pad.current.getBoundingClientRect()
    const clamp = n => Math.max(0, Math.min(1, n))
    const line = lines.current.at(-1)
    if (line.length < 256) line.push([
      clamp((event.clientX - box.left) / box.width),
      clamp((event.clientY - box.top) / box.height),
    ])
    redraw()
  }

  return (
    <section>
      <h3>Sign the base</h3>
      <p>Draw your initials with the trackpad, then click Add my signature.</p>
      <canvas ref={pad} width={480} height={130}
        aria-label="Draw your signature"
        style={{ display: 'block', width: 'min(100%, 360px)', background: '#D99B7F',
          borderRadius: 8, touchAction: 'none', marginBottom: 8 }}
        onPointerDown={event => {
          if (event.button !== 0 || pointer.current !== null || lines.current.length >= 32) return
          pointer.current = event.pointerId
          pad.current.setPointerCapture(event.pointerId)
          lines.current.push([])
          addPoint(event)
          setHasInk(true)
        }}
        onPointerMove={event => {
          if (pointer.current === event.pointerId) addPoint(event)
        }}
        onLostPointerCapture={() => { pointer.current = null }}
      />
      <button type="button" disabled={!hasInk} onClick={() => onSign(lines.current)}>
        Add my signature
      </button>{' '}
      <button type="button" disabled={!hasInk} onClick={() => {
        lines.current = []
        setHasInk(false)
        redraw()
      }}>
        Clear pad
      </button>
    </section>
  )
}
