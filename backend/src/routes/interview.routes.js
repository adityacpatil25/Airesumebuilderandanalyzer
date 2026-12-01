import { Router } from 'express'
import {
  startInterview,
  submitAnswer,
  getResult,
  getMyInterviews,
  getInterview,
} from '../controllers/interview.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.use(protect)

router.post('/start', startInterview)
router.post('/answer', submitAnswer)
router.get('/', getMyInterviews)
router.get('/:id/result', getResult)
router.get('/:id', getInterview)

export default router