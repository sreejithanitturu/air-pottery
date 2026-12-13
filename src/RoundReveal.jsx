import { useState } from 'react'
import GuidePreview from './GuidePreview.jsx'
import { HEIGHT } from './clayShape.js'

function outlinePath(radii) {
  const centre = 150
  const baseline = 180
  const scale = 85

  const side = direction => radii.map((radius, index) => {
    const x = centre + direction * radius * scale
    const y = baseline - (index / (radii.length - 1)) * HEIGHT * scale
    return `${x},${y}`
  })

  return `M ${side(-1).join(' L ')} L ${side(1).reverse().join(' L ')} Z`
}

export default function RoundReveal({ finalRadii, reveal }) {
  const [showOutlines, setShowOutlines] = useState(false)

  return (
    <section aria-labelledby="reveal-title">
      <h2 id="reveal-title">Round reveal</h2>
      <p><strong>Shape match · {reveal.percent}%</strong></p>
      <p>{reveal.feedback}</p>

      <div className="guide-comparison">
        <GuidePreview title="Target vase" radii={reveal.target} />
        <GuidePreview title="Your final pot" radii={finalRadii} />
      </div>

      <button type="button" aria-expanded={showOutlines}
        onClick={() => setShowOutlines(previous => !previous)}>
        {showOutlines ? 'Hide outlines' : 'Show outlines'}
      </button>

      {showOutlines && (
        <figure className="outline-figure">
          <svg viewBox="0 0 300 200" role="img"
            aria-label="Target and final pot silhouettes overlaid at the same scale">
            <path d={outlinePath(finalRadii)} fill="none"
              stroke="#464858" strokeWidth="4" />
            <path d={outlinePath(reveal.target)} fill="none"
              stroke="#0F3040" strokeWidth="2.5" strokeDasharray="6 4" />
          </svg>
          <figcaption>Dashed teal · target vase. Solid slate · your pot.</figcaption>
        </figure>
      )}
    </section>
  )
}
