import pdfParse from 'pdf-parse/lib/pdf-parse.js'
import mammoth from 'mammoth'
import ApiError from '../utils/ApiError.js'

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

export const extractTextFromFile = async (file) => {
  const { mimetype, buffer } = file

  // Check the real file signature, not just the name/type the browser reports
  if (mimetype === 'application/pdf' && buffer.subarray(0, 4).toString() !== '%PDF') {
    throw new ApiError(400, 'This file is not a valid PDF')
  }
  if (mimetype === DOCX && buffer.subarray(0, 2).toString() !== 'PK') {
    throw new ApiError(400, 'This file is not a valid DOCX')
  }

  let text = ''
  try {
    if (mimetype === 'application/pdf') {
      text = (await pdfParse(buffer)).text
    } else {
      text = (await mammoth.extractRawText({ buffer })).value
    }
  } catch {
    throw new ApiError(400, 'Could not read this file. Try another PDF or DOCX')
  }

  text = text.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim()

  if (text.length < 100) {
    throw new ApiError(
      400,
      'No readable text found. Scanned/image-only PDFs are not supported, so use a text-based PDF or DOCX'
    )
  }

  return text
}