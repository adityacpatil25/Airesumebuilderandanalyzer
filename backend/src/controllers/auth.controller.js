import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import generateToken from '../utils/generateToken.js'
import { sendOtp, verifyOtp } from '../services/otp.service.js'

const OTP_FIELDS = '+otpHash +otpExpires +otpAttempts +otpLastSent'

const sendAuthResponse = (res, statusCode, user) => {
  res.status(statusCode).json({
    success: true,
    token: generateToken(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
  })
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required')
  }

  let user = await User.findOne({ email }).select(OTP_FIELDS)

  if (user && user.isEmailVerified) {
    throw new ApiError(400, 'Email already registered')
  }

  if (user) {
    // Registered earlier but never verified: update details and resend OTP
    user.name = name
    user.password = password
  } else {
    user = await User.create({ name, email, password })
  }

  const emailSent = await sendOtp(user, 'verify')

  res.status(201).json({
    success: true,
    emailSent,
    message: emailSent
      ? 'OTP sent to your email. Please verify to continue'
      : 'Email was not sent in development. Enter the OTP printed in the backend terminal.',
    email: user.email,
  })
})

// POST /api/auth/verify-email
export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body
  if (!email || !otp) throw new ApiError(400, 'Email and OTP are required')

  const user = await User.findOne({ email }).select(OTP_FIELDS)
  if (!user) throw new ApiError(404, 'User not found')
  if (user.isEmailVerified) throw new ApiError(400, 'Email already verified')

  await verifyOtp(user, otp)
  user.isEmailVerified = true
  await user.save()

  sendAuthResponse(res, 200, user)
})

// POST /api/auth/resend-otp
export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body
  if (!email) throw new ApiError(400, 'Email is required')

  const user = await User.findOne({ email }).select(OTP_FIELDS)
  if (!user) throw new ApiError(404, 'User not found')
  if (user.isEmailVerified) throw new ApiError(400, 'Email already verified')

  const emailSent = await sendOtp(user, 'verify')
  res.json({
    success: true,
    emailSent,
    message: emailSent
      ? 'A new OTP has been sent to your email'
      : 'Email was not sent in development. Enter the OTP printed in the backend terminal.',
  })
})

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required')
  }

  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password')
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your email first')
  }

  sendAuthResponse(res, 200, user)
})

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body
  if (!email) throw new ApiError(400, 'Email is required')

  const user = await User.findOne({ email }).select(OTP_FIELDS)
  if (user) await sendOtp(user, 'reset')

  // Same response either way, so nobody can check which emails exist
  res.json({
    success: true,
    message: 'If that email is registered, an OTP has been sent',
  })
})

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body
  if (!email || !otp || !newPassword) {
    throw new ApiError(400, 'Email, OTP and new password are required')
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters')
  }

  const user = await User.findOne({ email }).select(OTP_FIELDS)
  if (!user) throw new ApiError(400, 'Invalid OTP')

  await verifyOtp(user, otp)
  user.password = newPassword
  user.isEmailVerified = true // they proved they own the email
  await user.save()

  res.json({ success: true, message: 'Password reset successful. Please login' })
})

// GET /api/auth/me   (protected)
export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isEmailVerified: req.user.isEmailVerified,
    },
  })
})