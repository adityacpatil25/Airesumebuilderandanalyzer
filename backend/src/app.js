import adminRoutes from './routes/admin.routes.js'
import { protect } from './middleware/auth.middleware.js'
import { askLLM, askLLMJson } from './services/ai.service.js'
import asyncHandler from './utils/asyncHandler.js'
import resumeRoutes from './routes/resume.routes.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import analysisRoutes from './routes/analysis.routes.js'
import jobRoutes from './routes/job.routes.js'
import interviewRoutes from './routes/interview.routes.js'

import authRoutes from './routes/auth.routes.js'
import { notFound, errorHandler } from './middleware/error.middleware.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

// Limit login/register attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  message: { success: false, message: 'Too many requests, try again later' },
})

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/resumes', resumeRoutes)

// TEMPORARY: delete after testing
app.post(
  '/api/ai/test',
  protect,
  asyncHandler(async (req, res) => {
    const text = await askLLM({ prompt: 'Say hello in one short sentence.' })
    const json = await askLLMJson({
      prompt: 'Give 3 skills of a MERN developer. Return JSON like {"skills": ["a","b","c"]}',
    })
    res.json({ success: true, text, json })
  })
)

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { success: false, message: 'Too many AI requests, slow down' },
})
app.use('/api/analysis', aiLimiter, analysisRoutes)
app.use('/api/job', aiLimiter, jobRoutes)
app.use('/api/interview', aiLimiter, interviewRoutes)
app.use('/api/admin', adminRoutes)

// These two must stay LAST
app.use(notFound)
app.use(errorHandler)

export default app