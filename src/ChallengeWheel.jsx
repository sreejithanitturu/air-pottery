import { useRef } from 'react'
import HandCamera from './HandCamera.jsx'
import PotteryWheel from './PotteryWheel.jsx'
import SculptableClay from './SculptableClay.jsx'

function ignorePaintHistory() {}

export default function ChallengeWheel({ phase, shapeRef }) {
  const paintRef = useRef(null)
  const undoRef = useRef(null)
  const playing = phase === 'playing'

  return (
    <section aria-labelledby="challenge-wheel-title">
      <h2 id="challenge-wheel-title">Sculptor’s wheel</h2>
      <p>
        {playing
          ? 'Listen to your Guide. Pinch or drag to shape the clay.'
          : 'Position your hand and find the gold ring. Sculpting unlocks when both players are ready.'}
      </p>

      <div className="studio">
        <PotteryWheel paused={!playing}>
          <SculptableClay
            mode="sculpt"
            colour="#286bd2"
            size={16}
            initialPiece={null}
            shapeRef={shapeRef}
            paintRef={paintRef}
            undoRef={undoRef}
            onHistoryChange={ignorePaintHistory}
            gestureEvent="pottery-challenge-hand"
            locked={!playing}
          />
        </PotteryWheel>
      </div>

      <HandCamera eventName="pottery-challenge-hand" />
    </section>
  )
}
