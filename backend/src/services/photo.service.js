import { getCloudinary } from '../config/cloudinary.js'
import ApiError from '../utils/ApiError.js'

// Check the real file signature (JPG, PNG or WEBP), not just the type the browser reports
export const isRealImage = (buf) => {
  const jpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  const png = buf
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  const webp = buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP'
  return jpg || png || webp
}

// one photo per resume, so uploading again replaces the old one
const publicIdFor = (resumeId) => `resume-coach/photos/${resumeId}`

export const uploadProfilePhoto = async (buffer, resumeId) => {
  if (!isRealImage(buffer)) {
    throw new ApiError(400, 'This file is not a valid JPG, PNG or WEBP image')
  }

  const cloudinary = getCloudinary()

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          public_id: publicIdFor(resumeId),
          overwrite: true,
          invalidate: true,
          resource_type: 'image',
          // stored already cropped to the size the template uses, and compressed
          transformation: [{ width: 400, height: 480, crop: 'fill', gravity: 'auto' }, { quality: 'auto' }],
        },
        (err, res) => (err ? reject(err) : resolve(res))
      )
      stream.end(buffer)
    })
    return result.secure_url
  } catch (err) {
    console.error('Cloudinary error:', err.message)
    throw new ApiError(502, 'Photo upload failed, please try again')
  }
}

export const deleteProfilePhoto = async (resumeId) => {
  await getCloudinary().uploader.destroy(publicIdFor(resumeId), { invalidate: true })
}