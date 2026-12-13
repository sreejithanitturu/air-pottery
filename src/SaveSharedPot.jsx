import { useState } from 'react'
import { makePaintSurface, paintStroke } from './paintSurface.js'
import { savePiece } from './potteryShelf.js'

export default function SaveSharedPot({ radii, marks, signatures }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  function save(event) {
    event.preventDefault()
    const title = name.trim()
    if (!title) {
      setMessage('Give your shared piece a name first.')
      return
    }

    let surface
    try {
      surface = makePaintSurface()
      for (const mark of marks.current) {
        paintStroke(surface, mark.from, mark.to, mark.colour, mark.size)
      }

      savePiece(title, radii, surface.canvas.toDataURL('image/png'), signatures)
      window.dispatchEvent(new Event('pottery-shelf-updated'))
      setMessage(`Saved “${title}” with both players’ paint.`)
    } catch (error) {
      setMessage(error.name === 'QuotaExceededError'
        ? 'Browser storage is full. Your shared piece is still in the room.'
        : `Could not save: ${error.message}`)
    } finally {
      surface?.texture.dispose()
    }
  }

  return (
    <form className="wheel-controls" onSubmit={save}>
      <label>
        Shared piece name{' '}
        <input required maxLength={80} value={name}
          placeholder="The Accidental Penguin"
          onChange={event => setName(event.target.value)} />
      </label>
      <button type="submit">Save shared pot to my shelf</button>
      <span role="status">{message}</span>
    </form>
  )
}
