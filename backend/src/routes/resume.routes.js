import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume,
  listTemplates,
  previewResume,
  downloadResumePdf,
  uploadResumePhoto,
  removeResumePhoto,
} from '../controllers/resume.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { uploadPhotoFile } from '../middleware/upload.middleware.js'

const router = Router()

router.use(protect)

// PDF creation is heavy, so limit it
const pdfLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { success: false, message: 'Too many PDF requests, slow down' },
})

const photoLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { success: false, message: 'Too many photo uploads, slow down' },
})

router.get('/templates', listTemplates) // must stay above '/:id'
router.route('/').post(createResume).get(getMyResumes)
router.get('/:id/preview', previewResume)
router.get('/:id/pdf', pdfLimiter, downloadResumePdf)
router.post('/:id/photo', photoLimiter, uploadPhotoFile, uploadResumePhoto)
router.delete('/:id/photo', removeResumePhoto)
router.route('/:id').get(getResumeById).put(updateResume).delete(deleteResume)

export default router