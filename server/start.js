import express from 'express'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { attachPotteryRooms } from './potteryRooms.js'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const index = fileURLToPath(new URL('../dist/index.html', import.meta.url))

if (!existsSync(index)) {
  console.error('The website has not been built yet. Run npm run build, then npm start.')
  process.exit(1)
}

const app = express()
app.use(express.static(dist))

const server = createServer(app)
attachPotteryRooms(server)

const port = Number(process.env.PORT || 3000)
server.listen(port, () => {
  console.log(`Air Pottery is running on port ${port}`)
  console.log(`Open http://localhost:${port} on this computer`)
})
