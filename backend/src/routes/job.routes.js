import { Router } from 'express'
import { analyzeJob, getMyMatches, getMatchById } from '../controllers/job.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.use(protect)

router.post('/analyze', analyzeJob)
router.get('/', getMyMatches)
router.get('/:id', getMatchById)

export default router