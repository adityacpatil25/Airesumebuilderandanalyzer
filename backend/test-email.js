import 'dotenv/config'
import nodemailer from 'nodemailer'

const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = process.env

console.log('host:', EMAIL_HOST, '| port:', EMAIL_PORT)
console.log('user:', JSON.stringify(EMAIL_USER))
console.log('pass length:', EMAIL_PASS?.length, '(should be 16) | has spaces:', /\s/.test(EMAIL_PASS || ''))

nodemailer
  .createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT),
    secure: true,
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  })
  .verify()
  .then(() => console.log('✅ Gmail login works'))
  .catch((e) => console.log('❌', e.message))