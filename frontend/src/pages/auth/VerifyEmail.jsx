import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import useAuth from '../../hooks/useAuth'
import { verifyEmail, resendOtp } from '../../api/auth.api'
import { getErrorMessage } from '../../api/axios'
import usePageTitle from '../../hooks/usePageTitle'

export default function VerifyEmail() {
  usePageTitle('Verify email')
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState(location.state?.email || '')
  const [emailSent, setEmailSent] = useState(location.state?.emailSent ?? true)
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState(location.state?.message || '')
  const [loading, setLoading] = useState(false)
  // an OTP was just sent, so resend is locked for 60 seconds (same as the backend)
  const [cooldown, setCooldown] = useState(location.state?.email ? 60 : 0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  if (user) return <Navigate to="/dashboard" replace />

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')

    if (otp.length !== 6) return setError('Enter the 6-digit OTP')

    setLoading(true)
    try {
      const res = await verifyEmail({ email: email.trim().toLowerCase(), otp })
      login(res.data.token, res.data.user)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setInfo('')
    try {
      const res = await resendOtp(email.trim().toLowerCase())
      setEmailSent(res.data.emailSent)
      setInfo(res.data.message)
      setCooldown(60)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={
        emailSent
          ? 'Enter the 6-digit OTP we sent to your email.'
          : 'Email is unavailable in development. Use the OTP printed in the backend terminal.'
      }
    >
      <form onSubmit={handleVerify} className="space-y-4">
        <Alert type="error">{error}</Alert>
        <Alert type="success">{info}</Alert>

        <Input id="email" type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input
          id="otp"
          label="OTP"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          className="[&_input]:text-center [&_input]:text-lg [&_input]:tracking-[0.5em]"
          required
        />

        <Button type="submit" loading={loading} className="w-full">
          Verify
        </Button>
      </form>

      <div className="mt-4 text-center text-sm text-gray-600">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || !email}
          className="font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline"
        >
          {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
        </button>
        <p className="mt-2">
          <Link to="/login" className="text-gray-500 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}