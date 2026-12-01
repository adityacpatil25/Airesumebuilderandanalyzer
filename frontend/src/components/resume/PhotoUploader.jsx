import { useRef, useState } from 'react'
import Button from '../common/Button'
import Alert from '../common/Alert'
import { uploadPhoto, removePhoto } from '../../api/resume.api'
import { getErrorMessage } from '../../api/axios'

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB, same as the backend limit
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function PhotoUploader({ resumeId, photoUrl, onChange }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (file) => {
    if (!file) return
    setError('')

    if (!TYPES.includes(file.type)) return setError('Use a JPG, PNG or WEBP image')
    if (file.size > MAX_SIZE) return setError('The image is too large (max 2 MB)')

    setBusy(true)
    try {
      const res = await uploadPhoto(resumeId, file)
      onChange(res.data.photoUrl)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async () => {
    setError('')
    setBusy(true)
    try {
      await removePhoto(resumeId)
      onChange('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="mb-3 text-sm font-medium text-gray-700">Profile photo</p>

      <div className="flex items-center gap-4">
        <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-xs text-gray-400">
          {photoUrl ? (
            <img src={photoUrl} alt="Your profile" className="h-full w-full object-cover" />
          ) : (
            'No photo'
          )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" loading={busy} onClick={() => inputRef.current?.click()}>
              {photoUrl ? 'Change photo' : 'Upload photo'}
            </Button>
            {photoUrl && (
              <Button variant="secondary" disabled={busy} onClick={handleRemove}>
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-gray-500">
            JPG, PNG or WEBP, up to 2 MB. Use a clear, front-facing photo with a plain background. It is cropped
            to fit automatically.
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files[0])
          e.target.value = '' // lets you pick the same file again
        }}
      />

      <div className="mt-3">
        <Alert type="error">{error}</Alert>
      </div>
    </div>
  )
}