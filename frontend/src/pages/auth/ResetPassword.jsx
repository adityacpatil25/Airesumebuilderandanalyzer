import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import { resetPassword } from '../../api/auth.api'
import { getErrorMessage } from '../../api/axios'

export default function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({
    email: location.state?.email || '',
    otp: '',
    newPassword: '',
    confirm: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.otp.length !== 6) return setError('Enter the 6-digit OTP')
    if (form.newPassword.length < 6) return setError('Password must be at least 6 characters')
    if (form.newPassword !== form.confirm) return setError('Passwords do not match')

    setLoading(true)
    try {
      await resetPassword({
        email: form.email.trim().toLowerCase(),
        otp: form.otp,
        newPassword: form.newPassword,
      })
      navigate('/login', { state: { message: 'Password reset successful. Please login.' } })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Reset password" subtitle="Enter the OTP from your email and a new password.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error">{error}</Alert>
        <Input id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
        <Input
          id="otp"
          name="otp"
          label="OTP"
          inputMode="numeric"
          maxLength={6}
          value={form.otp}
          onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, '') })}
          required
        />
        <Input id="newPassword" name="newPassword" type="password" label="New password" value={form.newPassword} onChange={handleChange} required />
        <Input id="confirm" name="confirm" type="password" label="Confirm new password" value={form.confirm} onChange={handleChange} required />
        <Button type="submit" loading={loading} className="w-full">
          Reset password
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