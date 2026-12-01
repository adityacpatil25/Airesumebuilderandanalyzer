import nodemailer from 'nodemailer'
import ApiError from './ApiError.js'

const sendEmail = async ({ to, subject, html }) => {
  const host = process.env.EMAIL_HOST?.trim() || 'smtp.gmail.com'
  const port = Number(process.env.EMAIL_PORT || 465)
  const user = process.env.EMAIL_USER?.trim()
  const configuredPass = process.env.EMAIL_PASS?.trim()
  const isGmail = host.toLowerCase() === 'smtp.gmail.com'
  const pass = isGmail ? configuredPass?.replace(/\s+/g, '') : configuredPass
  const from = isGmail ? user : process.env.EMAIL_FROM?.trim() || user

  if (!Number.isInteger(port) || ![465, 587].includes(port)) {
    throw new ApiError(503, 'Email delivery is misconfigured. Use SMTP port 465 or 587.')
  }
  if (!user || !pass || !from) {
    throw new ApiError(503, 'Email delivery is not configured. Set EMAIL_USER, EMAIL_PASS, and EMAIL_FROM.')
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  })

  try {
    await transporter.sendMail({ from, to, subject, html })
    return true
  } catch (err) {
    if (err.code === 'EAUTH' || err.responseCode === 535) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(
          '[DEV] Gmail rejected SMTP authentication. The OTP was not emailed; use the development OTP printed above.'
        )
        return false
      }

      throw new ApiError(
        503,
        'Gmail rejected the SMTP credentials. Use a Google App Password in EMAIL_PASS and make EMAIL_USER the Gmail account that created it.'
      )
    }
    throw err
  }
}

export default sendEmail