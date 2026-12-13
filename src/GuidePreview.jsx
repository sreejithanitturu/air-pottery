import { useMemo } from 'react'
import PotteryWheel from './PotteryWheel.jsx'
import { makeProfile } from './clayShape.js'

export default function GuidePreview({ radii, title, waiting }) {
  const profile = useMemo(() => radii ? makeProfile(radii) : null, [radii])

  if (!profile) {
    return <section><h3>{title}</h3><p>{waiting}</p></section>
  }

  return (
    <section aria-label={title}>
      <h3>{title}</h3>
      <div className="studio">
        <PotteryWheel paused>
          <mesh>
            <latheGeometry args={[profile, 96]} />
            <meshStandardMaterial color="#D99B7F" roughness={0.88} />
          </mesh>
        </PotteryWheel>
      </div>
    </section>
  )
}
