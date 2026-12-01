export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8">
      <div className="auth-wrap w-full max-w-md">
        <h1 className="auth-brand mb-6 text-center text-2xl font-bold text-indigo-600">AI Resume Coach</h1>
        <div className="auth-card rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  )
}