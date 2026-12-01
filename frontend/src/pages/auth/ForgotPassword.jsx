import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import { forgotPassword } from '../../api/auth.api'
import { getErrorMessage } from '../../api/axios'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const clean = email.trim().toLowerCase()
    try {
      await forgotPassword(clean)
      navigate('/reset-password', { state: { email: clean } })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Forgot password" subtitle="We'll email you an OTP to reset it.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error">{error}</Alert>
        <Input id="email" type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Button type="submit" loading={loading} className="w-full">
          Send OTP
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link to="/login" className="text-gray-500 hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  )
}