import { Router } from 'express'
import {
  analyzeResume,
  analyzeUploadedResume,
  getMyAnalyses,
  getAnalysisById,
} from '../controllers/analysis.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { uploadResumeFile } from '../middleware/upload.middleware.js'

const router = Router()

router.use(protect)

router.post('/resume', analyzeResume) // resume built in the app
router.post('/upload', uploadResumeFile, analyzeUploadedResume) // uploaded file
router.get('/', getMyAnalyses)
router.get('/:id', getAnalysisById)

export default router