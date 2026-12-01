import { useState } from 'react'

const MAX_SIZE = 5 * 1024 * 1024 // 5 MB, same as the backend limit
const ALLOWED = ['.pdf', '.docx']

export default function UploadBox({ file, onFile, onError }) {
  const [dragging, setDragging] = useState(false)

  const pick = (f) => {
    if (!f) return
    if (!ALLOWED.some((ext) => f.name.toLowerCase().endsWith(ext))) {
      return onError('Only PDF or DOCX files are allowed')
    }
    if (f.size > MAX_SIZE) return onError('File is too large (max 5 MB)')
    onError('')
    onFile(f)
  }

  return (
    <div>
      <input
        id="resume-file-input"
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="sr-only"
        aria-label="Choose a resume file"
        onChange={(e) => {
          pick(e.target.files[0])
          e.target.value = '' // lets you pick the same file again
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          pick(e.dataTransfer.files[0])
        }}
        className={`rounded-xl border-2 border-dashed px-4 py-8 text-center transition focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 ${
          dragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
        }`}
      >
        {file ? (
          <div>
            <label htmlFor="resume-file-input" className="block cursor-pointer">
              <p className="font-medium text-gray-900">📄 {file.name}</p>
              <p className="mt-1 text-xs text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
            </label>
            <button
              type="button"
              onClick={() => onFile(null)}
              className="mt-2 text-sm text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        ) : (
          <label htmlFor="resume-file-input" className="block cursor-pointer">
            <p className="font-medium text-gray-700">Click to choose a file, or drag it here</p>
            <p className="mt-1 text-xs text-gray-500">PDF or DOCX, up to 5 MB</p>
          </label>
        )}
      </div>
    </div>
  )
}