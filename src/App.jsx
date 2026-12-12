import { useState } from 'react'
import PotteryWheel from './PotteryWheel'
import SculptableClay from './SculptableClay'
import HandCamera from './HandCamera'

export default function App() {
  const [piece, setPiece] = useState(0)
  const [rpm, setRpm] = useState(8)
  const [paused, setPaused] = useState(false)
  const [turnDegrees, setTurnDegrees] = useState(0)

  function turnWheel(degrees) {
    setPaused(true)
    setTurnDegrees(previous => previous + degrees)
  }

  return (
    <main>
      <header>
        <p>Solo Studio</p>
        <h1>Air Pottery 🏺</h1>
      </header>

      <section className="studio" aria-label="Interactive pottery wheel">
        <PotteryWheel rpm={rpm} paused={paused} turnDegrees={turnDegrees}>
          <SculptableClay key={piece} />
        </PotteryWheel>
      </section>

      <section className="wheel-controls" aria-label="Wheel controls">
        <button onClick={() => setPaused(previous => !previous)}>
          {paused ? 'Resume wheel' : 'Pause wheel'}
        </button>

        <label className="speed-control">
          <span>Wheel speed · {rpm} RPM</span>
          <input
            type="range"
            min="1"
            max="20"
            value={rpm}
            onChange={event => setRpm(Number(event.target.value))}
          />
        </label>

        <div className="turn-controls">
          <button onClick={() => turnWheel(-15)}>↶ Turn 15°</button>
          <button onClick={() => turnWheel(15)}>↷ Turn 15°</button>
        </div>
      </section>

      <HandCamera />

      <p className="hint">
        Choose a height, then pinch or click and drag to shape the clay.
        You can sculpt while the wheel is paused, too.
      </p>

      <button onClick={() => setPiece(previous => previous + 1)}>
        Start over
      </button>
    </main>
  )
}
