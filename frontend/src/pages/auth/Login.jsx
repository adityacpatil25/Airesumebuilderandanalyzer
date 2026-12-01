import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import useAuth from '../../hooks/useAuth'
import { loginUser, resendOtp } from '../../api/auth.api'
import { getErrorMessage } from '../../api/axios'
import usePageTitle from '../../hooks/usePageTitle'

export default function Login() {
  usePageTitle('Login') 
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const email = form.email.trim().toLowerCase()
    try {
      const res = await loginUser({ email, password: form.password })
      login(res.data.token, res.data.user)
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (err) {
      // 403 = email not verified yet: send a fresh OTP and go to the verify page
      if (err.response?.status === 403) {
        try {
          await resendOtp(email)
        } catch {
          /* resend cooldown is fine, the earlier OTP is still valid */
        }
        navigate('/verify-email', { state: { email } })
        return
      }
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Login to continue.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="success">{location.state?.message}</Alert>
        <Alert type="error">{error}</Alert>

        <Input id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
        <Input id="password" name="password" type="password" label="Password" value={form.password} onChange={handleChange} required />

        <div className="text-right">
          <Link to="/forgot-password" className="text-sm text-indigo-600 hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Login
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        New here?{' '}
        <Link to="/register" className="font-medium text-indigo-600 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}