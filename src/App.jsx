import HomeScreen from './HomeScreen.jsx'
import { BaseView } from './PotBase.jsx'
import FriendsLobby from './FriendsLobby.jsx'
import PotteryShelf from './PotteryShelf.jsx'
import { useRef, useState } from 'react'
import PotteryWheel from './PotteryWheel'
import SculptableClay from './SculptableClay'
import HandCamera from './HandCamera'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [roomView, setRoomView] = useState({ inRoom: false, showWheel: false })
  const showWheel = screen === 'solo'
  const [piece, setPiece] = useState(0)
  const undoRef = useRef(null)
  const shapeRef = useRef(null)
  const paintRef = useRef(null)
  const [initialPiece, setInitialPiece] = useState(null)

  function openPiece(saved) {
    setInitialPiece(saved)
    setPiece(previous => previous + 1)
    setPaused(true)
  }

  function startOver() {
    setInitialPiece(null)
    setPiece(previous => previous + 1)
  }
  const [undoCount, setUndoCount] = useState(0)
  const [mode, setMode] = useState('sculpt')
  const [colour, setColour] = useState('#286bd2')
  const [size, setSize] = useState(16)
  const [rpm, setRpm] = useState(8)
  const [paused, setPaused] = useState(false)
  const [turnDegrees, setTurnDegrees] = useState(0)

  function turnWheel(degrees) {
    setPaused(true)
    setTurnDegrees(previous => previous + degrees)
  }

  return (
    <main>
      {screen === 'home' && <HomeScreen onChoose={setScreen} />}

      {screen !== 'home' && (
        <nav className="studio-nav" aria-label="Studio navigation">
          <button type="button" onClick={() => {
            setRoomView({ inRoom: false, showWheel: false })
            setScreen('home')
          }}>
            {screen === 'friends' && roomView.inRoom
              ? 'Leave room & return home'
              : '← Home'}
          </button>
        </nav>
      )}

      {screen === 'friends' && (
        <FriendsLobby onRoomView={setRoomView} />
      )}

      <section hidden={!showWheel}>
      <header>
        <p>Solo Studio</p>
        <h1>Gama Studio 🏺</h1>
      </header>

      <section className="studio" aria-label="Interactive pottery wheel">
        <PotteryWheel rpm={rpm} paused={paused} turnDegrees={turnDegrees}>
          <SculptableClay key={piece} mode={mode} colour={colour} size={size}
            undoRef={undoRef} onHistoryChange={setUndoCount}
            initialPiece={initialPiece} shapeRef={shapeRef} paintRef={paintRef} />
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

      <section className="wheel-controls" aria-label="Clay tools">
        <label>
          Tool{' '}
          <select value={mode} onChange={event => setMode(event.target.value)}>
            <option value="sculpt">Sculpt</option>
            <option value="paint">Paint</option>
          </select>
        </label>
        {mode === 'paint' && (
          <>
            <label>
              Colour{' '}
              <input type="color" value={colour}
                onChange={event => setColour(event.target.value)} />
            </label>
            <label className="speed-control">
              Brush size · {size}
              <input type="range" min="4" max="48" value={size}
                onChange={event => setSize(Number(event.target.value))} />
            </label>
            <button disabled={undoCount === 0} onClick={() => undoRef.current?.()}>
              Undo paint ({undoCount})
            </button>
          </>
        )}
      </section>

      {showWheel && <HandCamera />}

      <p className="hint">
        {mode === 'paint'
          ? 'Aim the coloured dot at the clay. Pinch or hold the trackpad button to paint.'
          : 'Choose a height, then pinch or click and drag to shape the clay.'}
      </p>

      <button onClick={startOver}>
        Start over
      </button>
      </section>

      {screen === 'solo' && (
        <>
          {initialPiece?.signatures && <BaseView signatures={initialPiece.signatures} />}
          <PotteryShelf shapeRef={shapeRef} paintRef={paintRef} onOpen={openPiece}
            signatures={initialPiece?.signatures} />
        </>
      )}

    </main>
  )
}
