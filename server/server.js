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
const kb = knowledgeStats()

const clientOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

app.use(
    cors({
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
)
app.use(express.json({ limit: '25mb' }))
const uploadsStaticDir =
    process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
        ? path.join('/tmp', 'devmate-uploads')
        : path.join(__dirname, 'uploads')
app.use('/uploads', express.static(uploadsStaticDir))

let dbReady = null
const ensureDb = async () => {
    if (!dbReady) {
        dbReady = connectDB().then(() => {
            console.log(`Devmate knowledge loaded: ${kb.total} topics across ${Object.keys(kb.byDepartment).length} departments`)
        })
    }
    return dbReady
}

app.use(async (req, res, next) => {
    try {
        await ensureDb()
        next()
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Database unavailable' })
    }
})

app.get('/', (req, res) => res.send('Devmate API is Live!'))
app.get('/api/health', (req, res) =>
    res.json({ ok: true, service: 'Devmate', knowledgeTopics: kb.total })
)
app.use('/api/user', userRouter)
app.use('/api/chat', chatRouter)
app.use('/api/message', messageRouter)

const PORT = process.env.PORT || 3000

if (!process.env.VERCEL) {
    ensureDb()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server is running on port ${PORT}`)
            })
        })
        .catch((err) => {
            console.error(err)
            process.exit(1)
        })
}

export default app
