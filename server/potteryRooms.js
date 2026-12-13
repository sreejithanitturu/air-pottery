import { scoreShape } from './scoreShape.js'
import { createRoundClock } from './roundClock.js'
import { makeTarget } from './targetVases.js'
import { randomInt } from 'node:crypto'
import { Server } from 'socket.io'

export function attachPotteryRooms(httpServer) {
  const io = new Server(httpServer, {
    path: '/pottery-socket',
    destroyUpgrade: false,
  })

  const rooms = new Map()
  const shapes = new Map()
  const targets = new Map()
  const decorating = new Map()
  const clock = createRoundClock(publish)
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

  function makeCode() {
    let code
    do {
      code = Array.from({ length: 6 }, () =>
        alphabet[randomInt(alphabet.length)]
      ).join('')
    } while (rooms.has(code))
    return code
  }

  function publish(code) {
    const players = rooms.get(code)
    if (!players) return
    const round = clock.snapshot(code)
    const target = targets.get(code)
    const finalRadii = shapes.get(code)
    const reveal = round.phase === 'finished' && target && finalRadii
      ? { target: target.radii, ...scoreShape(finalRadii, target.radii) }
      : null

    io.to(code).emit('room-state', {
      reveal,
      decorating: decorating.get(code) ?? null,
      code,
      radii: shapes.get(code) ?? null,
      round,
      players: Array.from(players, ([id, role]) => ({ id, role })),
    })
  }

  io.on('connection', socket => {
    function leave() {
      const code = socket.data.code
      const players = rooms.get(code)
      if (!players) return

      clock.reset(code)
      if (players.get(socket.id) === 'Guide') targets.delete(code)
      decorating.delete(code)
      players.delete(socket.id)
      socket.leave(code)
      delete socket.data.code

      if (players.size === 0) {
        rooms.delete(code)
        shapes.delete(code)
      } else {
        publish(code)
      }
    }

    function enter(code) {
      rooms.get(code).set(socket.id, null)
      socket.data.code = code
      socket.join(code)
      publish(code)
    }

    socket.on('create-room', () => {
      if (socket.data.code) return
      const code = makeCode()
      rooms.set(code, new Map())
      enter(code)
    })

    socket.on('join-room', value => {
      if (socket.data.code || typeof value !== 'string') return
      const code = value.trim().toUpperCase()
      const players = rooms.get(code)

      if (!players) return socket.emit('room-error', 'Room not found. Check the code.')
      if (players.size >= 2) return socket.emit('room-error', 'This room already has two players.')
      enter(code)
    })

    socket.on('choose-role', role => {
      const players = rooms.get(socket.data.code)
      if (!players || !['Sculptor', 'Guide'].includes(role)) return
      if (clock.snapshot(socket.data.code).phase !== 'waiting') return

      for (const [id, takenRole] of players) {
        if (id !== socket.id && takenRole === role) {
          return socket.emit('room-error', 'Your friend already chose that role.')
        }
      }

      const code = socket.data.code
      const previousRole = players.get(socket.id)
      if (previousRole === role) return
      clock.reset(code)
      if (previousRole === 'Guide' && role !== 'Guide') targets.delete(code)

      players.set(socket.id, role)
      publish(code)

      if (role === 'Guide') {
        if (!targets.has(code)) targets.set(code, makeTarget())
        socket.emit('guide-target', targets.get(code))
      } else {
        socket.emit('guide-target', null)
      }
    })

    socket.on('start-decorating', () => {
      const code = socket.data.code
      const players = rooms.get(code)
      if (!players || players.size !== 2 || decorating.has(code)) return
      if (clock.snapshot(code).phase !== 'finished') return

      const guide = [...players].find(([, role]) => role === 'Guide')
      if (!guide) return

      decorating.set(code, { holder: guide[0], turn: 1, signatures: {} })
      publish(code)
    })

    socket.on('sign-base', data => {
      const code = socket.data.code
      const session = decorating.get(code)
      if (!session || session.holder !== socket.id || data?.turn !== session.turn) return

      const role = rooms.get(code)?.get(socket.id)
      if (role !== 'Guide' && role !== 'Sculptor') return

      const lines = data.lines
      if (!Array.isArray(lines) || !lines.length || lines.length > 32) return
      const valid = lines.every(line =>
        Array.isArray(line) && line.length > 0 && line.length <= 256 &&
        line.every(point => Array.isArray(point) && point.length === 2 &&
          point.every(n => Number.isFinite(n) && n >= 0 && n <= 1))
      )
      if (!valid) return

      session.signatures[role] = lines
      publish(code)
    })

    socket.on('pass-brush', () => {
      const code = socket.data.code
      const session = decorating.get(code)
      if (!session || session.holder !== socket.id) return

      const friend = [...rooms.get(code).keys()].find(id => id !== socket.id)
      if (!friend) return
      session.holder = friend
      session.turn += 1
      publish(code)
    })

    socket.on('paint-mark', mark => {
      const code = socket.data.code
      const session = decorating.get(code)
      if (!session || session.holder !== socket.id || !mark) return
      if (mark.turn !== session.turn) return

      function validPoint(point) {
        return point && Number.isFinite(point.x) && Number.isFinite(point.y) &&
          point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1
      }

      if (!validPoint(mark.to) || (mark.from !== null && !validPoint(mark.from))) return
      if (typeof mark.colour !== 'string' || !/^#[0-9a-f]{6}$/i.test(mark.colour)) return
      if (!Number.isInteger(mark.size) || mark.size < 4 || mark.size > 48) return

      io.to(code).emit('shared-mark', {
        from: mark.from && { x: mark.from.x, y: mark.from.y },
        to: { x: mark.to.x, y: mark.to.y },
        colour: mark.colour,
        size: mark.size,
      })
    })

    socket.on('swap-roles', () => {
      const code = socket.data.code
      const players = rooms.get(code)
      if (!players || players.size !== 2 || !players.has(socket.id)) return
      if (clock.snapshot(code).phase !== 'finished') return

      const entries = [...players]
      const oldSculptor = entries.find(([, role]) => role === 'Sculptor')
      const oldGuide = entries.find(([, role]) => role === 'Guide')
      if (!oldSculptor || !oldGuide) return

      const newGuideId = oldSculptor[0]
      const newSculptorId = oldGuide[0]
      const target = makeTarget(targets.get(code)?.name)

      clock.reset(code)
      shapes.delete(code)
      decorating.delete(code)
      targets.set(code, target)
      players.set(newGuideId, 'Guide')
      players.set(newSculptorId, 'Sculptor')

      publish(code)
      io.to(newSculptorId).emit('guide-target', null)
      io.to(newGuideId).emit('guide-target', target)
    })

    socket.on('toggle-ready', () => {
      const code = socket.data.code
      const players = rooms.get(code)
      if (!players || !players.get(socket.id)) return

      // Wait for both roles and the first real clay snapshot.
      if (players.size !== 2 || [...players.values()].some(role => !role) ||
          !shapes.has(code)) {
        return socket.emit('room-error', 'Waiting for both roles and the Sculptor’s clay.')
      }

      clock.toggleReady(code, socket.id, players)
    })

    socket.on('clay-shape', radii => {
      const code = socket.data.code
      const players = rooms.get(code)
      if (players?.get(socket.id) !== 'Sculptor') return
      if (!clock.acceptsShape(code)) return

      const valid = Array.isArray(radii) && radii.length === 25 &&
        radii.every(radius =>
          Number.isFinite(radius) && radius >= 0.3 && radius <= 1.25
        )
      if (!valid) return

      shapes.set(code, radii)
      socket.to(code).emit('live-shape', radii)
    })

    socket.on('leave-room', () => {
      leave()
      socket.emit('room-state', null)
    })

    socket.on('disconnect', leave)
  })
}

export function potteryRooms() {
  return {
    name: 'air-pottery-rooms',
    configureServer(vite) {
      attachPotteryRooms(vite.httpServer)
    },
  }
}
