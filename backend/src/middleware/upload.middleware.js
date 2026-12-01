import multer from 'multer'
import ApiError from '../utils/ApiError.js'

const DOC_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
]
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// PDF/DOCX resume for the analyzer
const docUpload = multer({
  storage: multer.memoryStorage(), // kept in memory, nothing is saved to disk
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (DOC_TYPES.includes(file.mimetype)) cb(null, true)
    else cb(new ApiError(400, 'Only PDF or DOCX files are allowed'))
  },
})

// profile photo for Template 4
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    if (IMAGE_TYPES.includes(file.mimetype)) cb(null, true)
    else cb(new ApiError(400, 'Only JPG, PNG or WEBP images are allowed'))
  },
})

export const uploadResumeFile = docUpload.single('resume')
export const uploadPhotoFile = imageUpload.single('photo')