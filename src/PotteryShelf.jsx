import { useEffect, useState } from 'react'
import { listPieces, loadPiece, savePiece } from './potteryShelf.js'

export default function PotteryShelf({ shapeRef, paintRef, onOpen, signatures }) {
  const [name, setName] = useState('')
  const [pieces, setPieces] = useState([])
  const [message, setMessage] = useState('')
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    function refresh() {
      try {
        setPieces(listPieces())
      } catch {
        setMessage('Browser storage is unavailable for this page.')
      }
    }

    function onStorage(event) {
      if (event.key === null || event.key.startsWith('air-pottery:piece:')) refresh()
    }

    refresh()
    window.addEventListener('pottery-shelf-updated', refresh)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('pottery-shelf-updated', refresh)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  function save(event) {
    event.preventDefault()
    const title = name.trim()
    if (!title) {
      setMessage('Give your piece a name first.')
      return
    }

    try {
      const radii = shapeRef.current?.()
      const paint = paintRef.current?.()
      if (!radii || !paint) throw new Error('The wheel is still loading. Try again.')

      const entry = savePiece(title, radii, paint, signatures)
      setPieces(previous => [entry, ...previous])
      setMessage(`Saved “${title}” to your shelf.`)
    } catch (error) {
      setMessage(error.name === 'QuotaExceededError'
        ? 'Browser storage is full. Your current piece is still on the wheel.'
        : `Could not save: ${error.message}`)
    }
  }

  async function open(id) {
    setOpening(true)
    try {
      const piece = await loadPiece(id)
      onOpen(piece)
      setName(piece.name)
      setMessage(`Opened “${piece.name}”.`)
    } catch (error) {
      setMessage(`Could not open: ${error.message}`)
    } finally {
      setOpening(false)
    }
  }

  return (
    <section aria-labelledby="shelf-heading">
      <h2 id="shelf-heading">My Pottery Shelf</h2>

      <form className="wheel-controls" onSubmit={save}>
        <label>
          Piece name{' '}
          <input
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="Blue Spiral Vase"
            maxLength={80}
            required
          />
        </label>
        <button type="submit" disabled={opening}>Save to shelf</button>
      </form>

      <p role="status">{message}</p>
      {pieces.length === 0 ? (
        <p>Your saved pieces will appear here.</p>
      ) : (
        <ul>
          {pieces.map(piece => (
            <li key={piece.id}>
              <strong>{piece.name}</strong>{' '}
              <button type="button" disabled={opening} onClick={() => open(piece.id)}
                aria-label={`Open ${piece.name}`}>
                Open
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
