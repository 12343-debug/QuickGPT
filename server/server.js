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

// Middleware
app.use(cors())
app.use(express.json({ limit: '25mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Routes
app.get('/', (req, res) => res.send('Server is Live!'))
app.use('/api/user', userRouter)
app.use('/api/chat', chatRouter)
app.use('/api/message', messageRouter)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
