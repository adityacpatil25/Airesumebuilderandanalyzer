import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50">
      <h1 className="text-5xl font-bold text-indigo-600">404</h1>
      <p className="text-gray-600">This page does not exist.</p>
      <Link to="/dashboard" className="text-indigo-600 hover:underline">
        Go to dashboard
      </Link>
    </div>
  )
}