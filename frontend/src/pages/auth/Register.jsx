import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import useAuth from '../../hooks/useAuth'
import { registerUser } from '../../api/auth.api'
import { getErrorMessage } from '../../api/axios'
import usePageTitle from '../../hooks/usePageTitle'


export default function Register() {
  usePageTitle('Create account')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    if (form.password !== form.confirm) return setError('Passwords do not match')

    const email = form.email.trim().toLowerCase()
    setLoading(true)
    try {
      const res = await registerUser({ name: form.name.trim(), email, password: form.password })
      navigate('/verify-email', {
        state: { email, emailSent: res.data.emailSent, message: res.data.message },
      })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="We'll send an OTP to verify your email.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error">{error}</Alert>
        <Input id="name" name="name" label="Full name" value={form.name} onChange={handleChange} required />
        <Input id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
        <Input id="password" name="password" type="password" label="Password" value={form.password} onChange={handleChange} required />
        <Input id="confirm" name="confirm" type="password" label="Confirm password" value={form.confirm} onChange={handleChange} required />
        <Button type="submit" loading={loading} className="w-full">
          Register
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">
          Login
        </Link>
      </p>
    </AuthLayout>
  )
}