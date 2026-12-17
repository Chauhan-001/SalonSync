import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import db from './db.js'
import authRouter from './routes/auth.js'
import customerRouter from './routes/customer.js'
import ownerRouter from './routes/owner.js'
import billingRouter from './routes/billing.js'
import gstRouter from './routes/gst.js'

const app = express()

const port = process.env.PORT || 3000

const frontendOrigins = [
  process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  'http://127.0.0.1:5173',
]

app.use(cors({ origin: frontendOrigins, credentials: true }))
app.use(cookieParser())
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true }))


//auth
app.use('/api/auth', authRouter)
app.use('/api/owner', ownerRouter)
app.use('/api/owner', billingRouter)
app.use('/api/customer', customerRouter)
app.use('/api/owner', gstRouter)


//health
app.get('/health', (req, res) => {
  res.send('ok').statusCode(200);
})



app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must be valid JSON.' })
  }

  console.error('Unhandled API error:', error)
  return res.status(500).json({ message: 'An unexpected server error occurred.' })
})



//starting server
async function startServer() {
  await db()

  app.listen(port, () => {
    console.log(`SalonSync API listening on port ${port}`)
  })
}

startServer()