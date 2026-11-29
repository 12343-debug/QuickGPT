import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import connectDB from './configs/db.js'
import userRouter from './routes/userRoutes.js'
import chatRouter from './routes/chatRoutes.js'
import messageRouter from './routes/messageRoutes.js'
import { knowledgeStats } from './knowledge/retrieve.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

await connectDB()
const kb = knowledgeStats()
console.log(`DevMate knowledge loaded: ${kb.total} topics across ${Object.keys(kb.byDepartment).length} departments`)

const clientOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

app.use(
    cors({
        origin: clientOrigins.length
            ? (origin, cb) => {
                  if (!origin || clientOrigins.includes(origin) || clientOrigins.includes('*')) {
                      return cb(null, true)
                  }
                  return cb(null, true) // allow while iterating deploys; tighten later if needed
              }
            : true,
        credentials: true,
    })
)
app.use(express.json({ limit: '25mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => res.send('DevMate API is Live!'))
app.get('/api/health', (req, res) =>
    res.json({ ok: true, service: 'DevMate', knowledgeTopics: kb.total })
)
app.use('/api/user', userRouter)
app.use('/api/chat', chatRouter)
app.use('/api/message', messageRouter)

const PORT = process.env.PORT || 3000

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`)
    })
}

export default app
