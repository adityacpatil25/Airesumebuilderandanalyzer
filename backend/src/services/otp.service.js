import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import ApiError from '../utils/ApiError.js'
import sendEmail from '../utils/sendEmail.js'

const OTP_EXPIRY_MIN = 10
const RESEND_COOLDOWN_SEC = 60
const MAX_ATTEMPTS = 5

const emailTemplate = (name, otp, heading) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #eee;border-radius:8px">
    <h2 style="color:#4f46e5">AI Resume Coach</h2>
    <p>Hi ${name},</p>
    <p>${heading}</p>
    <div style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:20px 0">${otp}</div>
    <p>This code expires in ${OTP_EXPIRY_MIN} minutes. If you did not request it, ignore this email.</p>
  </div>
`

// Generate OTP, save its hash on the user, and email it
export const sendOtp = async (user, purpose = 'verify') => {
  if (
    user.otpLastSent &&
    Date.now() - user.otpLastSent.getTime() < RESEND_COOLDOWN_SEC * 1000
  ) {
    const wait = Math.ceil(
      (RESEND_COOLDOWN_SEC * 1000 - (Date.now() - user.otpLastSent.getTime())) / 1000
    )
    throw new ApiError(429, `Please wait ${wait} seconds before requesting another OTP`)
  }

  const otp = crypto.randomInt(100000, 1000000).toString() // 6 digits

  user.otpHash = await bcrypt.hash(otp, 10)
  user.otpExpires = new Date(Date.now() + OTP_EXPIRY_MIN * 60 * 1000)
  user.otpAttempts = 0
  user.otpLastSent = new Date()
  await user.save()

  const isReset = purpose === 'reset'
  try {
    const delivered = await sendEmail({
      to: user.email,
      subject: isReset ? 'Reset your password' : 'Verify your email',
      html: emailTemplate(
        user.name,
        otp,
        isReset ? 'Use this code to reset your password:' : 'Use this code to verify your email:'
      ),
    })
    if (!delivered && process.env.NODE_ENV !== 'production') {
      console.warn(`[DEV] OTP for ${user.email}: ${otp}`)
    }
    return delivered
  } catch (err) {
    user.otpHash = undefined
    user.otpExpires = undefined
    user.otpAttempts = 0
    user.otpLastSent = undefined
    await user.save()
    throw err
  }
}

// Check OTP. Throws if wrong/expired. Clears OTP fields on success.
export const verifyOtp = async (user, otp) => {
  if (!user.otpHash || !user.otpExpires) {
    throw new ApiError(400, 'No OTP requested. Please request a new one')
  }
  if (user.otpExpires < new Date()) {
    throw new ApiError(400, 'OTP expired. Please request a new one')
  }
  if (user.otpAttempts >= MAX_ATTEMPTS) {
    throw new ApiError(429, 'Too many wrong attempts. Please request a new OTP')
  }

  const isMatch = await bcrypt.compare(String(otp), user.otpHash)
  if (!isMatch) {
    user.otpAttempts += 1
    await user.save()
    throw new ApiError(400, 'Invalid OTP')
  }

  user.otpHash = undefined
  user.otpExpires = undefined
  user.otpAttempts = 0
  user.otpLastSent = undefined
}